# batch-video-workbench（DSH 插件）

把原来独立运行的口播视频工作台（双轨分镜 + 多轨合成 + 批量出片）装进 DeepSeek Harness：

- **侧栏入口**：侧栏「全局面板图标」里多一个「视频工作台」，点开后在中间主面板里使用，不再另开浏览器标签。
- **自管后端**：Host 半区按需拉起 `python -m backend.server` 子进程，并把它挂在
  `http://<dsh-web>/batch-video-workbench/` 前缀下代理，页面不再直连 8785 端口。
- **面板内 UI**：原来的 React 界面以 Shadow DOM 方式挂进 DSH 主面板，沿用 DSH 主题令牌（浅色/深色/字号），弹窗与提示只裁剪在面板内。

## 安装与启用

**方式一：从 GitHub 直接安装**（不需要 npm，也不需要构建）

```bash
# 把 desktop 换成你在用的 profile 名
dsh plugin --profile desktop add github:wocha-xiaoli/batch-video-workbench
```

装完刷新页面，侧栏「全局面板图标」里就会出现「视频工作台」。首次打开会在制作台顶部显示「先配置你自己的 API Key」引导卡。

> 仓库同时打了 `dsh-plugin` / `dsh` / `deepseek-harness` topic，约一天内会被 [dsh.market](https://dsh.market) 收录，之后可以在插件市场里直接搜到。

**方式二：本地开发**

插件已经装进桌面版 profile（`~/.dsh/profiles/desktop`），包以 `link:` 方式指向本目录（本地开发时）：

```bash
cd <这个插件的目录>
node tools/build-client.mjs     # 改了 src/client/** 之后必须重新打包
```

然后在 DSH 的插件管理里启用 / 停用 `batch-video-workbench`。停用会顺带停掉它拉起的 Python 子进程。

## 数据与配置

| 项 | 默认值 | 说明 |
| --- | --- | --- |
| 数据目录 | 存在 `../batch-video-workbench/data` 时沿用它，否则 `~/.dsh/data/batch-video-workbench` | 现有作业、词库、导出、缓存都在这里，重装插件不会丢 |
| Python | `python3`（也可用环境变量 `BVWB_PYTHON`） | 需要 `httpx`、`Pillow`，出片还需要 `ffmpeg` |
| 复用端口 | `8785` | 该端口上如果是**插件自己**拉起的实例（`/api/health` 的 `public_base` 对得上）就直接复用；如果是你用 `start.sh` 单独开的实例，插件会自己另起一个并在 `/batch-video-workbench/status` 里给出告警——两个进程共用一个 SQLite 数据目录时建议只留一个 |
| 路由前缀 | `/batch-video-workbench` | `curl http://<dsh-web>/batch-video-workbench/status` 可看后端端口、pid、数据目录 |

`cordis.patch.yml` 里只写了 `python: python3`，不写死任何绝对路径：数据目录、workspace 都按安装位置和环境变量推导。

## 目录结构

```
index.js                 Host 半区：拉子进程、健康检查、前缀代理、生命周期清理
lib/client.js            浏览器半区打包产物（由 tools/build-client.mjs 生成，请勿手改）
src/client/index.jsx     侧栏图标 + 主面板挂载（Shadow DOM）
src/client/app/**        原前端源码（App、TopNav、StudioWorkspace、TimelineComposer、LexiconManager…）
backend/**               原 Python 后端（server/db/script_pipeline/providers/renderer/worker…）
scripts/**               双轨脚本编译、词库导出、示例词库
locale/{en,zh}.json      插件元数据（名称/说明/详情页）
docs/DETAIL*.md, preview.svg  插件详情页配图
```

Host 侧两条硬性约定（改代码时别退回旧写法）：

1. `ctx.webServer.register()` 必须包在 `ctx.effect()` 里返回的清理函数中，否则停用插件后路由会泄漏，再次启用就报 `duplicate prefix route` —— 已泄漏的路由只能重启 DSH 进程清除。
2. 子进程同样由 `ctx.effect(() => () => stop())` 负责回收，避免禁用插件后留下孤儿 Python。单实例守卫：发现同前缀路由已存在时沿用它、不再起第二个后端（两个 worker 抢同一份 SQLite 会重复出片）并且不预热。

## Agent 工具（可选能力）

宿主半区注册了 4 个工具，让 DSH 里的大模型也能直接驱动工作台（例如对话中说「把这篇文章做成口播视频」）：

| 工具 | 作用 | 关键参数 |
| --- | --- | --- |
| `workbench_create_jobs` | 把一篇或多篇脚本投进队列 | `scripts[]`、`lexicon`、`target_shots`、`prepare`（默认 `review`：自动准备到「多轨组装与检查」停下等审核；`step`：每步手动推进） |
| `workbench_list_jobs` | 看排队与进度 | `status`（粗粒度筛选）、`limit` |
| `workbench_job` | 看单个任务的分镜就绪、当前阶段、是否已有成片 | `job_id` |
| `workbench_export` | 提交 1080×1920 导出 | `job_id` + `confirm: true`（**必须**先由用户在工作台审核通过） |

两点设计约定：

1. 模型建的任务写的是同一份 `data/workbench.db`，所以**打开工作台面板就能看到记录**，也可以在那里继续手动调整分镜、重配语音。
2. 默认停在审核页，导出是独立动作：`confirm` 不为 `true` 时工具直接报错，不会偷偷渲染成片。

## 已知限制

- 面板内文案沿用原工作台的中文，只有插件元数据（侧栏标题、插件说明、详情页）是中英双语。
- 无障碍（对话框焦点管理、图标按钮 aria-label）与「点背景关闭弹窗」的可恢复性沿用原应用行为，未改造。
- 步骤条显示 5 个阶段、进度按 6 个阶段计算，只跑 TTS 时不会有阶段高亮（原逻辑）。

## 首次安装：配置你自己的 API Key

这个插件**不内置任何密钥**，也不会把密钥打包进发布物。所有 Key 只保存在安装者本机的数据目录（`<数据目录>/workbench.db`）里，只会在用户填写的那几个接口地址上使用。

全新安装后打开「视频工作台」，顶部会出现配置引导卡，列出三个待配置服务：

| 服务 | 作用 | 必填 |
| --- | --- | --- |
| 文本大模型 | 脚本结构解析、双轨转写、分镜与叠加卡规划 | 接口地址、API Key、模型名（任意 OpenAI 兼容网关） |
| 图片生成模型 | 每镜 9:16 竖屏主画面 | 接口地址、API Key、模型名（需 OpenAI 兼容 `/images`） |
| 语音合成服务 | 按句口播配音 | 端点地址、API Key、模型名/音色（MiniMax `t2a_v2` 或 OpenAI `/audio/speech`） |

填完每块点「测试连通」，看到 OK 再保存；引导卡会自动变成「已配置」，也可以点「不再提示」关掉。

本机还需要：`python3`（含 `httpx`、`Pillow`）与 `ffmpeg`。缺依赖时面板顶部会显示红色提示条与「重试」按钮，`/batch-video-workbench/status` 里能看到后端是否就绪。

## 发布

发布步骤、去敏自检、npm 打包与离线分发的说明见 [docs/PUBLISH.md](docs/PUBLISH.md)。发布前务必执行 `node tools/check-secrets.mjs`（会拦下密钥、内网域名、个人绝对路径）。

## 隐私

- 发布物只含代码与默认资源，不含任务数据、缓存、数据库。
- 运行时产生的脚本、图片、音频、成片全部落在本机数据目录，不经过任何第三方服务器。
- 唯一的出站请求是用户自己配置的三个模型接口（以及可选的备用接口）。
- 插件不采集任何遥测；`/batch-video-workbench/status`、`/api/*` 只监听本机回环地址。
