/**
 * 工作台对 Agent 暴露的工具（Host 侧）。
 *
 * 这些工具让对话模型可以直接把文章变成口播视频任务：
 * 建任务（默认只准备到「多轨组装与检查」就停下，等用户审核）、查进度、
 * 以及用户明确确认后触发导出。所有写操作复用宿主已经管理的 Python 后端，
 * 因此用户在面板里能看到同样的任务与阶段。
 *
 * 说明：本文件不 import 任何 @deepseek-ai/* 包（插件目录没有 node_modules），
 * 工具定义直接以裸 JSON Schema 字面量交给 ctx.tools.register()。
 */

const REQUEST_TIMEOUT_MS = 60_000
const LIST_LIMIT_MAX = 20

const STATUS_LABELS = {
  queued: '排队等待',
  running: '并行准备中',
  paused_step: '已暂停（待推进下一步）',
  ready_to_review: '待检查轨道',
  needs_review: '待确认下一步',
  render_queued: '导出排队',
  rendering: '合成导出中',
  completed: '已导出成片',
  failed: '执行异常',
}

/** 后端 steps 的键 → 中文阶段名，按流水线顺序排列。 */
const STEP_ORDER = ['parse', 'dual_track', 'storyboard', 'tts', 'broll', 'render']

const STAGE_LABELS = {
  parse: '脚本结构解析',
  dual_track: '配音与字幕双轨',
  storyboard: '分镜拆解与生图',
  tts: '分镜配音',
  broll: '多轨组装与检查',
  render: '导出成片',
}

/** 从 steps 状态里找出第一个未完成的阶段，作为「当前阶段」。 */
function stageFromSteps(steps) {
  if (!steps || typeof steps !== 'object') return ''
  for (const key of STEP_ORDER) {
    const value = steps[key]
    if (value && value !== 'done') return key
  }
  return 'render'
}

function textBlock(text) {
  return [{ type: 'text', text }]
}

function padSeq(seqNo) {
  const n = Number(seqNo)
  return Number.isFinite(n) ? `#${String(n).padStart(3, '0')}` : '#???'
}

function statusLabel(status) {
  return STATUS_LABELS[status] || status || '未知状态'
}

function stageLabel(stage) {
  return STAGE_LABELS[stage] || stage || ''
}

function deriveTitle(rawScript, index) {
  const firstLine = String(rawScript || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0)
  const title = (firstLine || '').replace(/^#+\s*/, '').slice(0, 40)
  return title || `口播视频任务 ${index + 1}`
}

function summarizeJob(job) {
  if (!job || typeof job !== 'object') return null
  // 详情接口的 storyboard 是「镜头数组」，列表接口只给 shot_count。
  const storyboard = job.storyboard
  const shots = Array.isArray(storyboard)
    ? storyboard
    : Array.isArray(storyboard?.shots)
      ? storyboard.shots
      : []
  const hasShotDetail = shots.length > 0
  const imagesReady = hasShotDetail ? shots.filter((shot) => shot && shot.image_url).length : null
  const audioReady = hasShotDetail ? shots.filter((shot) => shot && shot.audio_url).length : null
  const totalShots = Number(job.shot_count || job.total_shots || job.target_shot_count || shots.length || 0)
  const stage = job.stage || job.current_step || stageFromSteps(job.steps)
  return {
    id: job.id,
    seq_no: job.seq_no ?? null,
    title: job.title || '',
    status: job.status || '',
    status_label: statusLabel(job.status),
    stage,
    stage_label: stageLabel(stage),
    progress: job.progress_text || '',
    run_mode: job.run_mode || '',
    total_shots: totalShots,
    images_ready: imagesReady,
    audio_ready: audioReady,
    has_video: Boolean(job.has_video),
    video_url: job.has_video ? job.video_url || job.download_url || '' : '',
    error: job.error || job.error_message || '',
  }
}

function describeJobLine(job) {
  const parts = [`${padSeq(job.seq_no)} ${job.title || '(未命名)'}`, statusLabel(job.status)]
  const stage = stageLabel(job.stage)
  if (stage) parts.push(stage)
  if (job.total_shots) {
    parts.push(
      job.images_ready === null
        ? `分镜 ${job.total_shots} 镜`
        : `分镜 ${job.images_ready}/${job.total_shots}`,
    )
  }
  if (job.has_video) parts.push('已有成片')
  if (job.error) parts.push(`异常：${job.error}`)
  return parts.join(' · ')
}

async function callBackend(deps, path, init) {
  await deps.ensureBackend()
  const port = deps.state?.port
  if (!port) throw new Error('工作台后端尚未就绪，请稍后重试。')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  timer.unref?.()
  try {
    const response = await fetch(`http://127.0.0.1:${port}${path}`, {
      ...init,
      headers: { 'content-type': 'application/json', ...(init?.headers || {}) },
      signal: controller.signal,
    })
    const raw = await response.text()
    let data
    try {
      data = raw ? JSON.parse(raw) : {}
    } catch {
      throw new Error(`工作台返回了无法解析的响应（HTTP ${response.status}）：${raw.slice(0, 200)}`)
    }
    if (!response.ok || data?.ok === false) {
      throw new Error(data?.error || `工作台请求失败（HTTP ${response.status}）`)
    }
    return data
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(`工作台请求超时（${REQUEST_TIMEOUT_MS / 1000} 秒）：${path}`)
    }
    throw error instanceof Error ? error : new Error(String(error))
  } finally {
    clearTimeout(timer)
  }
}

