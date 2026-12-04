# 发布 batch-video-workbench

这个包是一个 DSH bundle：宿主半区（`index.js` + `tools.js` + `backend/`）负责拉起 Python 后端、挂 `/batch-video-workbench` 前缀代理、注册 4 个 Agent 工具；客户端半区（`lib/client.js`）在侧栏注册「视频工作台」图标并在主面板渲染界面。

## 0. 包里有什么、没有什么

| 有 | 没有 |
| --- | --- |
| 插件代码、Python 后端源码、默认词典、构建脚本 | 任何 API Key、cookie、token |
| `locale/`、`icon.svg`、`docs/`、`LICENSE` | 你的 `data/` 目录（任务、缓存、数据库） |
| `lib/client.js` 构建产物 | 内网网关地址、个人绝对路径 |

密钥只存在于**安装者本机**的 `<数据目录>/workbench.db` 里，由安装者在面板里自己填。发布包不含任何密钥，也不会上报任何使用数据。

## 1. 发布前自检

```bash
node tools/check-secrets.mjs   # 去敏扫描：密钥 / 内网域名 / 个人路径，发现即失败
node tools/build-client.mjs    # 改动过 src/client/** 必须重新打包
npm pack --dry-run             # 看最终会发布哪些文件
```

`npm pack --dry-run` 里应当**看不到** `data/`、`node_modules/`、`src/client/`（源码不发布，只发布 `lib/client.js`）、`*.bak`。

## 2. 发布到 npm

```bash
npm login                       # 首次
npm version patch               # 或 minor / major，会打 tag
npm publish --access public     # prepack 会自动再跑一次去敏 + 构建
```

包名 `batch-video-workbench` 若已被占用，改成 `@你的scope/batch-video-workbench`。
注意：改了 scope 之后，`package.json` 里的 `dsh.client` 注入列表不用改，但**客户端 bundle 的工厂 id 必须等于包名**——`tools/build-client.mjs` 是从 `package.json` 的 `name` 读的，改完名重新构建即可。

## 3. 让别人装上

安装者在他的 DSH 里执行（或通过插件市场搜索）：

```bash
# 方式 A：按包名从 npm 安装（DSH 会在 profile 里写依赖并启用）
# 插件管理 → 安装 → 输入 batch-video-workbench

# 方式 B：本地 tarball（离线分发）
npm pack
# 把 batch-video-workbench-0.3.0.tgz 发给对方，安装时选本地文件
```

安装后重启一次 DSH，侧栏出现「视频工作台」图标；`/batch-video-workbench/status` 可看到后端端口与数据目录。

## 4. 首次安装会发生什么

- 插件启用时宿主自动起一个 Python 子进程（`python3 -m backend.server`，自动挑空闲端口）。
- 数据目录默认 `~/.dsh/data/batch-video-workbench`（全新安装），已有旧版工作台数据时沿用其 `data/`。
- 面板顶部出现「首次使用：先配置你自己的模型接口」引导卡，直到三组接口都填了 Key 并通过「测试连通」。
- 安装者需要本机具备：`python3` + `pip install httpx Pillow`（或 `pip install -r backend/requirements.txt`）+ `ffmpeg`。

## 5. 版本与兼容

- `package.json` 的 `engines.node >= 18`；DSH 侧要求宿主版本支持 `dsh.bundle` + `dsh.client`（桌面版 0.2.x 起）。
- 后端只依赖 Python 标准库 + `httpx` + `Pillow`，没有数据库服务依赖（SQLite 文件）。
- 升级时不要删除 `<数据目录>`，任务与配置都在里面。
