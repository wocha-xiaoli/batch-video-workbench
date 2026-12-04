/**
 * 口播视频智造台 — 宿主半区（Host half）。
 *
 * 职责：
 * 1. 按需拉起工作台的 Python 后端（`python -m backend.server`），并托管其生命周期；
 * 2. 把 `/batch-video-workbench` 前缀下的 HTTP 请求反向代理到该后端，
 *    从而让浏览器半区只面对同源地址，不依赖固定端口；
 * 3. 通过 `/batch-video-workbench/status` 暴露后端状态，便于排查。
 *
 * 之所以由宿主做代理而不是让浏览器直连 8785：端口可配置、可复用已运行实例，
 * 且同源请求不必再依赖后端的 CORS。
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import { PassThrough } from 'node:stream'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerWorkbenchTools } from './tools.js'

export const name = 'batch-video-workbench'
export const inject = ['tools', 'webServer']

const PACKAGE_ROOT = path.dirname(fileURLToPath(import.meta.url))
export const ROUTE_BASE = '/batch-video-workbench'
const HEALTH_SERVICE = 'batch-video-workbench-v2'
const START_TIMEOUT_MS = 60_000
const POLL_INTERVAL_MS = 350
const LOG_TAIL_CHARS = 6_000

function matchesPrefix(prefix, url) {
  return url === prefix || url.startsWith(`${prefix}/`)
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function resolveOptions(config) {
  const workspaceRoot = config?.workspaceRoot
    ? path.resolve(String(config.workspaceRoot))
    : path.dirname(PACKAGE_ROOT)
  // 优先沿用用户已有的工作台数据目录（<workspace>/batch-video-workbench/data），
  // 否则退回到 DSH 的私有数据目录，保证插件重装不会丢任务。
  const legacyDataDir = path.join(workspaceRoot, 'batch-video-workbench', 'data')
  const dataDir = config?.dataDir
    ? path.resolve(String(config.dataDir))
    : fs.existsSync(legacyDataDir)
      ? legacyDataDir
      : path.join(os.homedir(), '.dsh', 'data', 'batch-video-workbench')
  return {
    python: String(config?.python || process.env.BVWB_PYTHON || 'python3'),
    workspaceRoot,
    dataDir,
    attachPort: config?.attachPort === false ? 0 : Number(config?.attachPort ?? 8785),
    autoStart: config?.autoStart !== false,
  }
}

async function freePort() {
  return await new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      server.close(() => (port ? resolve(port) : reject(new Error('no free port'))))
    })
  })
}

export function apply(ctx, config) {
  const options = resolveOptions(config)
  const state = {
    child: null,
    port: 0,
    ready: false,
    starting: null,
    exitCode: null,
    warning: '',
    log: '',
  }

  const healthUrl = (port) => `http://127.0.0.1:${port}/api/health`

  /** 探测某端口上是否是工作台后端；命中返回 health 负载，否则 null。 */
  async function probe(port) {
    if (!port) return null
    try {
      const response = await fetch(healthUrl(port), { signal: AbortSignal.timeout(1_500) })
      if (!response.ok) return null
      const data = await response.json().catch(() => null)
      return data?.service === HEALTH_SERVICE ? data : null
    } catch {
      return null
    }
  }

  /**
   * 只接管“本插件自己拉起的实例”：它们的 /api/health 带 public_base。
   * 独立运行的 start.sh 实例没有该字段（媒体 URL 不带前缀，经代理会 404），
   * 因此不接管，只记一条警告提醒用户关掉它，避免两个 worker 抢同一个 SQLite。
   */
  async function claimAttached() {
    const health = await probe(options.attachPort)
    if (!health) return false
    if (health.public_base === ROUTE_BASE) {
      state.port = options.attachPort
      state.ready = true
      return true
    }
    state.warning =
      `端口 ${options.attachPort} 上有一个独立运行的工作台实例（未启用插件前缀代理）。` +
      '插件已另起实例；建议停止该独立实例，避免两个进程共用同一份数据目录。'
    return false
  }

  function appendLog(chunk) {
    state.log = `${state.log}${chunk}`.slice(-LOG_TAIL_CHARS)
  }

  async function start() {
    fs.mkdirSync(options.dataDir, { recursive: true })
    const port = await freePort()
    const env = {
      ...process.env,
      PORT: String(port),
      BVWB_PUBLIC_BASE: ROUTE_BASE,
      BVWB_PROJECT_ROOT: PACKAGE_ROOT,
      BVWB_WORKSPACE_ROOT: options.workspaceRoot,
      BVWB_DATA_DIR: options.dataDir,
      PYTHONUNBUFFERED: '1',
      PYTHONIOENCODING: 'utf-8',
    }
    const child = spawn(options.python, ['-u', '-m', 'backend.server'], {
      cwd: PACKAGE_ROOT,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    state.child = child
    state.port = port
    state.exitCode = null
    child.stdout?.setEncoding('utf8')
    child.stderr?.setEncoding('utf8')
    child.stdout?.on('data', appendLog)
    child.stderr?.on('data', appendLog)
    child.on('error', (error) => {
      appendLog(`\n[spawn] ${error.message}`)
    })
    child.on('exit', (code, signal) => {
      state.exitCode = code ?? -1
      state.ready = false
      state.child = null
      appendLog(`\n[exit] code=${code} signal=${signal}`)
    })

    const deadline = Date.now() + START_TIMEOUT_MS
    while (Date.now() < deadline) {
      if (state.exitCode !== null) {
        throw new Error(
          `workbench backend exited with code ${state.exitCode}:\n${state.log.trim()}`,
        )
      }
      if (await probe(port)) {
        state.ready = true
        return
      }
      await delay(POLL_INTERVAL_MS)
    }
    throw new Error(
      `workbench backend did not answer at 127.0.0.1:${port} within ${START_TIMEOUT_MS} ms:\n${state.log.trim()}`,
    )
  }

  async function ensureBackend() {
    if (state.ready) return
    if (!state.starting) {
      state.starting = (async () => {
        if (options.attachPort && (await claimAttached())) return
        if (!options.autoStart) {
          throw new Error('workbench backend is not running and autoStart is disabled')
        }
        await start()
      })().finally(() => {
        state.starting = null
      })
    }
    await state.starting
  }

  function stop() {
    const child = state.child
    state.child = null
    state.ready = false
    if (!child) return
    try {
      child.kill('SIGTERM')
    } catch {
      /* 进程可能已退出 */
    }
    const timer = setTimeout(() => {
      try {
        child.kill('SIGKILL')
      } catch {
        /* 已退出 */
      }
    }, 5_000)
    timer.unref?.()
  }

  function sendJson(res, payload, status = 200) {
    if (res.headersSent) {
      res.end()
      return
    }
    const body = Buffer.from(JSON.stringify(payload), 'utf8')
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'content-length': String(body.length),
      'cache-control': 'no-store',
    })
    res.end(body)
  }

  async function status() {
    const reachable = Boolean(await probe(state.port))
    return {
      ok: true,
      service: 'batch-video-workbench-dsh',
      backend: {
        ready: state.ready && reachable,
        port: state.port,
        pid: state.child?.pid ?? null,
        exitCode: state.exitCode,
        attachPort: options.attachPort || null,
        warning: state.warning || null,
      },
      config: {
        dataDir: options.dataDir,
        workspaceRoot: options.workspaceRoot,
        python: options.python,
      },
      recentPosts: recentPosts.slice(0, 5),
      backendLogTail: String(state.log || '').slice(-2000),
    }
  }

  // 最近的非 GET 请求体摘要：面板提交脚本时后端偶发收到空 items，
  // 这里留一份采样便于对照「前端发了什么 / 后端收到什么」。
  const recentPosts = []

  function recordPost(req, upstreamPath, chunks, bytes) {
    recentPosts.unshift({
      at: new Date().toISOString(),
      method: req.method,
      path: upstreamPath,
      bytes,
      preview: Buffer.concat(chunks).slice(0, 600).toString('utf8'),
    })
    if (recentPosts.length > 10) recentPosts.length = 10
  }

  function proxy(req, res, upstreamPath) {
    const headers = { ...req.headers, host: `127.0.0.1:${state.port}` }
    delete headers.connection
    const upstream = http.request(
      {
        host: '127.0.0.1',
        port: state.port,
        method: req.method,
        path: upstreamPath,
        headers,
      },
      (response) => {
        res.writeHead(response.statusCode ?? 502, response.headers)
        response.pipe(res)
      },
    )
    upstream.on('error', (error) => {
      if (res.headersSent) {
        res.destroy()
        return
      }
      sendJson(res, { ok: false, error: `工作台后端不可用：${error.message}` }, 502)
    })
    req.on('aborted', () => upstream.destroy())

    const tee = new PassThrough()
    tee.pipe(upstream)
    let bytes = 0
    const chunks = []
    tee.on('data', (chunk) => {
      bytes += chunk.length
      if (bytes <= 8192) chunks.push(chunk)
    })
    tee.on('end', () => {
      if (req.method !== 'GET' && req.method !== 'HEAD') recordPost(req, upstreamPath, chunks, bytes)
    })
    req.pipe(tee)
  }

  async function handle(req, res) {
    const url = req.url || '/'
    if (!matchesPrefix(ROUTE_BASE, url.split('?')[0])) {
      sendJson(res, { ok: false, error: 'not found' }, 404)
      return
    }
    const rest = url.slice(ROUTE_BASE.length) || '/'
    if (rest === '/' || rest === '/status') {
      sendJson(res, await status())
      return
    }
    try {
      await ensureBackend()
    } catch (error) {
      sendJson(
        res,
        {
          ok: false,
          error: `工作台后端启动失败：${error.message}`,
          hint: '确认已安装 python3 与 httpx、Pillow（pip install -r requirements.txt），或把插件配置中的 python 指向正确的解释器。',
        },
        503,
      )
      return
    }
    proxy(req, res, rest)
  }

  // 路由必须挂在 ctx.effect 上：插件被停用/卸载时 cordis 才会调用返回的清理函数，
  // 否则路由会留在 webServer 里，重新启用时报 duplicate prefix route。
  let warmedUp = false
  ctx.effect(() => {
    try {
      const disposeRoute = ctx.webServer.register({
        kind: 'prefix',
        path: ROUTE_BASE,
        handler: (req, res) => {
          handle(req, res).catch((error) => {
            ctx.logger?.warn?.('batch-video-workbench: %s', error?.message ?? error)
            sendJson(res, { ok: false, error: String(error?.message ?? error) }, 500)
          })
        },
      })
      if (!warmedUp) {
        warmedUp = true
        // 预热：面板第一次打开时后端已就绪，避免首屏等待。
        void ensureBackend().catch((error) => {
          ctx.logger?.warn?.('batch-video-workbench: backend warm-up failed: %s', error?.message ?? error)
        })
      }
      return () => {
        disposeRoute()
      }
    } catch (error) {
      // 进程里已经存在同前缀路由（旧实例没来得及清理）：沿用它，不要再起第二个后端，
      // 否则两个 Python 进程会共用同一份 SQLite 数据目录。
      ctx.logger?.warn?.(
        'batch-video-workbench: route %s already registered, reusing the existing one: %s',
        ROUTE_BASE,
        error?.message ?? error,
      )
      return () => {}
    }
  }, 'batch-video-workbench: webserver route')

  // 用 effect 管生命周期：fiber 或插件上下文销毁时都会执行，确保子进程不残留。
  ctx.effect(() => () => stop(), 'batch-video-workbench: backend process')

  // Agent 工具：同样的 effect 语义，插件停用时立即从模型可见工具表里消失。
  ctx.effect(
    () => registerWorkbenchTools(ctx, { ensureBackend, state }),
    'batch-video-workbench: agent tools',
  )
}