async function resolveLexiconId(deps, wanted) {
  const data = await callBackend(deps, '/api/lexicons')
  const lexicons = Array.isArray(data.lexicons) ? data.lexicons : []
  if (lexicons.length === 0) {
    throw new Error('工作台里还没有品牌词典。请先在「品牌发音词典」里创建或导入词典。')
  }
  const key = String(wanted || '').trim()
  if (key) {
    const hit =
      lexicons.find((item) => item.id === key) ||
      lexicons.find((item) => item.brand_name === key) ||
      lexicons.find((item) => String(item.brand_name || '').includes(key))
    if (!hit) {
      const names = lexicons.map((item) => `「${item.brand_name || item.id}」`).join('、')
      throw new Error(`没找到品牌词典「${key}」。可选：${names}`)
    }
    return hit
  }
  return lexicons[0]
}

/**
 * 注册四个工具，返回清理函数（由 ctx.effect 回收）。
 */
export function registerWorkbenchTools(ctx, deps) {
  const disposers = []

  disposers.push(
    ctx.tools.register({
      name: 'workbench_create_jobs',
      description:
        '把一篇或多篇口播脚本发布成工作台视频任务，随后在工作台的「品牌发音词典 + 分镜 + 多轨」流水线上自动准备。默认 prepare=review：自动跑到「多轨组装与检查」停下等用户审核，不会自动导出成片。脚本为纯文本，分隔多篇请调用多次或使用每行 === 分隔后拆成多条。',
      parameters: {
        type: 'object',
        additionalProperties: false,
        properties: {
          scripts: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            description: '口播脚本正文，一篇一个元素。纯文本，允许 Markdown 标题。',
          },
          lexicon: {
            type: 'string',
            description: '品牌发音词典的 id 或名称。省略时用工作台里的第一个词典。',
          },
          target_shots: {
            type: 'number',
            enum: [15, 16, 18, 20],
            description: '目标分镜数量，默认 18。',
          },
          prepare: {
            type: 'string',
            enum: ['review', 'step'],
            description: 'review（默认）：自动准备到多轨检查页等审核；step：只解析，之后每步都由用户或模型手动推进。',
          },
        },
        required: ['scripts'],
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            ok: { type: 'boolean' },
            count: { type: 'number' },
            lexicon: { type: 'string' },
            run_mode: { type: 'string' },
            jobs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  seq_no: { type: 'number' },
                  title: { type: 'string' },
                  status: { type: 'string' },
                },
              },
            },
          },
          required: ['ok', 'count', 'jobs'],
        },
        render: (args, value) => {
          const lines = [
            `已在工作台创建 ${value.count} 个任务（词典「${value.lexicon}」，准备模式：${value.run_mode === 'step_by_step' ? '逐步' : '准备到审核页'}）。`,
            ...value.jobs.map((job) => `- ${padSeq(job.seq_no)} ${job.title}（${job.id}，${statusLabel(job.status)}）`),
            '',
            '任务在「视频工作台」面板里可见；准备完成后请打开工作台审核分镜与字幕，确认无误后手动导出，或让我调用导出工具。',
          ]
          return textBlock(lines.join('\n'))
        },
      },
      async execute(args) {
        const scripts = Array.isArray(args?.scripts) ? args.scripts.map((item) => String(item ?? '')) : []
        const usable = scripts.filter((item) => item.trim().length > 0)
        if (usable.length === 0) throw new Error('scripts 里没有有效内容：请提供至少一篇非空的口播脚本。')
        const lexicon = await resolveLexiconId(deps, args?.lexicon)
        const runMode = args?.prepare === 'step' ? 'step_by_step' : 'auto_to_review'
        const items = usable.map((raw, index) => ({ title: deriveTitle(raw, index), raw_script: raw }))
        const data = await callBackend(deps, '/api/jobs/batch', {
          method: 'POST',
          body: JSON.stringify({
            lexicon_id: lexicon.id,
            items,
            run_mode: runMode,
            target_shot_count: Number(args?.target_shots) || undefined,
          }),
        })
        const created = Array.isArray(data.created) ? data.created : []
        return {
          ok: true,
          count: created.length,
          lexicon: lexicon.brand_name || lexicon.id,
          run_mode: runMode,
          jobs: created.map((job) => ({
            id: String(job.id || ''),
            seq_no: Number(job.seq_no) || 0,
            title: String(job.title || ''),
            status: String(job.status || 'preparing'),
          })),
        }
      },
    }),
  )

  disposers.push(
    ctx.tools.register({
      name: 'workbench_list_jobs',
      description: '列出工作台里的视频任务及当前状态、所处阶段、分镜与成片进度。用于回答「做到哪了」。',
      parameters: {
        type: 'object',
        additionalProperties: false,
        properties: {
          status: {
            type: 'string',
            enum: ['preparing', 'review', 'rendering', 'completed', 'failed'],
            description: '只看某个状态的任务，省略则返回全部。',
          },
          search: { type: 'string', description: '按标题或 #序号 模糊搜索，可省略。' },
          limit: { type: 'number', description: `最多返回多少条，默认 10，上限 ${LIST_LIMIT_MAX}。` },
        },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            ok: { type: 'boolean' },
            count: { type: 'number' },
            shown: { type: 'number' },
            jobs: { type: 'array', items: { type: 'object', additionalProperties: true } },
          },
          required: ['ok', 'count', 'shown', 'jobs'],
        },
        render: (args, value) => {
          if (value.count === 0) return textBlock('工作台里没有符合条件的任务。')
          const scope = value.shown < value.count ? `（按优先级显示前 ${value.shown} 条）` : ''
          const lines = [`工作台共 ${value.count} 个任务${scope}：`, ...value.jobs.map((job) => `- ${describeJobLine(job)}`)]
          return textBlock(lines.join('\n'))
        },
      },
      async execute(args) {
        const limitRaw = Number(args?.limit)
        const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(Math.floor(limitRaw), LIST_LIMIT_MAX) : 10
        const query = new URLSearchParams()
        if (args?.status) query.set('status', String(args.status))
        if (args?.search) query.set('search', String(args.search))
        const suffix = query.toString() ? `?${query.toString()}` : ''
        const data = await callBackend(deps, `/api/jobs${suffix}`)
        // 后端没有分页参数：先取全量统计总数，再按 limit 截取，避免把「显示条数」说成「任务总数」。
        const all = (Array.isArray(data.jobs) ? data.jobs : []).map(summarizeJob).filter(Boolean)
        const jobs = all.slice(0, limit)
        return { ok: true, count: all.length, shown: jobs.length, jobs }
      },
    }),
  )

  disposers.push(
    ctx.tools.register({
      name: 'workbench_job',
      description: '查看某个视频任务的详细进度：状态、阶段、分镜生图与配音完成数、是否已有成片、失败原因。',
      parameters: {
        type: 'object',
        additionalProperties: false,
        properties: {
          job_id: { type: 'string', description: '任务 id，例如 job_29f0e7b7bb。' },
        },
        required: ['job_id'],
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: { ok: { type: 'boolean' }, job: { type: 'object', additionalProperties: true } },
          required: ['ok', 'job'],
        },
        render: (args, value) => {
          const job = value.job
          const lines = [
            `${padSeq(job.seq_no)} ${job.title}`,
            `状态：${job.status_label}${job.stage_label ? ` · 阶段：${job.stage_label}` : ''}`,
          ]
          if (job.progress) lines.push(`进度：${job.progress}`)
          if (job.images_ready === null) {
            lines.push(`分镜：共 ${job.total_shots} 镜`)
          } else {
            lines.push(`分镜：生图 ${job.images_ready}/${job.total_shots}，配音 ${job.audio_ready}/${job.total_shots}`)
          }
          lines.push(job.has_video ? '成片：已导出，可在工作台下载。' : '成片：尚未导出。')
          if (job.error) lines.push(`异常：${job.error}`)
          return textBlock(lines.join('\n'))
        },
      },
      async execute(args) {
        const jobId = String(args?.job_id || '').trim()
        if (!jobId) throw new Error('job_id 不能为空。')
        const data = await callBackend(deps, `/api/jobs/${encodeURIComponent(jobId)}`)
        const job = summarizeJob(data.job)
        if (!job) throw new Error(`找不到任务 ${jobId}。`)
        return { ok: true, job }
      },
    }),
  )

  disposers.push(
    ctx.tools.register({
      name: 'workbench_export',
      description:
        '触发某个任务的最终导出（多轨合成 1080x1920 MP4）。这是不可自动撤销的重操作：只在用户明确确认分镜与字幕审核通过后才调用，并传 confirm=true。用户没有明确同意时不要调用。',
      parameters: {
        type: 'object',
        additionalProperties: false,
        properties: {
          job_id: { type: 'string', description: '任务 id。' },
          confirm: {
            type: 'boolean',
            description: '必须为 true，表示用户已经明确确认可以导出成片。',
          },
        },
        required: ['job_id', 'confirm'],
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: { ok: { type: 'boolean' }, job: { type: 'object', additionalProperties: true } },
          required: ['ok', 'job'],
        },
        render: (args, value) => {
          const job = value.job
          return textBlock(
            [
              `已触发导出：${padSeq(job.seq_no)} ${job.title}`,
              `当前状态：${job.status_label}。导出在后台的本地渲染通道执行，完成后成片会出现在工作台与导出目录。`,
            ].join('\n'),
          )
        },
      },
      async execute(args) {
        if (args?.confirm !== true) {
          throw new Error('导出需要用户明确确认：请先让用户在工作台审核分镜与字幕，得到同意后再以 confirm=true 调用。')
        }
        const jobId = String(args?.job_id || '').trim()
        if (!jobId) throw new Error('job_id 不能为空。')
        const data = await callBackend(deps, `/api/jobs/${encodeURIComponent(jobId)}/render`, {
          method: 'POST',
          body: '{}',
        })
        const job = summarizeJob(data.job) || { id: jobId, seq_no: null, title: jobId, status: 'rendering' }
        return { ok: true, job }
      },
    }),
  )

  return () => {
    for (const dispose of disposers) {
      try {
        dispose()
      } catch {
        /* 已随 fiber 销毁 */
      }
    }
  }
}
