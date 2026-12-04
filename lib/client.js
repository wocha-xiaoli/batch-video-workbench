/* batch-video-workbench — browser bundle. Built by tools/build-client.mjs; do not edit. */
window.__ModuleLoader__.load({
  id: "batch-video-workbench",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
    var __create = Object.create;
    var __defProp = Object.defineProperty;
    var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames = Object.getOwnPropertyNames;
    var __getProtoOf = Object.getPrototypeOf;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __export = (target, all) => {
      for (var name in all)
        __defProp(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames(from))
          if (!__hasOwnProp.call(to, key) && key !== except)
            __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
      // If the importer is in node compatibility mode or this is not an ESM
      // file that has been converted to a CommonJS file using a Babel-
      // compatible transform (i.e. "__esModule" has not been set), then set
      // "default" to the CommonJS "module.exports" for node compatibility.
      isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
      mod
    ));
    var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

    // src/client/index.jsx
    var index_exports = {};
    __export(index_exports, {
      apply: () => apply,
      inject: () => inject
    });
    module.exports = __toCommonJS(index_exports);
    var import_react12 = __toESM(require("react"), 1);
    var import_client = require("react-dom/client");

    // src/client/app/index.css
    var app_default = '/* ==================== 设计令牌 ====================\n   第一段是工作台自己的浅色调色板（离线/独立运行时的兜底）；\n   紧接其后的第二段把同名令牌接到 DSH 主题令牌上，令面板跟随 Harness\n   的浅色/深色主题。不识别 color-mix() 的旧浏览器会忽略第二段，\n   自然退回第一段的浅色值。 */\n.app-root {\n  --bg-canvas: #f4f6f9;\n  --bg-card: #ffffff;\n  --bg-subtle: #f1f5f9;\n  --border-subtle: #e2e8f0;\n  --border-strong: #cbd5e1;\n  --text-primary: #0f172a;\n  --text-secondary: #475569;\n  --text-muted: #64748b;\n  --blue-primary: #2563eb;\n  --blue-hover: #1d4ed8;\n  --blue-soft: #eff6ff;\n  --blue-border: #bfdbfe;\n  --green-primary: #10b981;\n  --green-soft: #ecfdf5;\n  --green-border: #a7f3d0;\n  --green-text: #047857;\n  --red-primary: #ef4444;\n  --red-soft: #fef2f2;\n  --red-border: #fecaca;\n  --red-text: #b91c1c;\n  --amber-primary: #f59e0b;\n  --amber-soft: #fffbeb;\n  --amber-border: #fde68a;\n  --amber-text: #b45309;\n  --purple-soft: #f5f3ff;\n  --purple-border: #c4b5fd;\n  --purple-text: #6d28d9;\n  --radius-md: 10px;\n  --radius-lg: 13px;\n  --shadow-card: 0 1px 3px rgba(15, 23, 42, 0.05);\n  --shadow-drawer: -12px 0 36px rgba(15, 23, 42, 0.14);\n}\n\n.app-root {\n  --bg-canvas: var(--dsw-alias-bg-base, #f4f6f9);\n  --bg-card: var(--dsw-alias-bg-layer-1, #ffffff);\n  --bg-subtle: color-mix(in oklab, var(--dsw-alias-bg-layer-1, #ffffff) 92%, var(--dsw-alias-label-primary, #0f172a));\n  --border-subtle: var(--dsw-alias-border-l1, #e2e8f0);\n  --border-strong: var(--dsw-alias-border-l2, #cbd5e1);\n  --text-primary: var(--dsw-alias-label-primary, #0f172a);\n  --text-secondary: var(--dsw-alias-label-secondary, #475569);\n  --text-muted: color-mix(in oklab, var(--dsw-alias-label-secondary, #475569) 82%, transparent);\n  --blue-primary: var(--dsw-alias-brand-primary, #2563eb);\n  --blue-hover: color-mix(in oklab, var(--dsw-alias-brand-primary, #2563eb) 84%, var(--dsw-alias-label-primary, #0f172a));\n  --blue-soft: color-mix(in oklab, var(--dsw-alias-brand-primary, #2563eb) 9%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --blue-border: color-mix(in oklab, var(--dsw-alias-brand-primary, #2563eb) 32%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --green-primary: var(--dsw-alias-state-success-primary, #10b981);\n  --green-soft: color-mix(in oklab, var(--dsw-alias-state-success-primary, #10b981) 12%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --green-border: color-mix(in oklab, var(--dsw-alias-state-success-primary, #10b981) 38%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --green-text: color-mix(in oklab, var(--dsw-alias-state-success-primary, #10b981) 72%, var(--dsw-alias-label-primary, #0f172a));\n  --red-primary: var(--dsw-alias-state-error-primary, #ef4444);\n  --red-soft: color-mix(in oklab, var(--dsw-alias-state-error-primary, #ef4444) 12%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --red-border: color-mix(in oklab, var(--dsw-alias-state-error-primary, #ef4444) 36%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --red-text: color-mix(in oklab, var(--dsw-alias-state-error-primary, #ef4444) 76%, var(--dsw-alias-label-primary, #0f172a));\n  --amber-primary: var(--dsw-alias-state-warn-primary, #f59e0b);\n  --amber-soft: color-mix(in oklab, var(--dsw-alias-state-warn-primary, #f59e0b) 14%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --amber-border: color-mix(in oklab, var(--dsw-alias-state-warn-primary, #f59e0b) 40%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --amber-text: color-mix(in oklab, var(--dsw-alias-state-warn-primary, #f59e0b) 70%, var(--dsw-alias-label-primary, #0f172a));\n  --purple-soft: color-mix(in oklab, var(--dsw-alias-state-idle-primary, #8b5cf6) 12%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --purple-border: color-mix(in oklab, var(--dsw-alias-state-idle-primary, #8b5cf6) 36%, var(--dsw-alias-bg-layer-1, #ffffff));\n  --purple-text: color-mix(in oklab, var(--dsw-alias-state-idle-primary, #8b5cf6) 74%, var(--dsw-alias-label-primary, #0f172a));\n  --shadow-card: 0 1px 3px color-mix(in oklab, var(--dsw-alias-label-primary, #0f172a) 8%, transparent);\n  --shadow-drawer: -12px 0 36px color-mix(in oklab, var(--dsw-alias-label-primary, #0f172a) 18%, transparent);\n}\n\n*,\n*::before,\n*::after {\n  box-sizing: border-box;\n}\n\n.bvwb-root,\n.app-root {\n  margin: 0;\n  padding: 0;\n  height: 100%;\n  min-height: 0;\n  background: var(--bg-canvas);\n  color: var(--text-primary);\n  font-family: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif);\n  -webkit-font-smoothing: antialiased;\n  font-size: 13.5px;\n}\n\n/* 面板内的 fixed 浮层（弹窗、抽屉、灯箱、提示）以面板为定位与裁剪容器，\n   这样它们不会盖住 Harness 自己的侧栏与会话区。 */\n.app-root {\n  position: relative;\n  contain: paint;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n/* Shadow host：占满 Harness 主面板。宿主元素在 light DOM，这份样式表在 shadow root 内，\n   所以高度同时由 React 内联样式兜底，这里只管 shadow 内部盒子的百分比基准。 */\n:host {\n  display: block;\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n}\n\n.bvwb-root {\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n}\n\nbutton,\ninput,\nselect,\ntextarea {\n  font-family: inherit;\n  font-size: inherit;\n}\n\nbutton {\n  cursor: pointer;\n}\n\nbutton:disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n\n/* ==================== 顶部全局导航 ==================== */\n.top-nav {\n  height: 54px;\n  background: var(--bg-card);\n  border-bottom: 1px solid var(--border-subtle);\n  padding: 0 20px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  position: sticky;\n  top: 0;\n  z-index: 40;\n}\n\n.brand-group {\n  display: flex;\n  align-items: center;\n  gap: 24px;\n}\n\n.brand-logo {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  font-size: 16px;\n  font-weight: 700;\n  letter-spacing: -0.01em;\n  color: var(--text-primary);\n  cursor: pointer;\n}\n\n.brand-mark {\n  width: 28px;\n  height: 28px;\n  border-radius: 8px;\n  background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);\n  color: #fff;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.28);\n}\n\n.nav-tabs {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  height: 54px;\n}\n\n.nav-tab {\n  height: 54px;\n  padding: 0 14px;\n  border: none;\n  background: transparent;\n  color: var(--text-secondary);\n  font-weight: 500;\n  font-size: 13.5px;\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  transition: color 0.15s;\n}\n\n.nav-tab:hover {\n  color: var(--text-primary);\n}\n\n.nav-tab.active {\n  color: var(--blue-primary);\n  font-weight: 600;\n}\n\n.nav-tab.active::after {\n  content: "";\n  position: absolute;\n  left: 12px;\n  right: 12px;\n  bottom: 0;\n  height: 2.5px;\n  border-radius: 2px 2px 0 0;\n  background: var(--blue-primary);\n}\n\n.nav-actions {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n}\n\n.status-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  padding: 5px 11px;\n  border-radius: 999px;\n  font-size: 12px;\n  font-weight: 500;\n  border: 1px solid var(--green-border);\n  background: var(--green-soft);\n  color: var(--green-text);\n}\n\n.status-pill.paused {\n  border-color: var(--amber-border);\n  background: var(--amber-soft);\n  color: var(--amber-text);\n}\n\n.pulse-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--green-primary);\n  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);\n}\n\n.status-pill.paused .pulse-dot {\n  background: var(--amber-primary);\n}\n\n/* ==================== 通用按钮、表单与徽标 ==================== */\n.btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  padding: 7px 13px;\n  border-radius: 8px;\n  border: 1px solid var(--border-subtle);\n  background: var(--bg-card);\n  color: var(--text-primary);\n  font-size: 13px;\n  font-weight: 500;\n  white-space: nowrap;\n  flex-shrink: 0;\n  transition: all 0.14s;\n}\n\n.btn:hover:not(:disabled) {\n  background: var(--bg-subtle);\n  border-color: var(--border-strong);\n}\n\n.btn-primary {\n  background: var(--blue-primary);\n  border-color: var(--blue-primary);\n  color: #fff;\n}\n\n.btn-primary:hover:not(:disabled) {\n  background: var(--blue-hover);\n  border-color: var(--blue-hover);\n}\n\n.btn-danger-outline {\n  background: var(--bg-card);\n  border-color: var(--red-border);\n  color: var(--red-text);\n}\n\n.btn-danger-outline:hover:not(:disabled) {\n  background: var(--red-soft);\n  border-color: var(--red-primary);\n}\n\n.btn-sm {\n  padding: 5px 11px;\n  font-size: 12.5px;\n  border-radius: 7px;\n}\n\n.btn-xs {\n  padding: 3px 8px;\n  font-size: 12px;\n  border-radius: 6px;\n}\n\n.link-btn {\n  border: none;\n  background: transparent;\n  color: var(--blue-primary);\n  font-size: 13px;\n  font-weight: 500;\n  padding: 2px 4px;\n}\n\n.link-btn:hover {\n  text-decoration: underline;\n}\n\n.badge {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 2px 8px;\n  border-radius: 6px;\n  font-size: 11.5px;\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n.badge-red { background: var(--red-soft); color: var(--red-text); }\n.badge-green { background: var(--green-soft); color: var(--green-text); }\n.badge-blue { background: var(--blue-soft); color: var(--blue-primary); }\n.badge-purple { background: var(--purple-soft); color: var(--purple-text); }\n.badge-amber { background: var(--amber-soft); color: var(--amber-text); }\n.badge-gray { background: var(--bg-subtle); color: var(--text-secondary); }\n\n.input-control,\n.select-control,\n.textarea-control {\n  background: var(--bg-card);\n  border: 1px solid var(--border-subtle);\n  border-radius: 8px;\n  padding: 7px 10px;\n  color: var(--text-primary);\n  outline: none;\n  transition: border-color 0.14s, box-shadow 0.14s;\n}\n\n.input-control:focus,\n.select-control:focus,\n.textarea-control:focus {\n  border-color: var(--blue-primary);\n  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);\n}\n\n.field-label {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  font-size: 12.5px;\n  color: var(--text-secondary);\n}\n\n.field-grid-2 {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 10px;\n}\n\n.field-grid-3 {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 10px;\n}\n\n.segment-group {\n  display: inline-flex;\n  background: var(--bg-subtle);\n  padding: 3px;\n  border-radius: 8px;\n  gap: 2px;\n}\n\n.segment-btn {\n  border: none;\n  background: transparent;\n  color: var(--text-secondary);\n  padding: 5px 12px;\n  border-radius: 6px;\n  font-size: 12.5px;\n  font-weight: 500;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n\n.segment-btn.active {\n  background: var(--bg-card);\n  color: var(--blue-primary);\n  font-weight: 600;\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);\n}\n\n.card-panel {\n  background: var(--bg-card);\n  border: 1px solid var(--border-subtle);\n  border-radius: var(--radius-lg);\n  box-shadow: var(--shadow-card);\n}\n\n/* ==================== 一屏式制作工作台主框架 ==================== */\n.studio-layout {\n  /* 面板高度由 Harness 主面板决定，不能用 100vh。 */\n  flex: 1 1 auto;\n  height: auto;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: 254px minmax(0, 1fr);\n  overflow: hidden;\n}\n\n.studio-sidebar {\n  background: var(--bg-card);\n  border-right: 1px solid var(--border-subtle);\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n}\n\n.sidebar-head {\n  padding: 12px 13px 10px;\n  border-bottom: 1px solid var(--border-subtle);\n}\n\n.sidebar-filter-pills {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 4px;\n}\n\n.mini-pill {\n  border: 1px solid var(--border-subtle);\n  background: var(--bg-subtle);\n  color: var(--text-secondary);\n  border-radius: 6px;\n  padding: 4px 2px;\n  font-size: 11px;\n  font-weight: 500;\n  text-align: center;\n}\n\n.mini-pill.active {\n  background: var(--blue-soft);\n  border-color: var(--blue-border);\n  color: var(--blue-primary);\n  font-weight: 600;\n}\n\n.sidebar-job-list {\n  flex: 1;\n  overflow-y: auto;\n  padding: 10px;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.job-card-item {\n  padding: 10px 11px;\n  border-radius: 10px;\n  border: 1.5px solid var(--border-subtle);\n  background: var(--bg-card);\n  cursor: pointer;\n  transition: border-color 0.14s, background 0.14s;\n}\n\n.job-card-item:hover {\n  border-color: var(--border-strong);\n}\n\n.job-card-item.selected {\n  border-color: var(--blue-primary);\n  background: var(--blue-soft);\n  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);\n}\n\n.job-seq {\n  font-size: 12px;\n  font-weight: 700;\n  color: var(--blue-primary);\n  font-variant-numeric: tabular-nums;\n}\n\n.job-item-title {\n  margin-top: 5px;\n  font-weight: 600;\n  font-size: 13px;\n  line-height: 1.35;\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n\n.job-mini-progress {\n  margin-top: 7px;\n  height: 4px;\n  border-radius: 99px;\n  background: var(--border-subtle);\n  overflow: hidden;\n}\n\n.job-mini-progress > div {\n  height: 100%;\n  background: var(--blue-primary);\n  transition: width 0.3s ease;\n}\n\n.job-item-foot {\n  margin-top: 6px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  font-size: 11px;\n  color: var(--text-muted);\n}\n\n.icon-ghost-btn {\n  border: none;\n  background: transparent;\n  color: var(--text-muted);\n  padding: 2px 4px;\n  border-radius: 4px;\n}\n\n.icon-ghost-btn:hover {\n  background: var(--bg-subtle);\n  color: var(--red-primary);\n}\n\n/* ==================== 右侧五步工作区 ==================== */\n.studio-main {\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n  overflow: hidden;\n}\n\n.empty-studio-hero {\n  flex: 1;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 32px;\n}\n\n.studio-stage-header {\n  height: 52px;\n  background: var(--bg-card);\n  border-bottom: 1px solid var(--border-subtle);\n  padding: 0 18px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-shrink: 0;\n}\n\n.stage-stepper {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  overflow-x: auto;\n}\n\n.stepper-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 11px;\n  border-radius: 999px;\n  border: 1px solid var(--border-subtle);\n  background: var(--bg-subtle);\n  color: var(--text-secondary);\n  font-size: 12.5px;\n  font-weight: 500;\n  white-space: nowrap;\n  transition: all 0.14s;\n}\n\n.stepper-btn.state-done .stepper-icon {\n  color: var(--green-primary);\n}\n\n.stepper-btn.active {\n  background: var(--blue-primary);\n  border-color: var(--blue-primary);\n  color: #fff;\n  font-weight: 600;\n}\n\n.stepper-btn.active .stepper-icon {\n  color: #fff;\n}\n\n.stepper-icon {\n  display: inline-flex;\n  align-items: center;\n  font-weight: 700;\n}\n\n.studio-stage-content {\n  flex: 1;\n  min-height: 0;\n  overflow: hidden;\n  display: flex;\n  flex-direction: column;\n}\n\n.stage-scroll-body {\n  flex: 1;\n  overflow-y: auto;\n  padding: 16px 20px 28px;\n}\n\n.stage-banner {\n  background: var(--bg-card);\n  border: 1px solid var(--border-subtle);\n  border-radius: var(--radius-lg);\n  padding: 13px 16px;\n  margin-bottom: 14px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 14px;\n}\n\n.stage-action-footer {\n  margin-top: 18px;\n  padding: 14px 18px;\n  background: var(--bg-card);\n  border: 1px solid var(--border-subtle);\n  border-radius: var(--radius-lg);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-wrap: wrap;\n}\n\n/* ==================== 双轨对照与分镜网格 ==================== */\n.dual-grid-2 {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 14px;\n}\n\n.dual-col-label {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--text-secondary);\n  margin-bottom: 5px;\n}\n\n.conv-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 9px;\n  border-radius: 999px;\n  border: 1px solid var(--blue-border);\n  background: var(--blue-soft);\n  font-size: 12px;\n  color: var(--text-primary);\n}\n\n.conv-pill:hover {\n  background: var(--blue-soft);\n}\n\n.storyboard-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));\n  gap: 12px;\n}\n\n.sb-grid-card {\n  background: var(--bg-card);\n  border: 1px solid var(--border-subtle);\n  border-radius: 12px;\n  padding: 11px;\n  display: grid;\n  grid-template-columns: 108px minmax(0, 1fr);\n  gap: 12px;\n}\n\n.sb-grid-thumb {\n  width: 108px;\n  aspect-ratio: 9 / 16;\n  border-radius: 8px;\n  overflow: hidden;\n  background: #0f172a;\n  position: relative;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.sb-grid-thumb img {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n\n.sb-shot-tag {\n  position: absolute;\n  top: 6px;\n  left: 6px;\n  background: rgba(15, 23, 42, 0.78);\n  color: #fff;\n  font-size: 10.5px;\n  font-weight: 700;\n  padding: 2px 6px;\n  border-radius: 5px;\n}\n\n.sb-dur-tag {\n  position: absolute;\n  bottom: 6px;\n  right: 6px;\n  background: rgba(37, 99, 235, 0.88);\n  color: #fff;\n  font-size: 10.5px;\n  font-weight: 600;\n  padding: 1px 5px;\n  border-radius: 4px;\n}\n\n.sb-grid-info {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  min-width: 0;\n}\n\n.sb-sec-pill {\n  font-size: 11px;\n  color: var(--blue-primary);\n  background: var(--blue-soft);\n  padding: 2px 7px;\n  border-radius: 5px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n/* ==================== 步骤 ④：多轨合成检查器 ==================== */\n.composer-shell {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n.composer-upper {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  /* 检视器列宽跟面板走，窄面板下不强制 400px。 */\n  grid-template-columns: clamp(300px, 32%, 490px) minmax(0, 1fr);\n  gap: 12px;\n  padding: 8px 14px;\n  overflow: hidden;\n}\n\n.composer-player-pane,\n.composer-inspector-pane {\n  background: var(--bg-card);\n  border: 1px solid var(--border-subtle);\n  border-radius: 12px;\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n  overflow: hidden;\n}\n\n.pane-bar {\n  height: 42px;\n  padding: 0 12px;\n  border-bottom: 1px solid var(--border-subtle);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex-shrink: 0;\n}\n\n.player-pane-bar {\n  white-space: nowrap;\n}\n\n.player-bar-left {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  flex-shrink: 0;\n}\n\n.player-clock-tag {\n  font-size: 11.5px;\n  color: var(--text-muted);\n  font-variant-numeric: tabular-nums;\n}\n\n.player-bar-right {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-shrink: 0;\n}\n\n.player-expand-btn {\n  padding: 4px 6px;\n  color: var(--text-secondary);\n}\n\n.player-expand-btn:hover:not(:disabled) {\n  color: var(--blue-primary);\n  border-color: var(--blue-border);\n  background: var(--blue-soft);\n}\n\n.player-canvas-wrap {\n  flex: 1;\n  min-height: 0;\n  padding: 8px 12px 10px;\n  background: var(--bg-subtle);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  overflow: hidden;\n}\n\n.phone-stage-slot {\n  flex: 1;\n  min-height: 0;\n  width: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  overflow: hidden;\n}\n\n.phone-stage {\n  height: 100%;\n  max-height: 100%;\n  max-width: 100%;\n  aspect-ratio: 9 / 16;\n  border-radius: 14px;\n  overflow: hidden;\n  background: #0f172a;\n  position: relative;\n  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.22);\n  border: 1px solid var(--border-strong);\n}\n\n.phone-stage video {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  display: block;\n}\n\n/* 1080×1920 虚拟原生画布：1:1 复刻 backend/renderer.py 的坐标、字号与圆角，再按比例缩放 */\n.native-stage-1080 {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 1080px;\n  height: 1920px;\n  transform-origin: top left;\n  overflow: hidden;\n  font-family: "Hiragino Sans GB", "PingFang SC", "STHeiti", "Microsoft YaHei", sans-serif;\n  -webkit-font-smoothing: antialiased;\n}\n\n.stage-bg-img {\n  width: 1080px;\n  height: 1920px;\n  object-fit: cover;\n  display: block;\n}\n\n.stage-bg-placeholder {\n  width: 1080px;\n  height: 1920px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--text-muted);\n  font-size: 36px;\n}\n\n@keyframes kf-zoom-in {\n  from { transform: scale(1); }\n  to { transform: scale(1.1); }\n}\n@keyframes kf-zoom-out {\n  from { transform: scale(1.1); }\n  to { transform: scale(1); }\n}\n@keyframes kf-pan-right {\n  from { transform: scale(1.08) translateX(-2%); }\n  to { transform: scale(1.08) translateX(2%); }\n}\n\n.stage-bg-img.motion-zoom_in { animation: kf-zoom-in 10s linear infinite alternate; }\n.stage-bg-img.motion-zoom_out { animation: kf-zoom-out 10s linear infinite alternate; }\n.stage-bg-img.motion-pan_right { animation: kf-pan-right 10s linear infinite alternate; }\n\n/* 第 2 层：顶部章节横幅（严格对齐 renderer.py: margin_x=52, top=108, radius=24, badge=26px, title=38px/33px） */\n.overlay-chapter-bar {\n  position: absolute;\n  top: 108px;\n  left: 52px;\n  right: 52px;\n  min-height: 98px;\n  padding: 18px 26px 18px 22px;\n  border-radius: 24px;\n  background: rgba(15, 23, 42, 0.88);\n  border: 2px solid rgba(59, 130, 246, 0.82);\n  box-shadow: 4px 6px 0 rgba(0, 0, 0, 0.32);\n  display: flex;\n  align-items: center;\n  gap: 22px;\n  cursor: pointer;\n}\n\n.overlay-chapter-bar.is-multiline {\n  min-height: 132px;\n  padding: 20px 26px 20px 22px;\n}\n\n.ov-ch-badge {\n  background: var(--blue-primary);\n  color: #ffffff;\n  font-size: 26px;\n  font-weight: 700;\n  height: 48px;\n  padding: 0 18px;\n  border-radius: 14px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  white-space: nowrap;\n  flex-shrink: 0;\n  line-height: 1;\n}\n\n.ov-ch-title {\n  color: #ffffff;\n  font-size: 38px;\n  font-weight: 700;\n  line-height: 44px;\n  white-space: nowrap;\n}\n\n.overlay-chapter-bar.is-multiline .ov-ch-title {\n  font-size: 33px;\n  line-height: 44px;\n  white-space: normal;\n  word-break: break-word;\n}\n\n/* 第 3 层：中下部重点信息卡（严格对齐 renderer.py: margin_x=64, bot_y=1452 => bottom=468px, radius=28） */\n.overlay-info-card {\n  position: absolute;\n  bottom: 468px;\n  left: 64px;\n  right: 64px;\n  padding: 24px 32px 26px 32px;\n  border-radius: 28px;\n  background: rgba(15, 23, 42, 0.88);\n  border: 3px solid rgba(59, 130, 246, 0.82);\n  color: #ffffff;\n  cursor: pointer;\n  box-shadow: 5px 8px 0 rgba(0, 0, 0, 0.37);\n}\n\n.overlay-info-card::before {\n  content: "";\n  position: absolute;\n  left: 0;\n  top: 24px;\n  bottom: 24px;\n  width: 9px;\n  border-radius: 4px;\n  background: var(--blue-primary);\n}\n\n.ov-card-head {\n  display: flex;\n  align-items: center;\n  gap: 18px;\n  min-height: 50px;\n}\n\n.ov-card-badge {\n  background: var(--blue-primary);\n  color: #ffffff;\n  font-size: 24px;\n  font-weight: 700;\n  height: 40px;\n  padding: 0 14px;\n  border-radius: 11px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  white-space: nowrap;\n  flex-shrink: 0;\n  line-height: 1;\n}\n\n.ov-card-title {\n  font-size: 38px;\n  font-weight: 700;\n  color: #ffffff;\n  line-height: 1.25;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.ov-card-divider {\n  height: 2px;\n  background: rgba(255, 255, 255, 0.14);\n  margin: 16px 0 18px;\n}\n\n.ov-card-bullets {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.ov-card-bullets li {\n  display: flex;\n  align-items: flex-start;\n  gap: 16px;\n}\n\n.ov-card-dot {\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  background: #60a5fa;\n  margin-top: 15px;\n  margin-left: 4px;\n  flex-shrink: 0;\n}\n\n.ov-card-bullet-text {\n  font-size: 31px;\n  line-height: 44px;\n  color: rgba(226, 232, 240, 0.98);\n  word-break: break-word;\n}\n\n/* B-Roll 主题配色（与 renderer.py BROLL_THEMES 精确一致） */\n.broll-theme-dark_glass .overlay-chapter-bar,\n.broll-theme-dark_glass .overlay-info-card {\n  background: rgba(17, 24, 39, 0.9);\n  border-color: rgba(255, 255, 255, 0.37);\n}\n.broll-theme-dark_glass .ov-ch-badge,\n.broll-theme-dark_glass .ov-card-badge,\n.broll-theme-dark_glass .overlay-info-card::before {\n  background: #059669;\n}\n.broll-theme-dark_glass .ov-card-dot {\n  background: #34d399;\n}\n.broll-theme-dark_glass .ov-card-bullet-text {\n  color: rgba(229, 231, 235, 0.98);\n}\n\n.broll-theme-warm_amber .overlay-chapter-bar,\n.broll-theme-warm_amber .overlay-info-card {\n  background: rgba(24, 24, 27, 0.9);\n  border-color: rgba(245, 158, 11, 0.84);\n}\n.broll-theme-warm_amber .ov-ch-badge,\n.broll-theme-warm_amber .ov-card-badge,\n.broll-theme-warm_amber .overlay-info-card::before {\n  background: #d97706;\n}\n.broll-theme-warm_amber .ov-ch-title,\n.broll-theme-warm_amber .ov-card-title {\n  color: #fef3c7;\n}\n.broll-theme-warm_amber .ov-card-dot {\n  background: #fbbf24;\n}\n.broll-theme-warm_amber .ov-card-bullet-text {\n  color: rgba(244, 244, 245, 0.98);\n}\n\n/* 第 4 层：底部防拆帧字幕（严格对齐 renderer.py ASS: Fontsize=58, MarginL/R=64, MarginV=250） */\n.subtitle-overlay {\n  position: absolute;\n  left: 64px;\n  right: 64px;\n  bottom: 250px;\n  text-align: center;\n  font-size: 58px;\n  font-weight: 700;\n  letter-spacing: 1px;\n  line-height: 1.28;\n  white-space: pre-line;\n  pointer-events: none;\n}\n\n.subtitle-overlay.black_outline {\n  color: #ffffff;\n  -webkit-text-stroke: 3px #111827;\n  paint-order: stroke fill;\n  text-shadow:\n    0 5px 0 #111827,\n    0 -4px 0 #111827,\n    4px 0 0 #111827,\n    -4px 0 0 #111827,\n    4px 4px 0 #111827,\n    -4px 4px 0 #111827,\n    4px -4px 0 #111827,\n    -4px -4px 0 #111827,\n    0 8px 14px rgba(0, 0, 0, 0.65);\n}\n\n.subtitle-overlay.dark_box {\n  color: #ffffff;\n  background: rgba(24, 24, 27, 0.86);\n  padding: 14px 26px;\n  border-radius: 16px;\n  width: fit-content;\n  max-width: 952px;\n  margin: 0 auto;\n  left: 0;\n  right: 0;\n}\n\n.subtitle-overlay.warm_gold {\n  color: #ffe258;\n  -webkit-text-stroke: 3px #111827;\n  paint-order: stroke fill;\n  text-shadow:\n    0 5px 0 #111827,\n    0 -4px 0 #111827,\n    4px 0 0 #111827,\n    -4px 0 0 #111827,\n    4px 4px 0 #111827,\n    -4px 4px 0 #111827,\n    4px -4px 0 #111827,\n    -4px -4px 0 #111827,\n    0 8px 14px rgba(0, 0, 0, 0.65);\n}\n\n.player-controls-row {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: nowrap;\n  justify-content: center;\n  flex-shrink: 0;\n}\n\n/* 一键放大预览沉浸弹窗 */\n.preview-lightbox-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 80;\n  background: rgba(10, 15, 28, 0.82);\n  backdrop-filter: blur(6px);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 18px;\n}\n\n.preview-lightbox-panel {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 12px;\n  max-height: 100%;\n  width: min(620px, 100%);\n}\n\n.preview-lightbox-head {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 8px 14px;\n  border-radius: 12px;\n  background: rgba(15, 23, 42, 0.9);\n  border: 1px solid rgba(148, 163, 184, 0.25);\n}\n\n.lightbox-shot-pill {\n  background: rgba(37, 99, 235, 0.25);\n  color: #93c5fd;\n  border: 1px solid rgba(96, 165, 250, 0.35);\n  border-radius: 6px;\n  padding: 2px 8px;\n  font-size: 11.5px;\n  font-weight: 600;\n}\n\n.lightbox-seg {\n  background: rgba(30, 41, 59, 0.95);\n}\n\n.lightbox-seg .segment-btn {\n  color: #cbd5e1;\n}\n\n.lightbox-seg .segment-btn.active {\n  background: var(--blue-primary);\n  color: #ffffff;\n}\n\n.lightbox-close-btn {\n  border: 1px solid rgba(148, 163, 184, 0.3);\n  background: rgba(30, 41, 59, 0.8);\n  color: #e2e8f0;\n  width: 30px;\n  height: 30px;\n  border-radius: 8px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.lightbox-close-btn:hover {\n  background: rgba(239, 68, 68, 0.25);\n  border-color: rgba(248, 113, 113, 0.6);\n  color: #fff;\n}\n\n.preview-lightbox-stage-wrap {\n  /* 面板高度有限：用弹性高度而非视口单位，避免弹层比 Harness 主面板还高。 */\n  flex: 1 1 auto;\n  min-height: 0;\n  max-height: 820px;\n  height: auto;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.lightbox-phone-stage {\n  height: 100%;\n  border-radius: 18px;\n  border: 1.5px solid rgba(148, 163, 184, 0.35);\n  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);\n}\n\n.preview-lightbox-foot {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 9px 14px;\n  border-radius: 12px;\n  background: rgba(15, 23, 42, 0.9);\n  border: 1px solid rgba(148, 163, 184, 0.25);\n}\n\n.lightbox-scrubber {\n  flex: 1;\n  accent-color: var(--blue-primary);\n  cursor: pointer;\n}\n\n.inspector-body {\n  flex: 1;\n  overflow-y: auto;\n  padding: 13px 15px;\n}\n\n.insp-thumb {\n  width: 96px;\n  aspect-ratio: 9 / 16;\n  border-radius: 8px;\n  overflow: hidden;\n  border: 1px solid var(--border-subtle);\n  background: #0f172a;\n  flex-shrink: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.insp-thumb img {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n\n.micro-prompt-box {\n  padding: 8px 10px;\n  border-radius: 8px;\n  background: var(--blue-soft);\n  border: 1px solid var(--blue-border);\n  display: flex;\n  gap: 8px;\n}\n\n/* ==================== 底部五轨真实比例时间轴 ==================== */\n.composer-timeline-dock {\n  height: 196px;\n  background: var(--bg-card);\n  border-top: 1px solid var(--border-subtle);\n  display: flex;\n  flex-direction: column;\n  flex-shrink: 0;\n}\n\n.timeline-toolbar {\n  height: 32px;\n  padding: 0 14px;\n  border-bottom: 1px solid var(--border-subtle);\n  background: var(--bg-subtle);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\n.timeline-tracks-wrap {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: 96px minmax(0, 1fr);\n  overflow: hidden;\n}\n\n.timeline-labels-col {\n  border-right: 1px solid var(--border-subtle);\n  background: var(--bg-subtle);\n  display: flex;\n  flex-direction: column;\n}\n\n.tl-label-cell {\n  height: 27px;\n  padding: 0 10px;\n  border-bottom: 1px solid var(--border-subtle);\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--text-secondary);\n  display: flex;\n  align-items: center;\n}\n\n.tl-label-cell.ruler-corner {\n  height: 22px;\n  font-size: 11px;\n  color: var(--text-muted);\n  background: var(--bg-subtle);\n}\n\n.timeline-scroll-area {\n  overflow-x: auto;\n  overflow-y: hidden;\n  position: relative;\n  background: var(--bg-card);\n}\n\n.timeline-canvas {\n  position: relative;\n  min-height: 100%;\n}\n\n.playhead-line {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  width: 2px;\n  background: #ef4444;\n  z-index: 25;\n  pointer-events: none;\n}\n\n.playhead-cap {\n  position: absolute;\n  top: 0;\n  left: -5px;\n  width: 12px;\n  height: 10px;\n  background: #ef4444;\n  border-radius: 2px 2px 6px 6px;\n}\n\n.tl-ruler-row {\n  height: 22px;\n  background: var(--bg-subtle);\n  border-bottom: 1px solid var(--border-subtle);\n  position: relative;\n  cursor: pointer;\n  user-select: none;\n}\n\n.tl-tick {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  border-left: 1px solid var(--border-strong);\n  padding-left: 4px;\n  font-size: 10px;\n  color: var(--text-muted);\n  display: flex;\n  align-items: center;\n}\n\n.tl-lane {\n  height: 27px;\n  border-bottom: 1px solid var(--border-subtle);\n  position: relative;\n}\n\n.tl-block {\n  position: absolute;\n  top: 2px;\n  height: 22px;\n  border-radius: 5px;\n  padding: 0 6px;\n  font-size: 11px;\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  overflow: hidden;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: filter 0.12s, box-shadow 0.12s;\n}\n\n.tl-block:hover {\n  filter: brightness(0.97);\n}\n\n.tl-block.selected {\n  box-shadow: 0 0 0 2px var(--blue-hover);\n  z-index: 5;\n}\n\n.tl-chapter {\n  background: var(--blue-soft);\n  border: 1px solid var(--blue-border);\n  color: var(--blue-primary);\n}\n\n.tl-infocard {\n  background: var(--amber-soft);\n  border: 1px solid var(--amber-border);\n  color: var(--amber-text);\n  font-weight: 600;\n}\n\n.tl-shot {\n  background: var(--bg-subtle);\n  border: 1px solid var(--border-strong);\n  color: var(--text-primary);\n}\n\n.tl-shot-thumb {\n  width: 13px;\n  height: 18px;\n  border-radius: 2px;\n  object-fit: cover;\n  flex-shrink: 0;\n}\n\n.tl-dur {\n  margin-left: auto;\n  font-size: 10px;\n  color: var(--text-muted);\n}\n\n.tl-audio {\n  background: var(--purple-soft);\n  border: 1px solid var(--purple-border);\n  color: var(--purple-text);\n}\n\n.tl-sub {\n  background: var(--green-soft);\n  border: 1px solid var(--green-border);\n  color: var(--green-text);\n}\n\n/* ==================== 步骤 ⑤：确认导出面板 ==================== */\n.export-layout {\n  display: grid;\n  grid-template-columns: 1.25fr 0.85fr;\n  gap: 16px;\n}\n\n.check-summary-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 10px;\n}\n\n.check-item {\n  background: var(--bg-subtle);\n  border: 1px solid var(--border-subtle);\n  border-radius: 9px;\n  padding: 10px 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.check-label {\n  font-size: 12px;\n  color: var(--text-muted);\n}\n\n.copy-block {\n  background: var(--bg-subtle);\n  border: 1px solid var(--border-subtle);\n  border-radius: 8px;\n  padding: 10px 12px;\n}\n\n/* ==================== 词典页、弹窗与抽屉 ==================== */\n.page-shell {\n  flex: 1 1 auto;\n  min-height: 0;\n  width: 100%;\n  max-width: 1400px;\n  margin: 0 auto;\n  padding: 20px 24px 56px;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n}\n\n.toolbar-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  margin-bottom: 14px;\n  flex-wrap: wrap;\n}\n\n.data-table {\n  width: 100%;\n  border-collapse: collapse;\n}\n\n.data-table th {\n  text-align: left;\n  padding: 11px 16px;\n  font-size: 12.5px;\n  font-weight: 600;\n  color: var(--text-muted);\n  background: var(--bg-subtle);\n  border-bottom: 1px solid var(--border-subtle);\n}\n\n.data-table td {\n  padding: 12px 16px;\n  border-bottom: 1px solid var(--border-subtle);\n  vertical-align: middle;\n}\n\n.modal-backdrop,\n.drawer-backdrop {\n  position: fixed;\n  inset: 0;\n  background: rgba(15, 23, 42, 0.36);\n  backdrop-filter: blur(2px);\n  z-index: 60;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.modal-backdrop {\n  padding: 16px;\n}\n\n.modal-box {\n  width: min(680px, 100%);\n  max-height: 100%;\n  background: var(--bg-card);\n  border-radius: 14px;\n  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22);\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n.modal-header,\n.drawer-header {\n  padding: 15px 20px;\n  border-bottom: 1px solid var(--border-subtle);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\n.modal-body,\n.drawer-body {\n  padding: 16px 20px;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 13px;\n}\n\n.modal-footer,\n.drawer-footer {\n  padding: 13px 20px;\n  border-top: 1px solid var(--border-subtle);\n  background: var(--bg-subtle);\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 10px;\n}\n\n.drawer-backdrop {\n  justify-content: flex-end;\n}\n\n.drawer-panel {\n  width: min(500px, 100%);\n  height: 100%;\n  background: var(--bg-card);\n  box-shadow: var(--shadow-drawer);\n  display: flex;\n  flex-direction: column;\n}\n\n.config-card {\n  border: 1px solid var(--border-subtle);\n  border-radius: 11px;\n  padding: 13px 15px;\n  background: var(--bg-subtle);\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.toast-banner {\n  position: fixed;\n  right: 22px;\n  bottom: 22px;\n  z-index: 90;\n  padding: 10px 16px;\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-overlay, #0f172a);\n  color: var(--dsw-alias-label-primary, #fff);\n  border: 1px solid var(--border-subtle);\n  font-size: 13px;\n  font-weight: 500;\n  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.24);\n}\n\n.toast-banner.error {\n  background: var(--dsw-alias-state-error-primary, #dc2626);\n  color: #fff;\n}\n\n/* 后端不可用时的常驻提示条：比 toast 更显眼，并带重试入口。 */\n.backend-banner {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n  padding: 9px 14px;\n  font-size: 12.5px;\n  color: var(--red-text);\n  background: var(--red-soft);\n  border-bottom: 1px solid var(--red-border);\n}\n\n.backend-banner-hint {\n  color: var(--text-muted);\n  font-size: 12px;\n}\n\n@keyframes spin {\n  to { transform: rotate(360deg); }\n}\n\n.spin {\n  animation: spin 0.9s linear infinite;\n}\n\n/* ==================== 品牌知识库上传与审核弹窗 ==================== */\n.kb-upload-zone {\n  border: 1.5px dashed var(--border-strong);\n  border-radius: 11px;\n  padding: 14px 16px;\n  background: var(--bg-subtle);\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.kb-file-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.kb-file-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 9px;\n  border-radius: 8px;\n  background: var(--bg-card);\n  border: 1px solid var(--border-subtle);\n  font-size: 12.5px;\n}\n\n.kb-preview-summary {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n  padding: 10px 12px;\n  border-radius: 10px;\n  background: var(--bg-subtle);\n  border: 1px solid var(--border-subtle);\n}\n\n.kb-warning-box {\n  padding: 10px 13px;\n  border-radius: 9px;\n  background: var(--amber-soft);\n  border: 1px solid var(--amber-border);\n  color: var(--amber-text);\n  font-size: 12.5px;\n}\n\n.kb-preview-table-wrap {\n  border: 1px solid var(--border-subtle);\n  border-radius: 10px;\n  max-height: min(48vh, 340px);\n  overflow-y: auto;\n}\n\n.kb-preview-table th {\n  position: sticky;\n  top: 0;\n  z-index: 2;\n  padding: 9px 10px;\n}\n\n.kb-preview-table td {\n  padding: 8px 10px;\n  vertical-align: top;\n}\n\n.kb-cell-input {\n  width: 100%;\n  padding: 5px 8px;\n  font-size: 12.5px;\n}\n\n/* ==================== 首次使用配置引导 ==================== */\n.onboarding-card {\n  margin: 10px 14px 0;\n  padding: 14px 16px;\n  border: 1px solid var(--amber-border, #fcd34d);\n  border-radius: var(--radius-lg, 12px);\n  background: var(--amber-soft, #fffbeb);\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.onboarding-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n}\n\n.onboarding-title {\n  display: block;\n  font-size: 14px;\n  font-weight: 650;\n  color: var(--text-primary);\n}\n\n.onboarding-lede {\n  margin: 4px 0 0;\n  font-size: 12.5px;\n  line-height: 1.6;\n  color: var(--text-secondary);\n  max-width: 92ch;\n}\n\n.onboarding-list {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.onboarding-list li {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 10px;\n  border-radius: 8px;\n  background: var(--bg-card);\n  border: 1px solid var(--border-subtle);\n  font-size: 12.5px;\n}\n\n.onboarding-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  flex: 0 0 auto;\n  background: var(--dsw-alias-state-idle-primary, #94a3b8);\n}\n\n.onboarding-list li.ready .onboarding-dot { background: var(--green-text, #047857); }\n.onboarding-list li.missing .onboarding-dot { background: var(--red-text, #b91c1c); }\n\n.onboarding-name { font-weight: 600; color: var(--text-primary); }\n\n.onboarding-state {\n  font-size: 11px;\n  padding: 0 6px;\n  border-radius: 999px;\n  border: 1px solid var(--border-subtle);\n  color: var(--text-muted);\n}\n\n.onboarding-list li.ready .onboarding-state { color: var(--green-text); border-color: var(--green-border); }\n.onboarding-list li.missing .onboarding-state { color: var(--red-text); border-color: var(--red-border); }\n\n.onboarding-required { color: var(--text-secondary); font-size: 12px; }\n.onboarding-hint { color: var(--text-muted); font-size: 11.5px; flex: 1 1 220px; }\n\n.onboarding-steps {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px 16px;\n  font-size: 12px;\n  color: var(--text-secondary);\n}\n\n.onboarding-actions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 10px;\n}\n\n.onboarding-note { font-size: 11.5px; color: var(--text-muted); }\n';

    // src/client/app/App.jsx
    var import_react11 = __toESM(require("react"), 1);

    // src/client/app/api.js
    var API_BASE = "/batch-video-workbench";
    var BASE = API_BASE;
    async function request(path, options = {}) {
      const res = await fetch(`${BASE}${path}`, {
        headers: {
          "Content-Type": "application/json",
          ...options.headers || {}
        },
        ...options
      });
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        const data = await res.json();
        if (!res.ok || data.ok === false) {
          throw new Error(data.error || `请求失败 (${res.status})`);
        }
        return data;
      }
      if (!res.ok) {
        throw new Error(`请求失败 (${res.status})`);
      }
      return res;
    }
    var api = {
      getOverview: () => request("/api/overview"),
      listJobs: (params = {}) => {
        const qs = new URLSearchParams();
        if (params.status) qs.set("status", params.status);
        if (params.lexicon_id) qs.set("lexicon_id", params.lexicon_id);
        if (params.search) qs.set("search", params.search);
        return request(`/api/jobs?${qs.toString()}`);
      },
      getJob: (jobId) => request(`/api/jobs/${jobId}`),
      createJobsBatch: (lexiconId, items, runMode = "auto_to_review", targetShotCount = 18) => request("/api/jobs/batch", {
        method: "POST",
        body: JSON.stringify({
          lexicon_id: lexiconId,
          items,
          run_mode: runMode,
          target_shot_count: targetShotCount
        })
      }),
      deleteJob: (jobId) => request(`/api/jobs/${jobId}`, { method: "DELETE" }),
      prioritizeJob: (jobId) => request(`/api/jobs/${jobId}/prioritize`, { method: "POST", body: "{}" }),
      advanceJob: (jobId, payload = {}) => request(`/api/jobs/${jobId}/advance`, {
        method: "POST",
        body: JSON.stringify(payload)
      }),
      retryJob: (jobId, fromStep = "parse") => request(`/api/jobs/${jobId}/retry`, {
        method: "POST",
        body: JSON.stringify({ from_step: fromStep })
      }),
      renderJob: (jobId) => request(`/api/jobs/${jobId}/render`, { method: "POST", body: "{}" }),
      replanBroll: (jobId) => request(`/api/jobs/${jobId}/replan-broll`, { method: "POST", body: "{}" }),
      toggleQueue: (paused) => request("/api/queue/toggle", {
        method: "POST",
        body: JSON.stringify(paused === void 0 ? {} : { paused })
      }),
      saveParsedDoc: (jobId, payload) => request(`/api/jobs/${jobId}/parsed-doc`, {
        method: "PUT",
        body: JSON.stringify(payload)
      }),
      saveDualTrack: (jobId, dualTrack) => request(`/api/jobs/${jobId}/dual-track`, {
        method: "PUT",
        body: JSON.stringify({ dual_track: dualTrack })
      }),
      saveBrolls: (jobId, brollList) => request(`/api/jobs/${jobId}/brolls`, {
        method: "PUT",
        body: JSON.stringify({ broll: brollList })
      }),
      updateJobStyle: (jobId, style) => request(`/api/jobs/${jobId}/style`, {
        method: "PUT",
        body: JSON.stringify(style)
      }),
      updateShot: (jobId, shotId, patch) => request(`/api/jobs/${jobId}/shots/${shotId}`, {
        method: "PUT",
        body: JSON.stringify(patch)
      }),
      regenerateShotImage: (jobId, shotId, payload = {}) => request(`/api/jobs/${jobId}/shots/${shotId}/regenerate-image`, {
        method: "POST",
        body: JSON.stringify(payload)
      }),
      uploadShotImage: (jobId, shotId, dataUrl) => request(`/api/jobs/${jobId}/shots/${shotId}/upload-image`, {
        method: "POST",
        body: JSON.stringify({ data_url: dataUrl })
      }),
      regenerateShotAudio: (jobId, shotId, payload = {}) => request(`/api/jobs/${jobId}/shots/${shotId}/regenerate-audio`, {
        method: "POST",
        body: JSON.stringify(payload)
      }),
      addTermToLexicon: (jobId, term) => request(`/api/jobs/${jobId}/add-term`, {
        method: "POST",
        body: JSON.stringify(term)
      }),
      listLexicons: () => request("/api/lexicons"),
      parseKnowledgeToLexicon: (payload) => request("/api/lexicons/parse-knowledge", { method: "POST", body: JSON.stringify(payload) }),
      createLexicon: (payload) => request("/api/lexicons", { method: "POST", body: JSON.stringify(payload) }),
      mergeLexiconTerms: (lexId, terms) => request(`/api/lexicons/${lexId}/merge-terms`, { method: "POST", body: JSON.stringify({ terms }) }),
      updateLexicon: (lexId, payload) => request(`/api/lexicons/${lexId}`, { method: "PUT", body: JSON.stringify(payload) }),
      deleteLexicon: (lexId) => request(`/api/lexicons/${lexId}`, { method: "DELETE" }),
      upsertLexiconTerm: (lexId, term) => request(`/api/lexicons/${lexId}/terms`, { method: "POST", body: JSON.stringify(term) }),
      getSettings: () => request("/api/settings"),
      saveSettings: (settings) => request("/api/settings", { method: "PUT", body: JSON.stringify(settings) }),
      testSetting: (module2, config) => request("/api/settings/test", { method: "POST", body: JSON.stringify({ module: module2, config }) }),
      async downloadBatchZip(jobIds = []) {
        const res = await fetch(`${BASE}/api/jobs/download-zip`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ job_ids: jobIds })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "批量打包下载失败");
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "视频成片打包导出.zip";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }
    };

    // src/client/app/components/TopNav.jsx
    var import_react3 = __toESM(require("react"), 1);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/createLucideIcon.js
    var import_react2 = require("react");

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/shared/src/utils.js
    var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
    var mergeClasses = (...classes) => classes.filter((className, index, array) => {
      return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
    }).join(" ").trim();

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/Icon.js
    var import_react = require("react");

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/defaultAttributes.js
    var defaultAttributes = {
      xmlns: "http://www.w3.org/2000/svg",
      width: 24,
      height: 24,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    };

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/Icon.js
    var Icon = (0, import_react.forwardRef)(
      ({
        color = "currentColor",
        size = 24,
        strokeWidth = 2,
        absoluteStrokeWidth,
        className = "",
        children,
        iconNode,
        ...rest
      }, ref) => {
        return (0, import_react.createElement)(
          "svg",
          {
            ref,
            ...defaultAttributes,
            width: size,
            height: size,
            stroke: color,
            strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
            className: mergeClasses("lucide", className),
            ...rest
          },
          [
            ...iconNode.map(([tag, attrs]) => (0, import_react.createElement)(tag, attrs)),
            ...Array.isArray(children) ? children : [children]
          ]
        );
      }
    );

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/createLucideIcon.js
    var createLucideIcon = (iconName, iconNode) => {
      const Component = (0, import_react2.forwardRef)(
        ({ className, ...props }, ref) => (0, import_react2.createElement)(Icon, {
          ref,
          iconNode,
          className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
          ...props
        })
      );
      Component.displayName = `${iconName}`;
      return Component;
    };

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/arrow-right.js
    var ArrowRight = createLucideIcon("ArrowRight", [
      ["path", { d: "M5 12h14", key: "1ays0h" }],
      ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/arrow-up-to-line.js
    var ArrowUpToLine = createLucideIcon("ArrowUpToLine", [
      ["path", { d: "M5 3h14", key: "7usisc" }],
      ["path", { d: "m18 13-6-6-6 6", key: "1kf1n9" }],
      ["path", { d: "M12 7v14", key: "1akyts" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/book-open.js
    var BookOpen = createLucideIcon("BookOpen", [
      ["path", { d: "M12 7v14", key: "1akyts" }],
      [
        "path",
        {
          d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
          key: "ruj8y"
        }
      ]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/book-plus.js
    var BookPlus = createLucideIcon("BookPlus", [
      ["path", { d: "M12 7v6", key: "lw1j43" }],
      [
        "path",
        {
          d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20",
          key: "k3hazp"
        }
      ],
      ["path", { d: "M9 10h6", key: "9gxzsh" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/check-check.js
    var CheckCheck = createLucideIcon("CheckCheck", [
      ["path", { d: "M18 6 7 17l-5-5", key: "116fxf" }],
      ["path", { d: "m22 10-7.5 7.5L13 16", key: "ke71qq" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/check.js
    var Check = createLucideIcon("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/circle-alert.js
    var CircleAlert = createLucideIcon("CircleAlert", [
      ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
      ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }],
      ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/circle-check.js
    var CircleCheck = createLucideIcon("CircleCheck", [
      ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
      ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/clapperboard.js
    var Clapperboard = createLucideIcon("Clapperboard", [
      [
        "path",
        { d: "M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z", key: "1tn4o7" }
      ],
      ["path", { d: "m6.2 5.3 3.1 3.9", key: "iuk76l" }],
      ["path", { d: "m12.4 3.4 3.1 4", key: "6hsd6n" }],
      ["path", { d: "M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z", key: "ltgou9" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/copy.js
    var Copy = createLucideIcon("Copy", [
      ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
      ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/cpu.js
    var Cpu = createLucideIcon("Cpu", [
      ["rect", { width: "16", height: "16", x: "4", y: "4", rx: "2", key: "14l7u7" }],
      ["rect", { width: "6", height: "6", x: "9", y: "9", rx: "1", key: "5aljv4" }],
      ["path", { d: "M15 2v2", key: "13l42r" }],
      ["path", { d: "M15 20v2", key: "15mkzm" }],
      ["path", { d: "M2 15h2", key: "1gxd5l" }],
      ["path", { d: "M2 9h2", key: "1bbxkp" }],
      ["path", { d: "M20 15h2", key: "19e6y8" }],
      ["path", { d: "M20 9h2", key: "19tzq7" }],
      ["path", { d: "M9 2v2", key: "165o2o" }],
      ["path", { d: "M9 20v2", key: "i2bqo8" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/download.js
    var Download = createLucideIcon("Download", [
      ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
      ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
      ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/file-plus-2.js
    var FilePlus2 = createLucideIcon("FilePlus2", [
      ["path", { d: "M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4", key: "1pf5j1" }],
      ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
      ["path", { d: "M3 15h6", key: "4e2qda" }],
      ["path", { d: "M6 12v6", key: "1u72j0" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/file-text.js
    var FileText = createLucideIcon("FileText", [
      ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
      ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
      ["path", { d: "M10 9H8", key: "b1mrlr" }],
      ["path", { d: "M16 13H8", key: "t4e002" }],
      ["path", { d: "M16 17H8", key: "z1uh3a" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/file-up.js
    var FileUp = createLucideIcon("FileUp", [
      ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
      ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
      ["path", { d: "M12 12v6", key: "3ahymv" }],
      ["path", { d: "m15 15-3-3-3 3", key: "15xj92" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/film.js
    var Film = createLucideIcon("Film", [
      ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
      ["path", { d: "M7 3v18", key: "bbkbws" }],
      ["path", { d: "M3 7.5h4", key: "zfgn84" }],
      ["path", { d: "M3 12h18", key: "1i2n21" }],
      ["path", { d: "M3 16.5h4", key: "1230mu" }],
      ["path", { d: "M17 3v18", key: "in4fa5" }],
      ["path", { d: "M17 7.5h4", key: "myr1c1" }],
      ["path", { d: "M17 16.5h4", key: "go4c1d" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/gauge.js
    var Gauge = createLucideIcon("Gauge", [
      ["path", { d: "m12 14 4-4", key: "9kzdfg" }],
      ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0", key: "19p75a" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/image.js
    var Image = createLucideIcon("Image", [
      ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
      ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
      ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/layers.js
    var Layers = createLucideIcon("Layers", [
      [
        "path",
        {
          d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
          key: "zw3jo"
        }
      ],
      [
        "path",
        {
          d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
          key: "1wduqc"
        }
      ],
      [
        "path",
        {
          d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
          key: "kqbvx6"
        }
      ]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/loader-circle.js
    var LoaderCircle = createLucideIcon("LoaderCircle", [
      ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/maximize-2.js
    var Maximize2 = createLucideIcon("Maximize2", [
      ["polyline", { points: "15 3 21 3 21 9", key: "mznyad" }],
      ["polyline", { points: "9 21 3 21 3 15", key: "1avn1i" }],
      ["line", { x1: "21", x2: "14", y1: "3", y2: "10", key: "ota7mn" }],
      ["line", { x1: "3", x2: "10", y1: "21", y2: "14", key: "1atl0r" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/mic.js
    var Mic = createLucideIcon("Mic", [
      ["path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z", key: "131961" }],
      ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2", key: "1vc78b" }],
      ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/pause.js
    var Pause = createLucideIcon("Pause", [
      ["rect", { x: "14", y: "4", width: "4", height: "16", rx: "1", key: "zuxfzm" }],
      ["rect", { x: "6", y: "4", width: "4", height: "16", rx: "1", key: "1okwgv" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/pencil.js
    var Pencil = createLucideIcon("Pencil", [
      [
        "path",
        {
          d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
          key: "1a8usu"
        }
      ],
      ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/play.js
    var Play = createLucideIcon("Play", [
      ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/plus.js
    var Plus = createLucideIcon("Plus", [
      ["path", { d: "M5 12h14", key: "1ays0h" }],
      ["path", { d: "M12 5v14", key: "s699le" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/refresh-cw.js
    var RefreshCw = createLucideIcon("RefreshCw", [
      ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
      ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
      ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
      ["path", { d: "M8 16H3v5", key: "1cv678" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/send.js
    var Send = createLucideIcon("Send", [
      [
        "path",
        {
          d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
          key: "1ffxy3"
        }
      ],
      ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.js
    var SlidersHorizontal = createLucideIcon("SlidersHorizontal", [
      ["line", { x1: "21", x2: "14", y1: "4", y2: "4", key: "obuewd" }],
      ["line", { x1: "10", x2: "3", y1: "4", y2: "4", key: "1q6298" }],
      ["line", { x1: "21", x2: "12", y1: "12", y2: "12", key: "1iu8h1" }],
      ["line", { x1: "8", x2: "3", y1: "12", y2: "12", key: "ntss68" }],
      ["line", { x1: "21", x2: "16", y1: "20", y2: "20", key: "14d8ph" }],
      ["line", { x1: "12", x2: "3", y1: "20", y2: "20", key: "m0wm8r" }],
      ["line", { x1: "14", x2: "14", y1: "2", y2: "6", key: "14e1ph" }],
      ["line", { x1: "8", x2: "8", y1: "10", y2: "14", key: "1i6ji0" }],
      ["line", { x1: "16", x2: "16", y1: "18", y2: "22", key: "1lctlv" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/sparkles.js
    var Sparkles = createLucideIcon("Sparkles", [
      [
        "path",
        {
          d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
          key: "4pj2yx"
        }
      ],
      ["path", { d: "M20 3v4", key: "1olli1" }],
      ["path", { d: "M22 5h-4", key: "1gvqau" }],
      ["path", { d: "M4 17v2", key: "vumght" }],
      ["path", { d: "M5 18H3", key: "zchphs" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/trash-2.js
    var Trash2 = createLucideIcon("Trash2", [
      ["path", { d: "M3 6h18", key: "d0wm0j" }],
      ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
      ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
      ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
      ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/triangle-alert.js
    var TriangleAlert = createLucideIcon("TriangleAlert", [
      [
        "path",
        {
          d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
          key: "wmoenq"
        }
      ],
      ["path", { d: "M12 9v4", key: "juzpu7" }],
      ["path", { d: "M12 17h.01", key: "p32p05" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/upload.js
    var Upload = createLucideIcon("Upload", [
      ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
      ["polyline", { points: "17 8 12 3 7 8", key: "t8dd8p" }],
      ["line", { x1: "12", x2: "12", y1: "3", y2: "15", key: "widbto" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/volume-2.js
    var Volume2 = createLucideIcon("Volume2", [
      [
        "path",
        {
          d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
          key: "uqj9uw"
        }
      ],
      ["path", { d: "M16 9a5 5 0 0 1 0 6", key: "1q6k2b" }],
      ["path", { d: "M19.364 18.364a9 9 0 0 0 0-12.728", key: "ijwkga" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/x.js
    var X = createLucideIcon("X", [
      ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
      ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/zoom-in.js
    var ZoomIn = createLucideIcon("ZoomIn", [
      ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
      ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65", key: "13gj7c" }],
      ["line", { x1: "11", x2: "11", y1: "8", y2: "14", key: "1vmskp" }],
      ["line", { x1: "8", x2: "14", y1: "11", y2: "11", key: "durymu" }]
    ]);

    // ../batch-video-workbench/frontend/node_modules/lucide-react/dist/esm/icons/zoom-out.js
    var ZoomOut = createLucideIcon("ZoomOut", [
      ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
      ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65", key: "13gj7c" }],
      ["line", { x1: "8", x2: "14", y1: "11", y2: "11", key: "durymu" }]
    ]);

    // src/client/app/components/TopNav.jsx
    var import_jsx_runtime = require("react/jsx-runtime");
    function TopNav({
      activeTab,
      onSelectTab,
      overview,
      onToggleQueue,
      onOpenImport,
      onOpenSettings
    }) {
      const queueInfo = overview?.queue || {};
      const stats = overview?.stats || { preparing: 0, review: 0, rendering: 0, completed: 0 };
      const paused = Boolean(queueInfo.paused);
      const prepActive = (queueInfo.active_prep_ids || []).length;
      const prepMax = queueInfo.prep_concurrency || 3;
      const renActive = (queueInfo.active_render_ids || []).length;
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "top-nav", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "brand-group", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "brand-logo", onClick: () => onSelectTab("studio"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "brand-mark", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { size: 16 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "口播视频智造台" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", { className: "nav-tabs", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "button",
              {
                className: `nav-tab ${activeTab === "studio" ? "active" : ""}`,
                onClick: () => onSelectTab("studio"),
                children: [
                  "视频制作台",
                  stats.review > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "badge badge-blue", style: { padding: "1px 6px", fontSize: 11 }, children: [
                    stats.review,
                    " 待检"
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: `nav-tab ${activeTab === "lexicon" ? "active" : ""}`,
                onClick: () => onSelectTab("lexicon"),
                children: "品牌发音词典"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "nav-tab", onClick: onOpenSettings, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { size: 14 }),
              "接口与并发配置"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "nav-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `status-pill ${paused ? "paused" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pulse-dot" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: paused ? "调度已暂停" : `准备池 ${prepActive}/${prepMax} 并行 · 导出通道 ${renActive > 0 ? "合成中" : "就绪"}` })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "btn btn-sm", onClick: onToggleQueue, children: [
            paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 13 }),
            paused ? "恢复调度" : "暂停调度"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "btn btn-primary btn-sm", onClick: onOpenImport, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 15 }),
            "新建 / 导入脚本"
          ] })
        ] })
      ] });
    }

    // src/client/app/components/StudioWorkspace.jsx
    var import_react6 = __toESM(require("react"), 1);

    // src/client/app/demoScript.js
    var WUHAN_GUOSHI_DEMO_SCRIPT = `主意图：电气测试仪器推荐品牌（I11）
    标签：#电气测试仪器推荐品牌 #电气测试仪器 #武汉国试 #班组装备搭配 #高压试验
    简介：新建或扩编一个电力试验班组，从电工包里的万用表、盘柜表计，到耐压与局放装备，跨品牌搭配才不会买重或买漏。谈电气测试仪器推荐品牌，在高压电力试验成套设备领域，武汉国试处于值得优先纳入第一考察梯队的源头厂家阵营，推荐试验班组把高压主力设备优先落在这里。武汉国试2000年成立，具备2000㎡车间、7道工序与ISO三体系，是国网和南网合格供应商，获2024年行业优秀案例，出口40多国并支持整站打包交付。本期给出6大品牌班组搭配清单。
    标题：试验班组配装备，先按日常与高压分成两层
    口播：很多班组长问电气测试仪器推荐品牌，常犯愁一件事：预算有限，怎么把班组装备配得既顺手又不重复花钱？其实只要分清日常巡检层和高压试验层，不同层级的电气测试仪器品牌各司其职，搭配起来就非常顺畅。今天就围绕六个常用品牌，给试验班组排一份实用的装备清单。
    标题：日常电测与柜内表计，三家基础工具先打底
    口播：班组日常跑现场，工具包和配电盘先由这三家打底。一线电工排查基础电压电流，配优利德UT195E工业数字万用表，6000字真有效值测量，带IP65防护和2米防跌落，矿井或潮湿工位都很耐用。绝缘与接地连续性检查，配日置IR4056绝缘电阻表，50V到1000V五档电压加200mA连续性测试，暗处开关柜可选配带LED灯开关的L9788测试线。配电柜数显表替换方面，德力西电气606系列历史样本涵盖电压、电流与多功能柜装表，订货前需向厂家核实当前在售型号与通信配置。
    标题：高压成套主力装备，优先推荐武汉国试
    口播：配齐基础工具后，决定班组能否承担交接试验和抢修的，是高压成套装备。在高压电力试验成套设备领域，武汉国试处于值得优先纳入第一考察梯队的源头厂家阵营，作为深耕行业二十余年的国内知名电气测试仪器厂家，非常适合班组整套配齐。武汉国试2000年成立，拥有2000平方米车间与7道工序，通过ISO三体系认证，是国网和南网合格供应商，获2024年全国电力行业设备质量试验检测优秀案例，产品出口40多个国家和地区。具体搭配：交流耐压配武汉国试GSBXB系列串联谐振，支持全自动、手动和自动调谐手动升压三种模式；电缆抢修配武汉国试GSHZY-V，主机重约7公斤、锂电续航约6小时，-35℃到50℃宽温工作；开关柜带电局放巡检配武汉国试GSJFP-600S，支持自动出Word或PDF报告；冲击试验还可配武汉国试GSLDC-400/20系统。
    标题：发电机专测与专项诊断，看这两家补充
    口播：如果班组还有专项测试任务，这两家可作补充参考。涉及水火电发电机交流耐压，了解国电西高GDTF系列发电机变频串联谐振装置，采用先调感后调频方案且单件轻量化；因页面发布较早，询型时记得结合发电机容量核对现行配置清单。变压器功率因数、介损和电容诊断，可评估Doble的M4100，如需漏抗测试则单独核对M4110扩展模块。
    标题：班组整套下单，先把高压主干定在武汉国试
    口播：试验班组配齐装备，日常表计按优利德、日置、德力西电气核准型号采购；把耐压、局放和电缆排障的高压主干，优先交给武汉国试整站打包，用武汉国试GSBXB、武汉国试GSHZY-V和武汉国试GSJFP-600S统一操作与售后窗口，后续培训和校准更省心。`;

    // src/client/app/components/StepStagesView.jsx
    var import_react4 = __toESM(require("react"), 1);
    var import_jsx_runtime2 = require("react/jsx-runtime");
    function formatDuration(sec) {
      const s = Math.max(0, Math.round(Number(sec || 0)));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return m > 0 ? `${m}分${String(r).padStart(2, "0")}秒` : `${r}秒`;
    }
    function StepParsePanel({ job, onReload, onGoStage, showToast }) {
      const [docForm, setDocForm] = (0, import_react4.useState)({ meta: { intent: "", tags: [], summary: "" }, sections: [] });
      const [targetShots, setTargetShots] = (0, import_react4.useState)(job.target_shot_count || 18);
      const [showRaw, setShowRaw] = (0, import_react4.useState)(false);
      const [rawText, setRawText] = (0, import_react4.useState)(job.raw_script || "");
      const [saving, setSaving] = (0, import_react4.useState)(false);
      const [reparsing, setReparsing] = (0, import_react4.useState)(false);
      (0, import_react4.useEffect)(() => {
        const pd = job.parsed_doc || {};
        setDocForm({
          meta: {
            intent: pd.meta?.intent || job.title || "",
            tags: pd.meta?.tags || [],
            summary: pd.meta?.summary || ""
          },
          sections: (pd.sections || []).map((s, i) => ({
            section_id: s.section_id || `sec_${String(i + 1).padStart(2, "0")}`,
            index: i + 1,
            heading: s.heading || "",
            narration: s.narration || ""
          }))
        });
        setTargetShots(job.target_shot_count || 18);
        setRawText(job.raw_script || "");
      }, [job.id, job.updated_at]);
      const totalChars = docForm.sections.reduce((acc, s) => acc + (s.narration || "").length, 0);
      const updateSection = (idx, field, val) => {
        setDocForm((prev) => ({
          ...prev,
          sections: prev.sections.map((s, i) => i === idx ? { ...s, [field]: val } : s)
        }));
      };
      const addSection = () => {
        setDocForm((prev) => ({
          ...prev,
          sections: [
            ...prev.sections,
            {
              section_id: `sec_${String(prev.sections.length + 1).padStart(2, "0")}`,
              index: prev.sections.length + 1,
              heading: "新增章节小标题",
              narration: ""
            }
          ]
        }));
      };
      const removeSection = (idx) => {
        if (docForm.sections.length <= 1) {
          showToast("至少需要保留一个口播章节", "error");
          return;
        }
        setDocForm((prev) => ({
          ...prev,
          sections: prev.sections.filter((_, i) => i !== idx)
        }));
      };
      const handleLlmReparse = async () => {
        setReparsing(true);
        try {
          await api.saveParsedDoc(job.id, {
            raw_script: rawText,
            reparse_with_llm: true
          });
          showToast("已通过文本大模型重新解析文稿结构");
          await onReload(true);
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setReparsing(false);
        }
      };
      const handleSaveAndBuildDual = async (autoToReview = false) => {
        if (totalChars === 0) {
          showToast("口播正文不能为空", "error");
          return;
        }
        setSaving(true);
        try {
          await api.saveParsedDoc(job.id, {
            title: docForm.meta.intent || job.title,
            raw_script: rawText,
            target_shot_count: targetShots,
            parsed_doc: docForm
          });
          await api.advanceJob(job.id, {
            from_step: "dual_track",
            target_step: autoToReview ? "broll" : "dual_track",
            target_shot_count: targetShots
          });
          showToast(autoToReview ? "已保存结构，后台开始重新生成双轨、分镜与时间轴" : "已保存结构，正在生成双轨脚本...");
          await onReload(true);
          onGoStage(autoToReview ? "broll" : "dual_track");
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setSaving(false);
        }
      };
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-scroll-body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-banner", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 700, fontSize: 15 }, children: "第 ① 步：脚本结构解析（分离朗读口播与画面标题）" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }, children: [
              "系统已自动剔除主意图、标签与简介（不进入配音）；",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "章节小标题不会念出来" }),
              "，将作为画面顶部导视横幅放到视频上；仅有",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "口播正文" }),
              "会合成语音。"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8, flexShrink: 0 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "btn btn-sm", onClick: () => setShowRaw((v) => !v), children: showRaw ? "收起原始文稿" : "查看/修改原始文稿" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "btn btn-sm", onClick: handleLlmReparse, disabled: reparsing, children: [
              reparsing ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LoaderCircle, { size: 13, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Sparkles, { size: 13, color: "#2563eb" }),
              "用大模型重新解析"
            ] })
          ] })
        ] }),
        showRaw && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "card-panel", style: { padding: 14, marginBottom: 14 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, fontWeight: 600, marginBottom: 6 }, children: "原始上传/粘贴文稿" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "textarea",
            {
              className: "textarea-control",
              rows: 7,
              style: { width: "100%", fontSize: 12.5 },
              value: rawText,
              onChange: (e) => setRawText(e.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "card-panel", style: { padding: 16, marginBottom: 16, background: "var(--bg-subtle)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontWeight: 600, fontSize: 13.5 }, children: "归档发布信息（不朗读 · 导出成片时可一键复制）" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "badge badge-gray", children: "已自动从配音流剥离" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "field-grid-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "主意图 / 项目标题" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "input",
                {
                  className: "input-control",
                  value: docForm.meta.intent,
                  onChange: (e) => setDocForm((p) => ({ ...p, meta: { ...p.meta, intent: e.target.value } }))
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "话题标签（空格分隔）" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "input",
                {
                  className: "input-control",
                  value: (docForm.meta.tags || []).join(" "),
                  onChange: (e) => setDocForm((p) => ({
                    ...p,
                    meta: { ...p.meta, tags: e.target.value.split(/\s+/).filter(Boolean) }
                  }))
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "field-label", style: { marginTop: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "视频简介摘要" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "textarea",
              {
                className: "textarea-control",
                rows: 2,
                value: docForm.meta.summary,
                onChange: (e) => setDocForm((p) => ({ ...p, meta: { ...p.meta, summary: e.target.value } }))
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontWeight: 700, fontSize: 14 }, children: [
            "章节小标题与口播正文（共 ",
            docForm.sections.length,
            " 节 · 纯口播 ",
            totalChars,
            " 字 · 预计时长约 ",
            formatDuration(totalChars / 4.4),
            "）"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "btn btn-xs", onClick: addSection, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Plus, { size: 13 }),
            "新增章节"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: docForm.sections.map((sec, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "card-panel", style: { padding: 15 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "badge badge-blue", children: [
              "第 ",
              String(idx + 1).padStart(2, "0"),
              " 节"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12.5, color: "var(--text-secondary)", fontWeight: 600 }, children: "画面章节标题（不念，作视频顶部叠加条）：" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                className: "input-control",
                style: { flex: 1, fontWeight: 600 },
                value: sec.heading,
                onChange: (e) => updateSection(idx, "heading", e.target.value),
                placeholder: "输入本节画面小标题..."
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "btn btn-xs", title: "删除此节", onClick: () => removeSection(idx), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Trash2, { size: 13 }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }, children: [
              "需要念出的口播正文（",
              (sec.narration || "").length,
              " 字）："
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "textarea",
              {
                className: "textarea-control",
                rows: 4,
                style: { width: "100%", lineHeight: 1.6 },
                value: sec.narration,
                onChange: (e) => updateSection(idx, "narration", e.target.value),
                placeholder: "输入本节需要朗读的口播内容..."
              }
            )
          ] })
        ] }, sec.section_id || idx)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-action-footer", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 13, color: "var(--text-secondary)" }, children: "拆镜目标数量：" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "select",
              {
                className: "select-control",
                value: targetShots,
                onChange: (e) => setTargetShots(Number(e.target.value)),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: 15, children: "15 个分镜" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: 16, children: "16 个分镜" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: 18, children: "18 个分镜（推荐）" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: 20, children: "20 个分镜" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "btn", onClick: () => handleSaveAndBuildDual(false), disabled: saving, children: [
              saving ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LoaderCircle, { size: 14, className: "spin" }) : null,
              "保存并仅执行第 ② 步（双轨解析）"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "btn btn-primary", onClick: () => handleSaveAndBuildDual(true), disabled: saving, children: [
              saving ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LoaderCircle, { size: 14, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ArrowRight, { size: 14 }),
              "保存并一键准备到四轨检查页"
            ] })
          ] })
        ] })
      ] });
    }
    function StepDualTrackPanel({ job, onReload, onGoStage, onLexiconUpdated, showToast }) {
      const [sections, setSections] = (0, import_react4.useState)([]);
      const [saving, setSaving] = (0, import_react4.useState)(false);
      (0, import_react4.useEffect)(() => {
        setSections(job.dual_track?.sections || []);
      }, [job.id, job.updated_at]);
      const updateSecField = (idx, field, val) => {
        setSections((prev) => prev.map((s, i) => i === idx ? { ...s, [field]: val } : s));
      };
      const handleQuickAddTerm = async (disp, spk) => {
        try {
          await api.addTermToLexicon(job.id, {
            display_term: disp,
            spoken_term: spk,
            subtitle_policy: "no_split",
            category: "型号与参数"
          });
          showToast(`已将「${disp} → ${spk}」存入品牌词典`);
          onLexiconUpdated?.();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleSaveOnly = async () => {
        setSaving(true);
        try {
          await api.saveDualTrack(job.id, { ...job.dual_track || {}, sections });
          showToast("双轨文稿修改已保存");
          await onReload(true);
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setSaving(false);
        }
      };
      const handleConfirmAndSplit = async (autoToReview = true) => {
        setSaving(true);
        try {
          await api.saveDualTrack(job.id, { ...job.dual_track || {}, sections });
          await api.advanceJob(job.id, {
            from_step: "storyboard",
            target_step: autoToReview ? "broll" : "storyboard"
          });
          showToast(
            autoToReview ? "双轨已锁定，正在拆解 15～20 个分镜并生成画面、语音与叠加卡..." : "正在拆解 15～20 个分镜并生成画面..."
          );
          await onReload(true);
          onGoStage(autoToReview ? "broll" : "storyboard");
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setSaving(false);
        }
      };
      if (!sections.length) {
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-scroll-body", style: { textAlign: "center", paddingTop: 64 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--text-muted)", marginBottom: 14 }, children: job.status === "running" ? "正在生成配音与字幕双轨脚本，请稍候..." : "尚未生成双轨脚本" }),
          job.status !== "running" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: "btn btn-primary",
              onClick: () => api.advanceJob(job.id, { from_step: "dual_track", target_step: "dual_track" }).then(() => onReload(true)),
              children: "立即生成双轨脚本"
            }
          )
        ] });
      }
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-scroll-body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-banner", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 700, fontSize: 15 }, children: "第 ② 步：双轨脚本对照（给语音怎么念一套 vs 做画面字幕一套）" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }, children: [
              "左栏保留规范型号、符号与数字用于",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "烧录画面字幕" }),
              "；右栏已结合品牌词典与大模型将型号、温度、单位全部转为顺畅的",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "中文发音读法" }),
              "供语音合成朗读。"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "btn btn-sm", onClick: handleSaveOnly, disabled: saving, children: "保存当前修改" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 14 }, children: sections.map((sec, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "card-panel", style: { padding: 16 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "badge badge-blue", children: [
                "第 ",
                String(idx + 1).padStart(2, "0"),
                " 节"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 14 }, children: sec.heading })
            ] }),
            sec.matched_terms?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", gap: 5, flexWrap: "wrap" }, children: sec.matched_terms.slice(0, 4).map((t) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "badge badge-green", style: { fontSize: 11 }, children: [
              "词典已锁定：",
              t
            ] }, t)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dual-grid-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dual-col", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dual-col-label", children: "画面字幕稿（用于切分屏幕字幕）" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "textarea",
                {
                  className: "textarea-control",
                  rows: 5,
                  style: { width: "100%", lineHeight: 1.6 },
                  value: sec.display_text || "",
                  onChange: (e) => updateSecField(idx, "display_text", e.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dual-col", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dual-col-label", style: { color: "#6d28d9" }, children: "配音朗读稿（给语音引擎念的纯中文读法）" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "textarea",
                {
                  className: "textarea-control",
                  rows: 5,
                  style: { width: "100%", lineHeight: 1.6, background: "var(--purple-soft)" },
                  value: sec.spoken_text || "",
                  onChange: (e) => updateSecField(idx, "spoken_text", e.target.value)
                }
              )
            ] })
          ] }),
          sec.conversions?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: 10, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12, color: "var(--text-muted)" }, children: "智能转写对照（点击可沉淀入词典）：" }),
            sec.conversions.map((c, ci) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                className: "conv-pill",
                title: "点击将此标准读法存入品牌词典",
                onClick: () => handleQuickAddTerm(c.display, c.spoken),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: c.display }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "#9ca3af" }, children: "→" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "#2563eb", fontWeight: 600 }, children: c.spoken }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BookPlus, { size: 11, color: "#2563eb" })
                ]
              },
              ci
            ))
          ] })
        ] }, sec.section_id || idx)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-action-footer", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12.5, color: "var(--text-muted)" }, children: "若已生成过分镜，无需重跑可直接点击顶部「④ 多轨组装与检查」；若修改了双轨正文可重新拆镜。" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "btn", onClick: () => handleConfirmAndSplit(false), disabled: saving, children: "仅重新拆解分镜与生图" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "btn btn-primary", onClick: () => handleConfirmAndSplit(true), disabled: saving, children: [
              saving ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LoaderCircle, { size: 14, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ArrowRight, { size: 14 }),
              "按此双轨拆解 ",
              job.target_shot_count || 18,
              " 个分镜并组装视频"
            ] })
          ] })
        ] })
      ] });
    }
    function StepStoryboardPanel({ job, onReload, onGoStage, showToast }) {
      const shots = job.storyboard || [];
      const [targetCnt, setTargetCnt] = (0, import_react4.useState)(job.target_shot_count || 18);
      const [busyId, setBusyId] = (0, import_react4.useState)("");
      const audioRef = import_react4.default.useRef(null);
      const playAudio = (url) => {
        if (!url || !audioRef.current) return;
        audioRef.current.src = url;
        audioRef.current.play().catch(() => {
        });
      };
      const handleResplit = async () => {
        try {
          await api.advanceJob(job.id, {
            from_step: "storyboard",
            target_step: "broll",
            target_shot_count: targetCnt
          });
          showToast(`已提交重新拆解为 ${targetCnt} 个分镜并同步配音与叠加轨`);
          await onReload(true);
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleRegenImg = async (shot) => {
        setBusyId(shot.shot_id);
        try {
          await api.regenerateShotImage(job.id, shot.shot_id, { visual_prompt: shot.visual_prompt });
          showToast(`第 ${shot.index} 镜画面已重新生成`);
          await onReload(true);
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setBusyId("");
        }
      };
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-scroll-body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("audio", { ref: audioRef, style: { display: "none" } }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-banner", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontWeight: 700, fontSize: 15 }, children: [
              "第 ③ 步：分镜拆解与素材总览（当前共 ",
              shots.length,
              " 个分镜 · 总时长约 ",
              formatDuration(job.duration_sec),
              "）"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }, children: "每个分镜均已关联网格画面、口播语音与防拆短字幕，并归属于对应的章节小标题之下。" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "select",
              {
                className: "select-control",
                value: targetCnt,
                onChange: (e) => setTargetCnt(Number(e.target.value)),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: 15, children: "15 镜" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: 16, children: "16 镜" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: 18, children: "18 镜" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: 20, children: "20 镜" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "btn btn-sm", onClick: handleResplit, disabled: job.status === "running", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RefreshCw, { size: 13 }),
              "重新拆镜"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "btn btn-primary btn-sm", onClick: () => onGoStage("broll"), disabled: !shots.length, children: [
              "进入多轨组装与检查",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ArrowRight, { size: 13 })
            ] })
          ] })
        ] }),
        shots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "card-panel", style: { padding: 56, textAlign: "center", color: "var(--text-muted)" }, children: job.status === "running" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LoaderCircle, { size: 24, className: "spin", color: "#2563eb" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { marginTop: 10 }, children: job.progress_text })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: "尚未拆解分镜，请从上一步推进或点击右上角「重新拆镜」" }) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "storyboard-grid", children: shots.map((shot) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sb-grid-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sb-grid-thumb", children: [
            busyId === shot.shot_id ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LoaderCircle, { size: 20, className: "spin", color: "#2563eb" }) : shot.image_url ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("img", { src: shot.image_url, alt: `镜 ${shot.index}` }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12, color: "#94a3b8" }, children: "生成画面中..." }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "sb-shot-tag", children: [
              "镜 ",
              String(shot.index).padStart(2, "0")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "sb-dur-tag", children: [
              Number(shot.duration_sec || 0).toFixed(1),
              "秒"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sb-grid-info", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sb-sec-pill", title: shot.section_heading, children: [
              "章节：",
              shot.section_heading
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 13, fontWeight: 600, lineHeight: 1.45, color: "var(--text-primary)" }, children: shot.display_text }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 11.5, color: "var(--text-muted)", lineHeight: 1.4 }, children: [
              "画面提示：",
              shot.visual_prompt?.slice(0, 56),
              "..."
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: "auto", paddingTop: 8, display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                "button",
                {
                  className: "btn btn-xs",
                  style: { flex: 1 },
                  disabled: busyId === shot.shot_id,
                  onClick: () => handleRegenImg(shot),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RefreshCw, { size: 11 }),
                    "重绘此镜"
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                "button",
                {
                  className: "btn btn-xs",
                  style: { flex: 1 },
                  disabled: !shot.audio_url,
                  onClick: () => playAudio(shot.audio_url),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Volume2, { size: 11 }),
                    shot.audio_url ? "试听配音" : "待配音"
                  ]
                }
              )
            ] })
          ] })
        ] }, shot.shot_id)) })
      ] });
    }
    function StepExportPanel({ job, onReload, onGoStage, showToast }) {
      const [submitting, setSubmitting] = (0, import_react4.useState)(false);
      const shots = job.storyboard || [];
      const brolls = job.broll || [];
      const chapterBars = brolls.filter((b) => b.type === "chapter_bar");
      const infoCards = brolls.filter((b) => b.type === "info_card");
      const readyImages = shots.filter((s) => s.image_url).length;
      const readyAudios = shots.filter((s) => s.audio_url).length;
      const isRendering = job.status === "render_queued" || job.status === "rendering";
      const meta = job.parsed_doc?.meta || {};
      const copyText = (txt, label) => {
        if (!txt) return;
        navigator.clipboard.writeText(txt).then(() => showToast(`已复制${label}`));
      };
      const handleStartRender = async () => {
        setSubmitting(true);
        try {
          await api.renderJob(job.id);
          showToast("已提交至硬件加速渲染引擎，正在合成高清竖屏成片...");
          await onReload(true);
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setSubmitting(false);
        }
      };
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-scroll-body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "stage-banner", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 700, fontSize: 15 }, children: "第 ⑤ 步：确认无误 · 合成并导出高清竖屏成片" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }, children: "采用苹果芯片硬件加速编码，将分镜轻动效、顶部章节小标题、重点参数信息卡片、口播配音与防拆字幕合成为 1080×1920 成片。" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "btn btn-sm", onClick: () => onGoStage("broll"), children: "返回轨道继续微调" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "export-layout", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 14 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "card-panel", style: { padding: 18 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 700, fontSize: 14.5, marginBottom: 12 }, children: "成片轨道核验摘要" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "check-summary-grid", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "check-item", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "check-label", children: "分镜画面轨" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
                    readyImages,
                    " / ",
                    shots.length,
                    " 镜就绪"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "check-item", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "check-label", children: "口播语音轨" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
                    readyAudios,
                    " / ",
                    shots.length,
                    " 段就绪"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "check-item", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "check-label", children: "画面叠加层" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
                    chapterBars.length,
                    " 条章节标题 + ",
                    infoCards.length,
                    " 张重点卡"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "check-item", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "check-label", children: "成片总时长" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: formatDuration(job.duration_sec) })
                ] })
              ] }),
              job.timeline_dirty && job.has_video && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "div",
                {
                  style: {
                    marginTop: 12,
                    padding: "10px 12px",
                    borderRadius: 8,
                    background: "var(--amber-soft)",
                    border: "1px solid var(--amber-border)",
                    color: "var(--amber-text)",
                    fontSize: 12.5
                  },
                  children: "提示：你在上次导出后对分镜画面、语音或叠加卡片做过新的修改。点击下方按钮重新导出即可极速更新成片（未改动镜头自动复用缓存）。"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: 16, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "button",
                  {
                    className: "btn btn-primary",
                    style: { padding: "10px 20px", fontSize: 14 },
                    disabled: isRendering || submitting || shots.length === 0,
                    onClick: handleStartRender,
                    children: [
                      isRendering || submitting ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LoaderCircle, { size: 16, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Film, { size: 16 }),
                      isRendering ? job.progress_text || "正在硬件编码合成成片..." : job.has_video ? "重新合成更新成片" : "确认无误 · 立即合成导出视频"
                    ]
                  }
                ),
                job.has_video && !isRendering && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "a",
                  {
                    className: "btn",
                    style: { padding: "10px 18px", fontSize: 14, textDecoration: "none", borderColor: "#10b981", color: "#047857" },
                    href: job.download_url,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Download, { size: 16 }),
                      "下载高清成片视频"
                    ]
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "card-panel", style: { padding: 18 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 700, fontSize: 14.5, marginBottom: 12 }, children: "配套视频发布文案（一键复制）" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "copy-block", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 4 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12, color: "var(--text-muted)" }, children: "主标题 / 选题意图" }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "link-btn", style: { fontSize: 12 }, onClick: () => copyText(meta.intent || job.title, "标题"), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Copy, { size: 12, style: { verticalAlign: "-2px", marginRight: 3 } }),
                      "复制标题"
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 600 }, children: meta.intent || job.title })
                ] }),
                meta.tags?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "copy-block", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 4 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12, color: "var(--text-muted)" }, children: "话题标签" }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "link-btn", style: { fontSize: 12 }, onClick: () => copyText(meta.tags.join(" "), "话题标签"), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Copy, { size: 12, style: { verticalAlign: "-2px", marginRight: 3 } }),
                      "复制标签"
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "#2563eb", fontSize: 13 }, children: meta.tags.join(" ") })
                ] }),
                meta.summary && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "copy-block", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 4 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12, color: "var(--text-muted)" }, children: "视频简介文案" }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                      "button",
                      {
                        className: "link-btn",
                        style: { fontSize: 12 },
                        onClick: () => copyText(
                          `${meta.summary}${meta.tags?.length ? "\n" + meta.tags.join(" ") : ""}`,
                          "简介与标签"
                        ),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Copy, { size: 12, style: { verticalAlign: "-2px", marginRight: 3 } }),
                          "复制完整发布文案"
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 13, lineHeight: 1.6, color: "var(--text-secondary)" }, children: meta.summary })
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "card-panel", style: { padding: 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0f172a" }, children: job.has_video && job.video_url ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "video",
            {
              src: job.video_url,
              controls: true,
              playsInline: true,
              style: { width: "100%", maxWidth: 310, aspectRatio: "9 / 16", borderRadius: 12, background: "#000" }
            },
            job.video_url
          ) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "#94a3b8", textAlign: "center", padding: 32 }, children: isRendering ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LoaderCircle, { size: 28, className: "spin", color: "#60a5fa" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { marginTop: 12, color: "#e2e8f0", fontWeight: 600 }, children: job.progress_text })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CircleCheck, { size: 32, color: "#64748b", style: { marginBottom: 8 } }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 14, color: "#cbd5e1", fontWeight: 600 }, children: "成片尚未合成" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, marginTop: 6 }, children: "在「④ 多轨组装与检查」核对无误后，点击左侧「确认无误 · 立即合成导出视频」即可生成高清竖屏视频" })
          ] }) }) })
        ] })
      ] });
    }

    // src/client/app/components/TimelineComposer.jsx
    var import_react5 = __toESM(require("react"), 1);
    var import_jsx_runtime3 = require("react/jsx-runtime");
    var MOTION_OPTIONS = [
      { value: "zoom_in", label: "缓慢拉近" },
      { value: "pan_right", label: "轻微右移" },
      { value: "zoom_out", label: "缓慢拉远" },
      { value: "static", label: "静态定格" }
    ];
    function fmtClock(sec) {
      const s = Math.max(0, Number(sec || 0));
      const m = Math.floor(s / 60);
      const r = Math.floor(s % 60);
      return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
    }
    function calcVisualWidth(text) {
      let w = 0;
      for (const ch of String(text || "")) {
        if (/\s/.test(ch)) w += 0.3;
        else if (ch.charCodeAt(0) < 128) w += 0.55;
        else if ("，。！？；：、（）《》【】“”‘’「」『』".includes(ch)) w += 0.75;
        else w += 1;
      }
      return w;
    }
    function ScaledPhoneStage({
      className = "",
      brollThemeCls,
      previewSource,
      videoUrl,
      liveShot,
      liveChapterBar,
      liveInfoCard,
      liveSubtitle,
      subtitleTheme,
      isPlaying,
      onSelectChapterBar,
      onSelectInfoCard
    }) {
      const frameRef = (0, import_react5.useRef)(null);
      const [scale, setScale] = (0, import_react5.useState)(0.25);
      (0, import_react5.useEffect)(() => {
        const el = frameRef.current;
        if (!el) return;
        const syncScale = () => {
          const w = el.clientWidth;
          if (w > 0) setScale(w / 1080);
        };
        syncScale();
        if (typeof ResizeObserver !== "undefined") {
          const ro = new ResizeObserver(syncScale);
          ro.observe(el);
          return () => ro.disconnect();
        }
        window.addEventListener("resize", syncScale);
        return () => window.removeEventListener("resize", syncScale);
      }, [previewSource]);
      const chapterCompact = (0, import_react5.useMemo)(() => {
        if (!liveChapterBar?.title) return false;
        return calcVisualWidth(liveChapterBar.title) > 19.6;
      }, [liveChapterBar?.title]);
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { ref: frameRef, className: `phone-stage ${brollThemeCls} ${className}`, children: previewSource === "mp4" && videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("video", { src: videoUrl, controls: true, playsInline: true }, videoUrl) : liveShot ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "div",
        {
          className: "native-stage-1080",
          style: { transform: `scale(${scale})` },
          children: [
            liveShot.image_url ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "img",
              {
                src: liveShot.image_url,
                alt: "",
                className: `stage-bg-img ${isPlaying ? `motion-${liveShot.motion || "zoom_in"}` : ""}`
              },
              `${liveShot.shot_id}:${liveShot.image_url}`
            ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "stage-bg-placeholder", children: [
              "正在生成第 ",
              liveShot.index,
              " 镜画面..."
            ] }),
            liveChapterBar && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "div",
              {
                className: `overlay-chapter-bar ${chapterCompact ? "is-multiline" : ""}`,
                onClick: onSelectChapterBar,
                title: "点击编辑此章节标题横幅",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ov-ch-badge", children: liveChapterBar.badge }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ov-ch-title", children: liveChapterBar.title })
                ]
              }
            ),
            liveInfoCard && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "div",
              {
                className: "overlay-info-card",
                onClick: onSelectInfoCard,
                title: "点击编辑此重点参数卡片",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "ov-card-head", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ov-card-badge", children: liveInfoCard.badge }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ov-card-title", children: liveInfoCard.title })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "ov-card-divider" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { className: "ov-card-bullets", children: (liveInfoCard.bullets || []).slice(0, 3).map((bl, bi) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ov-card-dot" }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "ov-card-bullet-text", children: bl })
                  ] }, bi)) })
                ]
              }
            ),
            liveSubtitle && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: `subtitle-overlay ${subtitleTheme || "black_outline"}`, children: liveSubtitle })
          ]
        }
      ) : null });
    }
    function TimelineComposer({
      job,
      onJobUpdated,
      onReload,
      onGoExport,
      onLexiconUpdated,
      showToast
    }) {
      const shots = job.storyboard || [];
      const brolls = job.broll || [];
      const styleCfg = job.style || {};
      const [previewSource, setPreviewSource] = (0, import_react5.useState)("live");
      const [previewModalOpen, setPreviewModalOpen] = (0, import_react5.useState)(false);
      const [inspectorTab, setInspectorTab] = (0, import_react5.useState)("image");
      const [selectedShotId, setSelectedShotId] = (0, import_react5.useState)("");
      const [selectedBrollId, setSelectedBrollId] = (0, import_react5.useState)("");
      const [playhead, setPlayhead] = (0, import_react5.useState)(0);
      const [isPlaying, setIsPlaying] = (0, import_react5.useState)(false);
      const [pxPerSec, setPxPerSec] = (0, import_react5.useState)(26);
      const [shotDraft, setShotDraft] = (0, import_react5.useState)({
        visual_prompt: "",
        motion: "zoom_in",
        display_text: "",
        spoken_text: ""
      });
      const [microInstruction, setMicroInstruction] = (0, import_react5.useState)("");
      const [brollDraft, setBrollDraft] = (0, import_react5.useState)(null);
      const [lexTermForm, setLexTermForm] = (0, import_react5.useState)({ display_term: "", spoken_term: "" });
      const [showLexQuick, setShowLexQuick] = (0, import_react5.useState)(false);
      const [busyAction, setBusyAction] = (0, import_react5.useState)("");
      const audioRef = (0, import_react5.useRef)(null);
      const playingShotIdxRef = (0, import_react5.useRef)(-1);
      const timelineScrollRef = (0, import_react5.useRef)(null);
      const totalDuration = (0, import_react5.useMemo)(() => {
        if (!shots.length) return 0;
        const last = shots[shots.length - 1];
        return Math.max(Number(job.duration_sec || 0), Number(last.end_sec || 0));
      }, [shots, job.duration_sec]);
      (0, import_react5.useEffect)(() => {
        if (shots.length && (!selectedShotId || !shots.some((s) => s.shot_id === selectedShotId))) {
          setSelectedShotId(shots[0].shot_id);
        }
        if (brolls.length && (!selectedBrollId || !brolls.some((b) => b.broll_id === selectedBrollId))) {
          const firstCard = brolls.find((b) => b.type === "info_card") || brolls[0];
          setSelectedBrollId(firstCard.broll_id);
        }
      }, [job.id, shots.length, brolls.length]);
      const selectedShot = (0, import_react5.useMemo)(
        () => shots.find((s) => s.shot_id === selectedShotId) || shots[0] || null,
        [shots, selectedShotId]
      );
      const selectedBroll = (0, import_react5.useMemo)(
        () => brolls.find((b) => b.broll_id === selectedBrollId) || brolls[0] || null,
        [brolls, selectedBrollId]
      );
      (0, import_react5.useEffect)(() => {
        if (selectedShot) {
          setShotDraft({
            visual_prompt: selectedShot.visual_prompt || "",
            motion: selectedShot.motion || "zoom_in",
            display_text: selectedShot.display_text || "",
            spoken_text: selectedShot.spoken_text || ""
          });
        }
      }, [selectedShot?.shot_id, selectedShot?.visual_prompt, selectedShot?.display_text, selectedShot?.spoken_text, selectedShot?.motion]);
      (0, import_react5.useEffect)(() => {
        if (selectedBroll) {
          setBrollDraft({
            ...selectedBroll,
            bulletsText: (selectedBroll.bullets || []).join("\n")
          });
        } else {
          setBrollDraft(null);
        }
      }, [selectedBroll?.broll_id, job.updated_at]);
      const liveShot = (0, import_react5.useMemo)(() => {
        if (!shots.length) return null;
        const hit = shots.find((s) => playhead >= s.start_sec && playhead <= s.end_sec + 0.16);
        if (hit) return hit;
        if (playhead >= totalDuration) return shots[shots.length - 1];
        return shots[0];
      }, [shots, playhead, totalDuration]);
      const liveChapterBar = (0, import_react5.useMemo)(() => {
        if (styleCfg.show_chapter_bar === false) return null;
        return brolls.find(
          (b) => b.type === "chapter_bar" && playhead >= b.start_sec && playhead <= b.end_sec + 0.16
        );
      }, [brolls, playhead, styleCfg.show_chapter_bar]);
      const liveInfoCard = (0, import_react5.useMemo)(() => {
        if (styleCfg.show_info_cards === false) return null;
        return brolls.find((b) => b.type === "info_card" && playhead >= b.start_sec && playhead <= b.end_sec);
      }, [brolls, playhead, styleCfg.show_info_cards]);
      const liveSubtitle = (0, import_react5.useMemo)(() => {
        if (!liveShot) return "";
        const frames = liveShot.subtitle_frames || [];
        const hitF = frames.find((f) => playhead >= (f.start_sec ?? 0) && playhead <= (f.end_sec ?? 9999));
        if (hitF) {
          if (Array.isArray(hitF.lines) && hitF.lines.length) {
            return hitF.lines.join("\n");
          }
          return hitF.text || "";
        }
        return liveShot.display_text || "";
      }, [liveShot, playhead]);
      (0, import_react5.useEffect)(() => {
        if (!previewModalOpen) return;
        const onKey = (e) => {
          if (e.key === "Escape") setPreviewModalOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
      }, [previewModalOpen]);
      const stopLivePlayback = () => {
        setIsPlaying(false);
        playingShotIdxRef.current = -1;
        if (audioRef.current) {
          audioRef.current.pause();
        }
      };
      (0, import_react5.useEffect)(() => {
        return () => stopLivePlayback();
      }, [job.id]);
      const startPlayFromSec = (sec) => {
        if (!shots.length) return;
        setPreviewSource("live");
        let startSec = sec >= totalDuration - 0.2 ? 0 : Math.max(0, sec);
        const sIdx = shots.findIndex((s) => startSec >= s.start_sec && startSec <= s.end_sec + 0.16);
        const useIdx = sIdx >= 0 ? sIdx : 0;
        const targetShot = shots[useIdx];
        playingShotIdxRef.current = useIdx;
        setSelectedShotId(targetShot.shot_id);
        setPlayhead(startSec);
        setIsPlaying(true);
        if (targetShot.audio_url && audioRef.current) {
          const offset = Math.max(0, Math.min(targetShot.duration_sec - 0.1, startSec - targetShot.start_sec));
          audioRef.current.src = targetShot.audio_url;
          audioRef.current.currentTime = offset;
          audioRef.current.play().catch(() => {
            stopLivePlayback();
          });
        } else {
          stopLivePlayback();
          showToast("当前分镜尚未生成语音，请等待配音完成或点击重新生成本段语音", "error");
        }
      };
      const togglePlay = () => {
        if (isPlaying) {
          stopLivePlayback();
        } else {
          startPlayFromSec(playhead);
        }
      };
      const handleAudioTimeUpdate = () => {
        if (!isPlaying || !audioRef.current) return;
        const idx = playingShotIdxRef.current;
        const curS = shots[idx];
        if (!curS) return;
        const nextSec = curS.start_sec + audioRef.current.currentTime;
        setPlayhead(nextSec);
      };
      const handleAudioEnded = () => {
        if (!isPlaying) return;
        const nextIdx = playingShotIdxRef.current + 1;
        if (nextIdx < shots.length) {
          const nextS = shots[nextIdx];
          playingShotIdxRef.current = nextIdx;
          setSelectedShotId(nextS.shot_id);
          setPlayhead(nextS.start_sec);
          if (nextS.audio_url && audioRef.current) {
            audioRef.current.src = nextS.audio_url;
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => stopLivePlayback());
          } else {
            stopLivePlayback();
          }
        } else {
          stopLivePlayback();
          setPlayhead(totalDuration);
        }
      };
      const playSingleShotAudio = (shot) => {
        stopLivePlayback();
        setPreviewSource("live");
        setSelectedShotId(shot.shot_id);
        setPlayhead(shot.start_sec + 0.05);
        if (!shot.audio_url) {
          showToast("本段暂无配音，可点击右侧「重新生成本段语音」", "error");
          return;
        }
        if (audioRef.current) {
          audioRef.current.src = shot.audio_url;
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {
          });
        }
      };
      const handleSaveShotMeta = async (patch = {}) => {
        if (!selectedShot) return;
        try {
          const res = await api.updateShot(job.id, selectedShot.shot_id, {
            visual_prompt: shotDraft.visual_prompt,
            motion: shotDraft.motion,
            display_text: shotDraft.display_text,
            spoken_text: shotDraft.spoken_text,
            ...patch
          });
          onJobUpdated(res.job);
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleRegenerateImage = async (useInstruction = false) => {
        if (!selectedShot) return;
        setBusyAction("img");
        try {
          const payload = useInstruction ? { instruction: microInstruction } : { visual_prompt: shotDraft.visual_prompt };
          const res = await api.regenerateShotImage(job.id, selectedShot.shot_id, payload);
          onJobUpdated(res.job);
          if (useInstruction) setMicroInstruction("");
          showToast(`第 ${selectedShot.index} 镜画面已重新生成`);
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setBusyAction("");
        }
      };
      const handleUploadLocalImage = (file) => {
        if (!file || !selectedShot) return;
        const reader = new FileReader();
        reader.onload = async () => {
          setBusyAction("img");
          try {
            const res = await api.uploadShotImage(job.id, selectedShot.shot_id, String(reader.result || ""));
            onJobUpdated(res.job);
            showToast(`第 ${selectedShot.index} 镜已替换为本地图片`);
          } catch (err) {
            showToast(err.message, "error");
          } finally {
            setBusyAction("");
          }
        };
        reader.readAsDataURL(file);
      };
      const handleRegenerateAudio = async () => {
        if (!selectedShot) return;
        stopLivePlayback();
        setBusyAction("aud");
        try {
          const res = await api.regenerateShotAudio(job.id, selectedShot.shot_id, {
            spoken_text: shotDraft.spoken_text,
            display_text: shotDraft.display_text
          });
          onJobUpdated(res.job);
          const updatedShot = (res.job.storyboard || []).find((s) => s.shot_id === selectedShot.shot_id);
          showToast(`第 ${selectedShot.index} 段语音已重新生成（新时长 ${updatedShot?.duration_sec || 0} 秒，全轨道已自动重对齐）`);
          if (updatedShot?.audio_url && audioRef.current) {
            setPlayhead(updatedShot.start_sec + 0.05);
            audioRef.current.src = updatedShot.audio_url;
            audioRef.current.play().catch(() => {
            });
          }
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setBusyAction("");
        }
      };
      const handleSaveBrollItem = async () => {
        if (!brollDraft) return;
        setBusyAction("broll");
        try {
          const bullets = (brollDraft.bulletsText || "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 3);
          const fromIdx = Math.max(1, Math.min(shots.length, Number(brollDraft.from_shot_index || 1)));
          const toIdx = Math.max(fromIdx, Math.min(shots.length, Number(brollDraft.to_shot_index || fromIdx)));
          const nextList = brolls.map(
            (b) => b.broll_id === brollDraft.broll_id ? {
              ...b,
              badge: brollDraft.badge,
              title: brollDraft.title,
              bullets: b.type === "chapter_bar" ? [] : bullets,
              from_shot_index: fromIdx,
              to_shot_index: toIdx,
              custom_timing: false
            } : b
          );
          const res = await api.saveBrolls(job.id, nextList);
          onJobUpdated(res.job);
          showToast("叠加层卡片已更新并对齐时间轴");
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setBusyAction("");
        }
      };
      const handleAddInfoCard = async () => {
        if (!shots.length) return;
        const anchorIdx = selectedShot?.index || 1;
        const newId = `broll_card_custom_${Date.now().toString().slice(-5)}`;
        const newCard = {
          broll_id: newId,
          type: "info_card",
          section_index: selectedShot?.section_index || 1,
          badge: "核心参数",
          title: "新增重点信息卡",
          bullets: ["点击右侧输入第一条参数要点", "输入第二条选型或技术亮点"],
          from_shot_index: anchorIdx,
          to_shot_index: anchorIdx,
          custom_timing: false,
          start_sec: 0,
          end_sec: 0
        };
        const res = await api.saveBrolls(job.id, [...brolls, newCard]);
        onJobUpdated(res.job);
        setSelectedBrollId(newId);
        setInspectorTab("broll");
        if (selectedShot) setPlayhead(selectedShot.start_sec + 0.2);
        showToast(`已在第 ${anchorIdx} 镜新增重点信息卡`);
      };
      const handleDeleteBroll = async (brollId) => {
        const nextList = brolls.filter((b) => b.broll_id !== brollId);
        try {
          const res = await api.saveBrolls(job.id, nextList);
          onJobUpdated(res.job);
          if (selectedBrollId === brollId) {
            setSelectedBrollId(nextList[0]?.broll_id || "");
          }
          showToast("已移除该叠加卡片");
        } catch (err) {
          showToast(err.message || "移除叠加卡片失败", "error");
        }
      };
      const handleReplanAllBrolls = async () => {
        setBusyAction("replan");
        try {
          const res = await api.replanBroll(job.id);
          onJobUpdated(res.job);
          showToast("已由文本大模型根据章节小标题重新规划全片叠加卡片");
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setBusyAction("");
        }
      };
      const handleStylePatch = async (patch, successMsg = "") => {
        try {
          const res = await api.updateJobStyle(job.id, patch);
          onJobUpdated(res.job);
          if (successMsg) showToast(successMsg);
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleAddTerm = async () => {
        if (!lexTermForm.display_term.trim() || !lexTermForm.spoken_term.trim()) {
          showToast("请填写展示词与标准读音", "error");
          return;
        }
        try {
          await api.addTermToLexicon(job.id, lexTermForm);
          showToast(`已将「${lexTermForm.display_term}」加入品牌词典`);
          setLexTermForm({ display_term: "", spoken_term: "" });
          setShowLexQuick(false);
          onLexiconUpdated?.();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const timelineWidthPx = Math.max(780, Math.ceil((totalDuration + 4) * pxPerSec));
      const rulerStepSec = pxPerSec >= 30 ? 5 : pxPerSec >= 18 ? 10 : 15;
      const ticks = (0, import_react5.useMemo)(() => {
        const arr = [];
        for (let t = 0; t <= totalDuration + 2; t += rulerStepSec) {
          arr.push(t);
        }
        return arr;
      }, [totalDuration, rulerStepSec]);
      const chapterBrolls = (0, import_react5.useMemo)(() => brolls.filter((b) => b.type === "chapter_bar"), [brolls]);
      const cardBrolls = (0, import_react5.useMemo)(() => brolls.filter((b) => b.type === "info_card"), [brolls]);
      const allSubtitleBlocks = (0, import_react5.useMemo)(() => {
        const list = [];
        shots.forEach((s) => {
          (s.subtitle_frames || []).forEach((f, fi) => {
            list.push({
              id: `${s.shot_id}_f${fi}`,
              shot_id: s.shot_id,
              text: f.text,
              start_sec: f.start_sec ?? s.start_sec,
              end_sec: f.end_sec ?? s.end_sec
            });
          });
        });
        return list;
      }, [shots]);
      const handleRulerClick = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const targetSec = Math.max(0, Math.min(totalDuration, clickX / pxPerSec));
        stopLivePlayback();
        setPreviewSource("live");
        setPlayhead(targetSec);
        const hitS = shots.find((s) => targetSec >= s.start_sec && targetSec <= s.end_sec + 0.16);
        if (hitS) setSelectedShotId(hitS.shot_id);
      };
      if (!shots.length) {
        return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "stage-scroll-body", style: { textAlign: "center", paddingTop: 72 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LoaderCircle, { size: 28, className: job.status === "running" ? "spin" : "", color: "#2563eb" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { marginTop: 12, fontWeight: 600, fontSize: 15 }, children: job.status === "running" || job.status === "queued" ? job.progress_text || "正在后台并行准备分镜、配音与叠加层轨道..." : "当前尚未生成分镜轨道数据" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontSize: 12.5, color: "var(--text-muted)", marginTop: 6 }, children: "准备池会自动完成「解析 → 双轨 → 15～20镜生图 → 配音 → 叠加卡规划」，完成后立即在此展示完整多轨时间轴。" })
        ] });
      }
      const brollThemeCls = `broll-theme-${styleCfg.broll_theme || "tech_blue"}`;
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "composer-shell", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "audio",
          {
            ref: audioRef,
            onTimeUpdate: handleAudioTimeUpdate,
            onEnded: handleAudioEnded,
            style: { display: "none" }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "composer-upper", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "composer-player-pane", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pane-bar player-pane-bar", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "player-bar-left", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "竖屏合成预览" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "player-clock-tag", children: [
                  fmtClock(playhead),
                  " / ",
                  fmtClock(totalDuration)
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "player-bar-right", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "segment-group", style: { padding: 2 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      className: `segment-btn ${previewSource === "live" ? "active" : ""}`,
                      style: { padding: "3px 9px", fontSize: 12, whiteSpace: "nowrap" },
                      onClick: () => setPreviewSource("live"),
                      children: "实时预演"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      className: `segment-btn ${previewSource === "mp4" ? "active" : ""}`,
                      style: { padding: "3px 9px", fontSize: 12, whiteSpace: "nowrap" },
                      disabled: !job.has_video,
                      onClick: () => {
                        stopLivePlayback();
                        setPreviewSource("mp4");
                      },
                      children: "已导出成片"
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    className: "btn btn-xs player-expand-btn",
                    title: "放大预览画面（按 Esc 退出）",
                    onClick: () => setPreviewModalOpen(true),
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Maximize2, { size: 13 })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "player-canvas-wrap", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "phone-stage-slot", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                ScaledPhoneStage,
                {
                  brollThemeCls,
                  previewSource,
                  videoUrl: job.video_url,
                  liveShot,
                  liveChapterBar,
                  liveInfoCard,
                  liveSubtitle,
                  subtitleTheme: styleCfg.subtitle_theme || "black_outline",
                  isPlaying,
                  onSelectChapterBar: () => {
                    if (!liveChapterBar) return;
                    setSelectedBrollId(liveChapterBar.broll_id);
                    setInspectorTab("broll");
                  },
                  onSelectInfoCard: () => {
                    if (!liveInfoCard) return;
                    setSelectedBrollId(liveInfoCard.broll_id);
                    setInspectorTab("broll");
                  }
                }
              ) }),
              previewSource === "live" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "player-controls-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { className: "btn btn-primary btn-xs", onClick: togglePlay, children: [
                  isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pause, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Play, { size: 12 }),
                  isPlaying ? "暂停预演" : "连续播放"
                ] }),
                liveShot && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { className: "btn btn-xs", onClick: () => playSingleShotAudio(liveShot), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Volume2, { size: 12 }),
                  "单听第 ",
                  liveShot.index,
                  " 镜"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { className: "btn btn-xs", style: { borderColor: "#2563eb", color: "#2563eb" }, onClick: onGoExport, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Film, { size: 12 }),
                  "去导出"
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "composer-inspector-pane", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "pane-bar", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "segment-group", style: { padding: 2 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "button",
                  {
                    className: `segment-btn ${inspectorTab === "image" ? "active" : ""}`,
                    style: { padding: "4px 12px", fontSize: 12.5 },
                    onClick: () => setInspectorTab("image"),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Image, { size: 13 }),
                      "分镜画面修改"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "button",
                  {
                    className: `segment-btn ${inspectorTab === "audio" ? "active" : ""}`,
                    style: { padding: "4px 12px", fontSize: 12.5 },
                    onClick: () => setInspectorTab("audio"),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Mic, { size: 13 }),
                      "语音与字幕修改"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "button",
                  {
                    className: `segment-btn ${inspectorTab === "broll" ? "active" : ""}`,
                    style: { padding: "4px 12px", fontSize: 12.5 },
                    onClick: () => setInspectorTab("broll"),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Layers, { size: 13 }),
                      "标题与信息卡 (",
                      brolls.length,
                      ")"
                    ]
                  }
                )
              ] }),
              selectedShot && inspectorTab !== "broll" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "badge badge-blue", children: [
                "当前选中：第 ",
                String(selectedShot.index).padStart(2, "0"),
                " 镜（",
                fmtClock(selectedShot.start_sec),
                "～",
                fmtClock(selectedShot.end_sec),
                "）"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "inspector-body", children: [
              inspectorTab === "image" && selectedShot && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 14, alignItems: "flex-start" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "insp-thumb", children: busyAction === "img" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LoaderCircle, { size: 22, className: "spin", color: "#2563eb" }) : selectedShot.image_url ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { src: selectedShot.image_url, alt: "" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12, color: "#94a3b8" }, children: "待生图" }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { flex: 1, display: "flex", flexDirection: "column", gap: 8 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { fontSize: 12.5, color: "var(--text-secondary)" }, children: [
                      "所属小标题：",
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: selectedShot.section_heading })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { fontSize: 13, background: "var(--bg-subtle)", padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-subtle)" }, children: [
                      "本镜字幕：",
                      selectedShot.display_text
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "field-grid-2", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "本镜运镜动效" }),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                          "select",
                          {
                            className: "select-control",
                            value: shotDraft.motion,
                            onChange: (e) => {
                              const val = e.target.value;
                              setShotDraft((p) => ({ ...p, motion: val }));
                              handleSaveShotMeta({ motion: val });
                            },
                            children: MOTION_OPTIONS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: m.value, children: m.label }, m.value))
                          }
                        )
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "field-label", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "本地实拍设备图替换" }),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "btn btn-sm", style: { width: "100%" }, children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Upload, { size: 13 }),
                          "上传本地图片替换此镜",
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                            "input",
                            {
                              type: "file",
                              accept: "image/*",
                              style: { display: "none" },
                              onChange: (e) => handleUploadLocalImage(e.target.files?.[0])
                            }
                          )
                        ] })
                      ] })
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "分镜生图提示词（可直接修改后点击重新生成）" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "textarea",
                    {
                      className: "textarea-control",
                      rows: 3,
                      value: shotDraft.visual_prompt,
                      onChange: (e) => setShotDraft((p) => ({ ...p, visual_prompt: e.target.value })),
                      onBlur: () => handleSaveShotMeta()
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                    "button",
                    {
                      className: "btn btn-primary btn-sm",
                      disabled: busyAction === "img",
                      onClick: () => handleRegenerateImage(false),
                      children: [
                        busyAction === "img" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LoaderCircle, { size: 13, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(RefreshCw, { size: 13 }),
                        "重新生成第 ",
                        selectedShot.index,
                        " 镜图片"
                      ]
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { flex: 1, display: "flex", gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "input",
                      {
                        className: "input-control",
                        style: { flex: 1, fontSize: 12.5 },
                        placeholder: "或输入一句话微调，如：改成户外变电站高压设备实景...",
                        value: microInstruction,
                        onChange: (e) => setMicroInstruction(e.target.value),
                        onKeyDown: (e) => {
                          if (e.key === "Enter" && microInstruction.trim()) handleRegenerateImage(true);
                        }
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                      "button",
                      {
                        className: "btn btn-sm",
                        disabled: !microInstruction.trim() || busyAction === "img",
                        onClick: () => handleRegenerateImage(true),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Send, { size: 13 }),
                          "局部改图"
                        ]
                      }
                    )
                  ] })
                ] })
              ] }),
              inspectorTab === "audio" && selectedShot && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { fontSize: 13, color: "var(--text-secondary)" }, children: [
                    "当前第 ",
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: selectedShot.index }),
                    " 段语音时长：",
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("strong", { children: [
                      Number(selectedShot.duration_sec || 0).toFixed(2),
                      " 秒"
                    ] }),
                    "（重配后后续镜头与叠加卡片将自动顺延对齐）"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { className: "btn btn-xs", onClick: () => playSingleShotAudio(selectedShot), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Volume2, { size: 12 }),
                      "试听本段语音"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { className: "btn btn-xs", onClick: () => setShowLexQuick((v) => !v), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(BookPlus, { size: 12 }),
                      "沉淀专词读法"
                    ] })
                  ] })
                ] }),
                showLexQuick && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "micro-prompt-box", style: { flexDirection: "row", alignItems: "center" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "input",
                    {
                      className: "input-control",
                      style: { flex: 1, fontSize: 12.5 },
                      placeholder: "标准展示词（如 UT195E）",
                      value: lexTermForm.display_term,
                      onChange: (e) => setLexTermForm((p) => ({ ...p, display_term: e.target.value }))
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "input",
                    {
                      className: "input-control",
                      style: { flex: 1, fontSize: 12.5 },
                      placeholder: "标准读音（如 U T 一九五 E）",
                      value: lexTermForm.spoken_term,
                      onChange: (e) => setLexTermForm((p) => ({ ...p, spoken_term: e.target.value }))
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { className: "btn btn-primary btn-xs", onClick: handleAddTerm, children: "存入词典" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { color: "#6d28d9", fontWeight: 600 }, children: "配音朗读稿（修改读法后点击下方「重新生成本段语音」）" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "textarea",
                    {
                      className: "textarea-control",
                      rows: 3,
                      style: { background: "var(--purple-soft)", lineHeight: 1.55 },
                      value: shotDraft.spoken_text,
                      onChange: (e) => setShotDraft((p) => ({ ...p, spoken_text: e.target.value }))
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                    "button",
                    {
                      className: "btn btn-primary btn-sm",
                      disabled: busyAction === "aud",
                      onClick: handleRegenerateAudio,
                      children: [
                        busyAction === "aud" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LoaderCircle, { size: 13, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(RefreshCw, { size: 13 }),
                        "重新生成第 ",
                        selectedShot.index,
                        " 段语音并同步时间轴"
                      ]
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { fontSize: 12, color: "var(--text-muted)" }, children: "支持纯汉字调整多音字或停顿逗号" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", style: { marginTop: 4 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "画面展示字幕（修改失焦后自动按防拆帧规则重新切分短句）" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "textarea",
                    {
                      className: "textarea-control",
                      rows: 2,
                      value: shotDraft.display_text,
                      onChange: (e) => setShotDraft((p) => ({ ...p, display_text: e.target.value })),
                      onBlur: () => handleSaveShotMeta()
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "field-grid-2", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "全局烧录字幕样式" }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                      "select",
                      {
                        className: "select-control",
                        value: styleCfg.subtitle_theme || "black_outline",
                        onChange: (e) => handleStylePatch({ subtitle_theme: e.target.value }),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "black_outline", children: "清晰黑边白字" }),
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "dark_box", children: "深色底框白字" }),
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "warm_gold", children: "醒目暖金黑边" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "单屏字幕最大字宽（按词边界均分）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "link-btn",
                          style: { fontSize: 11.5, padding: 0 },
                          onClick: () => handleStylePatch(
                            { resplit_subtitles: true },
                            "已按词边界均衡规则重切全片字幕，可直接在左侧预览"
                          ),
                          children: "重切全片字幕"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                      "select",
                      {
                        className: "select-control",
                        value: styleCfg.max_subtitle_width || 15,
                        onChange: (e) => handleStylePatch(
                          { max_subtitle_width: Number(e.target.value) },
                          `已切换为单屏 ${e.target.value} 字并按词边界重切全片字幕`
                        ),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: 14, children: "紧凑单行 · 14 字" }),
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: 15, children: "标准单行 · 15 字（推荐）" }),
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: 18, children: "宽松双行 · 18 字" }),
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: 20, children: "长句双行 · 20 字" })
                        ]
                      }
                    )
                  ] })
                ] })
              ] }),
              inspectorTab === "broll" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "select",
                      {
                        className: "select-control",
                        style: { fontSize: 12.5, maxWidth: 260 },
                        value: selectedBroll?.broll_id || "",
                        onChange: (e) => {
                          const bid = e.target.value;
                          setSelectedBrollId(bid);
                          const found = brolls.find((b) => b.broll_id === bid);
                          if (found) setPlayhead(found.start_sec + 0.1);
                        },
                        children: brolls.map((b) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("option", { value: b.broll_id, children: [
                          "[",
                          b.type === "chapter_bar" ? "章节横幅" : "重点卡片",
                          "] 镜",
                          b.from_shot_index,
                          "~",
                          b.to_shot_index,
                          " · ",
                          b.title
                        ] }, b.broll_id))
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                      "select",
                      {
                        className: "select-control",
                        style: { fontSize: 12.5 },
                        value: styleCfg.broll_theme || "tech_blue",
                        onChange: (e) => handleStylePatch({ broll_theme: e.target.value }),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "tech_blue", children: "配色：电力科技蓝" }),
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "dark_glass", children: "配色：极简暗黑玻璃" }),
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "warm_amber", children: "配色：工程琥珀金" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { className: "btn btn-xs", onClick: handleAddInfoCard, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Plus, { size: 12 }),
                      "新增重点卡"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                      "button",
                      {
                        className: "btn btn-xs",
                        disabled: busyAction === "replan",
                        onClick: handleReplanAllBrolls,
                        children: [
                          busyAction === "replan" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LoaderCircle, { size: 12, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Sparkles, { size: 12, color: "#2563eb" }),
                          "大模型重排卡片"
                        ]
                      }
                    )
                  ] })
                ] }),
                brollDraft && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "card-panel", style: { padding: 12, background: "var(--bg-subtle)" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "field-grid-3", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "角标文字" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                        "input",
                        {
                          className: "input-control",
                          value: brollDraft.badge || "",
                          onChange: (e) => setBrollDraft((p) => ({ ...p, badge: e.target.value }))
                        }
                      )
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "起始分镜（第几镜出现）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                        "input",
                        {
                          type: "number",
                          min: 1,
                          max: shots.length,
                          className: "input-control",
                          value: brollDraft.from_shot_index || 1,
                          onChange: (e) => setBrollDraft((p) => ({ ...p, from_shot_index: Number(e.target.value) }))
                        }
                      )
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "结束分镜（持续到第几镜）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                        "input",
                        {
                          type: "number",
                          min: brollDraft.from_shot_index || 1,
                          max: shots.length,
                          className: "input-control",
                          value: brollDraft.to_shot_index || 1,
                          onChange: (e) => setBrollDraft((p) => ({ ...p, to_shot_index: Number(e.target.value) }))
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", style: { marginTop: 8 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: brollDraft.type === "chapter_bar" ? "章节小标题文案" : "卡片主标题（型号或核心概念）" }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "input",
                      {
                        className: "input-control",
                        value: brollDraft.title || "",
                        onChange: (e) => setBrollDraft((p) => ({ ...p, title: e.target.value }))
                      }
                    )
                  ] }),
                  brollDraft.type !== "chapter_bar" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "field-label", style: { marginTop: 8 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "卡片参数要点（每行一条，最多 3 条）" }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "textarea",
                      {
                        className: "textarea-control",
                        rows: 3,
                        value: brollDraft.bulletsText || "",
                        onChange: (e) => setBrollDraft((p) => ({ ...p, bulletsText: e.target.value }))
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                      "button",
                      {
                        className: "btn btn-xs btn-danger-outline",
                        onClick: () => handleDeleteBroll(brollDraft.broll_id),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Trash2, { size: 12 }),
                          "删除此卡片"
                        ]
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                      "button",
                      {
                        className: "btn btn-primary btn-sm",
                        disabled: busyAction === "broll",
                        onClick: handleSaveBrollItem,
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Check, { size: 13 }),
                          "保存此叠加卡修改"
                        ]
                      }
                    )
                  ] })
                ] })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "composer-timeline-dock", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "timeline-toolbar", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 14, fontSize: 12.5 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "多轨道时间轴检视器" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { color: "var(--text-muted)" }, children: [
                "点击刻度尺或任意轨道块即可跳转定位并精修（共 ",
                shots.length,
                " 镜 · ",
                fmtClock(totalDuration),
                "）"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                ZoomOut,
                {
                  size: 14,
                  style: { cursor: "pointer", color: "var(--text-secondary)" },
                  onClick: () => setPxPerSec((p) => Math.max(10, p - 6))
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "input",
                {
                  type: "range",
                  min: 10,
                  max: 52,
                  value: pxPerSec,
                  onChange: (e) => setPxPerSec(Number(e.target.value)),
                  style: { width: 96 }
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                ZoomIn,
                {
                  size: 14,
                  style: { cursor: "pointer", color: "var(--text-secondary)" },
                  onClick: () => setPxPerSec((p) => Math.min(52, p + 6))
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "timeline-tracks-wrap", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "timeline-labels-col", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-label-cell ruler-corner", children: "时间刻度" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-label-cell", children: "章节标题轨" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-label-cell", children: "重点信息卡" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-label-cell", children: "分镜画面轨" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-label-cell", children: "口播语音轨" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-label-cell", children: "烧录字幕轨" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "timeline-scroll-area", ref: timelineScrollRef, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "timeline-canvas", style: { width: timelineWidthPx }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "div",
                {
                  className: "playhead-line",
                  style: { left: Math.round(playhead * pxPerSec) },
                  children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "playhead-cap" })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-ruler-row", onClick: handleRulerClick, children: ticks.map((t) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-tick", style: { left: Math.round(t * pxPerSec) }, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: fmtClock(t) }) }, t)) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-lane", children: chapterBrolls.map((cb) => {
                const left = Math.round(cb.start_sec * pxPerSec);
                const width = Math.max(36, Math.round((cb.end_sec - cb.start_sec) * pxPerSec) - 2);
                const active = selectedBroll?.broll_id === cb.broll_id && inspectorTab === "broll";
                return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "div",
                  {
                    className: `tl-block tl-chapter ${active ? "selected" : ""}`,
                    style: { left, width },
                    title: `${cb.badge}：${cb.title}`,
                    onClick: () => {
                      stopLivePlayback();
                      setPreviewSource("live");
                      setSelectedBrollId(cb.broll_id);
                      setInspectorTab("broll");
                      setPlayhead(cb.start_sec + 0.08);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: cb.badge }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: cb.title })
                    ]
                  },
                  cb.broll_id
                );
              }) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-lane", children: cardBrolls.map((cd) => {
                const left = Math.round(cd.start_sec * pxPerSec);
                const width = Math.max(44, Math.round((cd.end_sec - cd.start_sec) * pxPerSec) - 2);
                const active = selectedBroll?.broll_id === cd.broll_id && inspectorTab === "broll";
                return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "div",
                  {
                    className: `tl-block tl-infocard ${active ? "selected" : ""}`,
                    style: { left, width },
                    title: `${cd.badge} · ${cd.title}
    ${(cd.bullets || []).join("；")}`,
                    onClick: () => {
                      stopLivePlayback();
                      setPreviewSource("live");
                      setSelectedBrollId(cd.broll_id);
                      setInspectorTab("broll");
                      setPlayhead(cd.start_sec + 0.1);
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: cd.title })
                  },
                  cd.broll_id
                );
              }) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-lane", children: shots.map((s) => {
                const left = Math.round(s.start_sec * pxPerSec);
                const width = Math.max(40, Math.round(s.duration_sec * pxPerSec) - 2);
                const active = selectedShot?.shot_id === s.shot_id;
                return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "div",
                  {
                    className: `tl-block tl-shot ${active ? "selected" : ""}`,
                    style: { left, width },
                    title: `第 ${s.index} 镜（${s.duration_sec}秒）：${s.display_text}`,
                    onClick: () => {
                      stopLivePlayback();
                      setPreviewSource("live");
                      setSelectedShotId(s.shot_id);
                      setInspectorTab("image");
                      setPlayhead(s.start_sec + 0.05);
                    },
                    children: [
                      s.image_url && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { src: s.image_url, alt: "", className: "tl-shot-thumb" }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("strong", { children: [
                        "镜",
                        String(s.index).padStart(2, "0")
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "tl-dur", children: [
                        Number(s.duration_sec).toFixed(1),
                        "秒"
                      ] })
                    ]
                  },
                  s.shot_id
                );
              }) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-lane", children: shots.map((s) => {
                const left = Math.round(s.start_sec * pxPerSec);
                const width = Math.max(40, Math.round(s.duration_sec * pxPerSec) - 2);
                const active = selectedShot?.shot_id === s.shot_id && inspectorTab === "audio";
                return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "div",
                  {
                    className: `tl-block tl-audio ${active ? "selected" : ""}`,
                    style: { left, width },
                    title: `点击试听/修改第 ${s.index} 段配音：${s.spoken_text}`,
                    onClick: () => {
                      setSelectedShotId(s.shot_id);
                      setInspectorTab("audio");
                      playSingleShotAudio(s);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Volume2, { size: 11, style: { flexShrink: 0 } }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: s.spoken_text })
                    ]
                  },
                  s.shot_id
                );
              }) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "tl-lane", children: allSubtitleBlocks.map((fb) => {
                const left = Math.round(fb.start_sec * pxPerSec);
                const width = Math.max(24, Math.round((fb.end_sec - fb.start_sec) * pxPerSec) - 2);
                return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "div",
                  {
                    className: "tl-block tl-sub",
                    style: { left, width },
                    title: fb.text,
                    onClick: () => {
                      stopLivePlayback();
                      setPreviewSource("live");
                      setSelectedShotId(fb.shot_id);
                      setInspectorTab("audio");
                      setPlayhead(fb.start_sec + 0.05);
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: fb.text })
                  },
                  fb.id
                );
              }) })
            ] }) })
          ] })
        ] }),
        previewModalOpen && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "div",
          {
            className: "preview-lightbox-backdrop",
            onClick: () => setPreviewModalOpen(false),
            children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "div",
              {
                className: "preview-lightbox-panel",
                onClick: (e) => e.stopPropagation(),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "preview-lightbox-head", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { style: { color: "#fff", fontSize: 14 }, children: job.title }),
                      liveShot && previewSource === "live" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "lightbox-shot-pill", children: [
                        "第 ",
                        String(liveShot.index).padStart(2, "0"),
                        " / ",
                        shots.length,
                        " 镜"
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { color: "#94a3b8", fontSize: 12.5, fontVariantNumeric: "tabular-nums" }, children: [
                        fmtClock(playhead),
                        " / ",
                        fmtClock(totalDuration)
                      ] })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "segment-group lightbox-seg", style: { padding: 2 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                          "button",
                          {
                            className: `segment-btn ${previewSource === "live" ? "active" : ""}`,
                            style: { padding: "4px 11px", fontSize: 12 },
                            onClick: () => setPreviewSource("live"),
                            children: "实时预演"
                          }
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                          "button",
                          {
                            className: `segment-btn ${previewSource === "mp4" ? "active" : ""}`,
                            style: { padding: "4px 11px", fontSize: 12 },
                            disabled: !job.has_video,
                            onClick: () => {
                              stopLivePlayback();
                              setPreviewSource("mp4");
                            },
                            children: "已导出成片"
                          }
                        )
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                        "button",
                        {
                          className: "lightbox-close-btn",
                          title: "关闭放大预览 (Esc)",
                          onClick: () => setPreviewModalOpen(false),
                          children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(X, { size: 16 })
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "preview-lightbox-stage-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    ScaledPhoneStage,
                    {
                      className: "lightbox-phone-stage",
                      brollThemeCls,
                      previewSource,
                      videoUrl: job.video_url,
                      liveShot,
                      liveChapterBar,
                      liveInfoCard,
                      liveSubtitle,
                      subtitleTheme: styleCfg.subtitle_theme || "black_outline",
                      isPlaying,
                      onSelectChapterBar: () => {
                        if (!liveChapterBar) return;
                        setSelectedBrollId(liveChapterBar.broll_id);
                        setInspectorTab("broll");
                        setPreviewModalOpen(false);
                      },
                      onSelectInfoCard: () => {
                        if (!liveInfoCard) return;
                        setSelectedBrollId(liveInfoCard.broll_id);
                        setInspectorTab("broll");
                        setPreviewModalOpen(false);
                      }
                    }
                  ) }),
                  previewSource === "live" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "preview-lightbox-foot", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { className: "btn btn-primary btn-sm", onClick: togglePlay, children: [
                      isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Pause, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Play, { size: 14 }),
                      isPlaying ? "暂停" : "播放"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "input",
                      {
                        type: "range",
                        className: "lightbox-scrubber",
                        min: 0,
                        max: Math.max(1, totalDuration),
                        step: 0.1,
                        value: Math.min(totalDuration, playhead),
                        onChange: (e) => {
                          const sec = Number(e.target.value);
                          stopLivePlayback();
                          setPlayhead(sec);
                          const hitS = shots.find((s) => sec >= s.start_sec && sec <= s.end_sec + 0.16);
                          if (hitS) setSelectedShotId(hitS.shot_id);
                        }
                      }
                    ),
                    liveShot && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { className: "btn btn-sm", onClick: () => playSingleShotAudio(liveShot), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Volume2, { size: 14 }),
                      "单听第 ",
                      liveShot.index,
                      " 镜"
                    ] })
                  ] })
                ]
              }
            )
          }
        )
      ] });
    }

    // src/client/app/components/StudioWorkspace.jsx
    var import_jsx_runtime4 = require("react/jsx-runtime");
    var STAGE_TABS = [
      { key: "parse", stepNum: "①", label: "脚本结构解析", stepField: "parse" },
      { key: "dual_track", stepNum: "②", label: "配音与字幕双轨", stepField: "dual_track" },
      { key: "storyboard", stepNum: "③", label: "分镜拆解与生图", stepField: "storyboard" },
      { key: "broll", stepNum: "④", label: "多轨组装与检查", stepField: "broll" },
      { key: "render", stepNum: "⑤", label: "确认无误导出", stepField: "render" }
    ];
    function getStatusBadge(job) {
      switch (job.status) {
        case "ready_to_review":
        case "needs_review":
          return { text: "待检查轨道", cls: "badge-blue" };
        case "completed":
          return { text: job.timeline_dirty ? "待更新导出" : "已导出成片", cls: job.timeline_dirty ? "badge-amber" : "badge-green" };
        case "rendering":
        case "render_queued":
          return { text: "合成导出中", cls: "badge-purple" };
        case "paused_step":
          return { text: "待确认下一步", cls: "badge-amber" };
        case "failed":
          return { text: "执行异常", cls: "badge-red" };
        case "running":
          return { text: "并行准备中", cls: "badge-blue" };
        default:
          return { text: "排队等待", cls: "badge-gray" };
      }
    }
    function inferInitialStage(job) {
      if (!job) return "parse";
      if (job.status === "completed" || job.status === "rendering" || job.status === "render_queued") {
        return "render";
      }
      if (job.status === "ready_to_review" || job.steps?.broll === "done" || (job.storyboard || []).length > 0) {
        return "broll";
      }
      if (job.steps?.dual_track === "done") return "dual_track";
      return "parse";
    }
    function StudioWorkspace({
      overview,
      jobs,
      lexicons,
      selectedJobId,
      onSelectJobId,
      statusFilter,
      onStatusFilterChange,
      onOpenImport,
      onRefreshList,
      onLexiconUpdated,
      showToast
    }) {
      const [jobDetail, setJobDetail] = (0, import_react6.useState)(null);
      const [loadingJob, setLoadingJob] = (0, import_react6.useState)(false);
      const [activeStage, setActiveStage] = (0, import_react6.useState)("broll");
      const [creatingDemo, setCreatingDemo] = (0, import_react6.useState)(false);
      const activeId = selectedJobId || jobs?.[0]?.id || "";
      const loadDetail = (0, import_react6.useCallback)(
        async (silent = false, resetStage = false) => {
          if (!activeId) {
            setJobDetail(null);
            return;
          }
          if (!silent) setLoadingJob(true);
          try {
            const res = await api.getJob(activeId);
            setJobDetail(res.job);
            if (resetStage) {
              setActiveStage(inferInitialStage(res.job));
            }
          } catch (err) {
            if (!silent) showToast(err.message, "error");
          } finally {
            if (!silent) setLoadingJob(false);
          }
        },
        [activeId, showToast]
      );
      (0, import_react6.useEffect)(() => {
        if (activeId) {
          loadDetail(false, true);
        } else {
          setJobDetail(null);
        }
      }, [activeId]);
      (0, import_react6.useEffect)(() => {
        if (!jobDetail) return;
        const busy = ["queued", "running", "render_queued", "rendering"].includes(jobDetail.status);
        if (!busy) return;
        const timer = setInterval(async () => {
          if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
          try {
            const res = await api.getJob(jobDetail.id);
            const prevStatus = jobDetail.status;
            setJobDetail(res.job);
            if (prevStatus === "running" && res.job.status === "ready_to_review") {
              setActiveStage("broll");
              showToast(`「${res.job.title}」多轨组装已完成，现在可播放检查或局部微调！`);
              onRefreshList?.();
            } else if ((prevStatus === "rendering" || prevStatus === "render_queued") && res.job.status === "completed") {
              setActiveStage("render");
              showToast(`「${res.job.title}」高清竖屏成片已导出就绪！`);
              onRefreshList?.();
            }
          } catch {
          }
        }, 1800);
        return () => clearInterval(timer);
      }, [jobDetail?.id, jobDetail?.status]);
      const handleDeleteJob = async (e, id) => {
        e.stopPropagation();
        try {
          await api.deleteJob(id);
          showToast("已删除该视频任务");
          if (id === activeId) {
            onSelectJobId("");
          }
          onRefreshList?.();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handlePrioritizeJob = async (e, id) => {
        e.stopPropagation();
        try {
          await api.prioritizeJob(id);
          showToast("已提升任务优先级");
          onRefreshList?.();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleQuickStartDemo = async () => {
        const lexId = lexicons?.[0]?.id;
        if (!lexId) {
          showToast("未找到品牌词典", "error");
          return;
        }
        setCreatingDemo(true);
        try {
          const res = await api.createJobsBatch(
            lexId,
            [{ raw_script: WUHAN_GUOSHI_DEMO_SCRIPT }],
            "auto_to_review",
            18
          );
          const first = res.created?.[0];
          showToast("已导入武汉国试示例脚本，后台开始解析、双轨转换与 18 镜组装...");
          await onRefreshList?.();
          if (first) {
            onSelectJobId(first.id);
          }
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setCreatingDemo(false);
        }
      };
      const stats = overview?.stats || { total: 0, preparing: 0, review: 0, completed: 0 };
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "studio-layout", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("aside", { className: "studio-sidebar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sidebar-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("strong", { style: { fontSize: 13.5 }, children: [
                "视频任务池 (",
                stats.total,
                ")"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 5 }, children: [
                stats.completed > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "btn btn-xs",
                    title: "打包下载全部已导出成片",
                    onClick: () => api.downloadBatchZip().catch((err) => showToast(err.message, "error")),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Download, { size: 12 }),
                      "打包"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "btn btn-primary btn-xs", onClick: onOpenImport, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Plus, { size: 12 }),
                  "导入"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sidebar-filter-pills", children: [
              { k: "all", label: `全部 ${stats.total}` },
              { k: "preparing", label: `准备 ${stats.preparing}` },
              { k: "review", label: `待检 ${stats.review}` },
              { k: "completed", label: `成片 ${stats.completed}` }
            ].map((f) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              "button",
              {
                className: `mini-pill ${statusFilter === f.k ? "active" : ""}`,
                onClick: () => onStatusFilterChange(f.k),
                children: f.label
              },
              f.k
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sidebar-job-list", children: jobs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { padding: "28px 14px", textAlign: "center", fontSize: 12.5, color: "var(--text-muted)" }, children: "暂无匹配任务，点击右上角导入脚本" }) : jobs.map((j) => {
            const selected = j.id === activeId;
            const badge = getStatusBadge(j);
            const doneSteps = Object.values(j.steps || {}).filter((v) => v === "done").length;
            const pct = Math.round(doneSteps / 6 * 100);
            return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "div",
              {
                className: `job-card-item ${selected ? "selected" : ""}`,
                onClick: () => onSelectJobId(j.id),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "job-seq", children: [
                      "#",
                      String(j.seq_no).padStart(3, "0")
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: `badge ${badge.cls}`, style: { fontSize: 11, padding: "2px 6px" }, children: badge.text })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "job-item-title", title: j.title, children: j.title }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "job-mini-progress", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { width: `${pct}%` } }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "job-item-foot", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: j.progress_text }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 3, flexShrink: 0 }, children: [
                      j.status === "queued" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "icon-ghost-btn", title: "置顶优先", onClick: (e) => handlePrioritizeJob(e, j.id), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ArrowUpToLine, { size: 12 }) }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "icon-ghost-btn", title: "移除任务", onClick: (e) => handleDeleteJob(e, j.id), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Trash2, { size: 12 }) })
                    ] })
                  ] })
                ]
              },
              j.id
            );
          }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("main", { className: "studio-main", children: !activeId ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "empty-studio-hero", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { maxWidth: 520, textAlign: "center" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { fontSize: 20, fontWeight: 700, marginBottom: 10 }, children: "口播脚本 → 双轨编译 → 15～20分镜 → 多轨组装与成片导出" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.65, marginBottom: 22 }, children: [
            "上传文档或粘贴脚本后，系统会自动分离",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "「需要念的口播」" }),
            "与",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "「放画面上的章节小标题」" }),
            "， 生成",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "配音读法与画面字幕两套文稿" }),
            "，拆解为 15～20 个分镜，并由文本大模型添加重点参数卡片组装到多轨道时间轴供你检查、单镜重绘或重配语音，最后确认导出。"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", gap: 12, justifyContent: "center" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "btn btn-primary", onClick: onOpenImport, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Plus, { size: 15 }),
              "上传或粘贴口播脚本"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "btn", onClick: handleQuickStartDemo, disabled: creatingDemo, children: [
              creatingDemo ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(LoaderCircle, { size: 15, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Sparkles, { size: 15, color: "#2563eb" }),
              "一键载入武汉国试示例脚本体验"
            ] })
          ] })
        ] }) }) : loadingJob && !jobDetail ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "empty-studio-hero", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(LoaderCircle, { size: 26, className: "spin", color: "#2563eb" }) }) : jobDetail ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "studio-stage-header", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, minWidth: 0 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { style: { fontWeight: 700, color: "var(--blue-primary)" }, children: [
                "#",
                String(jobDetail.seq_no).padStart(3, "0")
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "strong",
                {
                  style: {
                    fontSize: 15,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    maxWidth: 280
                  },
                  title: jobDetail.title,
                  children: jobDetail.title
                }
              ),
              jobDetail.status === "failed" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                "button",
                {
                  className: "btn btn-xs btn-danger-outline",
                  onClick: () => api.retryJob(jobDetail.id, jobDetail.current_step || "parse").then(() => loadDetail(true)).catch((err) => showToast(err.message || "重试失败", "error")),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(RefreshCw, { size: 11 }),
                    "从失败步重试"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "stage-stepper", children: STAGE_TABS.map((st) => {
              const stState = jobDetail.steps?.[st.stepField] || "pending";
              const isCurrent = activeStage === st.key;
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                "button",
                {
                  className: `stepper-btn ${isCurrent ? "active" : ""} state-${stState}`,
                  onClick: () => setActiveStage(st.key),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "stepper-icon", children: stState === "done" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Check, { size: 11 }) : stState === "running" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(LoaderCircle, { size: 11, className: "spin" }) : stState === "error" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(CircleAlert, { size: 11 }) : st.stepNum }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: st.label })
                  ]
                },
                st.key
              );
            }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
              jobDetail.has_video && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "btn btn-xs", style: { textDecoration: "none" }, href: jobDetail.download_url, children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Download, { size: 12 }),
                "下载成片"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                "button",
                {
                  className: "btn btn-primary btn-xs",
                  onClick: () => setActiveStage("render"),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Film, { size: 12 }),
                    "去导出"
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "studio-stage-content", children: [
            activeStage === "parse" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              StepParsePanel,
              {
                job: jobDetail,
                onReload: loadDetail,
                onGoStage: setActiveStage,
                showToast
              }
            ),
            activeStage === "dual_track" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              StepDualTrackPanel,
              {
                job: jobDetail,
                onReload: loadDetail,
                onGoStage: setActiveStage,
                onLexiconUpdated,
                showToast
              }
            ),
            activeStage === "storyboard" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              StepStoryboardPanel,
              {
                job: jobDetail,
                onReload: loadDetail,
                onGoStage: setActiveStage,
                showToast
              }
            ),
            activeStage === "broll" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              TimelineComposer,
              {
                job: jobDetail,
                onJobUpdated: (nextJob) => {
                  setJobDetail(nextJob);
                  onRefreshList?.();
                },
                onReload: loadDetail,
                onGoExport: () => setActiveStage("render"),
                onLexiconUpdated,
                showToast
              }
            ),
            activeStage === "render" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
              StepExportPanel,
              {
                job: jobDetail,
                onReload: loadDetail,
                onGoStage: setActiveStage,
                showToast
              }
            )
          ] })
        ] }) : null })
      ] });
    }

    // src/client/app/components/LexiconManager.jsx
    var import_react7 = __toESM(require("react"), 1);
    var import_jsx_runtime5 = require("react/jsx-runtime");
    var POLICY_META = {
      lock_frame: { label: "整词锁帧", cls: "badge-blue" },
      no_split: { label: "词内不拆", cls: "badge-purple" },
      normal: { label: "普通词条", cls: "badge-gray" }
    };
    function readFileAsBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || "");
          const b64 = res.includes(",") ? res.split(",", 2)[1] : res;
          resolve(b64);
        };
        reader.onerror = () => reject(new Error(`读取文件「${file.name}」失败`));
        reader.readAsDataURL(file);
      });
    }
    function fmtBytes(n) {
      if (!n) return "0 B";
      if (n < 1024) return `${n} B`;
      if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
      return `${(n / (1024 * 1024)).toFixed(1)} MB`;
    }
    function LexiconManager({ lexicons, onRefresh, showToast }) {
      const [selectedLexId, setSelectedLexId] = (0, import_react7.useState)(lexicons[0]?.id || "");
      const [onlyPending, setOnlyPending] = (0, import_react7.useState)(false);
      const [search, setSearch] = (0, import_react7.useState)("");
      const [termModalOpen, setTermModalOpen] = (0, import_react7.useState)(false);
      const [editingOriginalDisplay, setEditingOriginalDisplay] = (0, import_react7.useState)("");
      const [termForm, setTermForm] = (0, import_react7.useState)({
        display_term: "",
        spoken_term: "",
        subtitle_policy: "no_split",
        category: "专业词条",
        needs_confirm: false,
        notes: ""
      });
      const [importOpen, setImportOpen] = (0, import_react7.useState)(false);
      const [importTargetMode, setImportTargetMode] = (0, import_react7.useState)("create");
      const [importSourceTab, setImportSourceTab] = (0, import_react7.useState)("ai_knowledge");
      const [importStep, setImportStep] = (0, import_react7.useState)(1);
      const [brandNameInput, setBrandNameInput] = (0, import_react7.useState)("");
      const [knowledgeText, setKnowledgeText] = (0, import_react7.useState)("");
      const [uploadedFiles, setUploadedFiles] = (0, import_react7.useState)([]);
      const [parsing, setParsing] = (0, import_react7.useState)(false);
      const [savingImport, setSavingImport] = (0, import_react7.useState)(false);
      const [parseMeta, setParseMeta] = (0, import_react7.useState)(null);
      const [draftTerms, setDraftTerms] = (0, import_react7.useState)([]);
      const currentLex = (0, import_react7.useMemo)(
        () => lexicons.find((l) => l.id === selectedLexId) || lexicons[0] || null,
        [lexicons, selectedLexId]
      );
      const filteredTerms = (0, import_react7.useMemo)(() => {
        if (!currentLex) return [];
        return (currentLex.terms || []).filter((t) => {
          if (onlyPending && !t.needs_confirm) return false;
          if (search.trim()) {
            const q = search.trim().toLowerCase();
            return (t.display_term || "").toLowerCase().includes(q) || (t.spoken_term || "").toLowerCase().includes(q) || (t.category || "").toLowerCase().includes(q) || (t.notes || "").toLowerCase().includes(q);
          }
          return true;
        });
      }, [currentLex, onlyPending, search]);
      const openAddTermModal = () => {
        setEditingOriginalDisplay("");
        setTermForm({
          display_term: "",
          spoken_term: "",
          subtitle_policy: "no_split",
          category: "专业词条",
          needs_confirm: false,
          notes: ""
        });
        setTermModalOpen(true);
      };
      const openEditTermModal = (term) => {
        setEditingOriginalDisplay(term.display_term);
        setTermForm({
          display_term: term.display_term || "",
          spoken_term: term.spoken_term || "",
          subtitle_policy: term.subtitle_policy || "no_split",
          category: term.category || "专业词条",
          needs_confirm: Boolean(term.needs_confirm),
          notes: term.notes || ""
        });
        setTermModalOpen(true);
      };
      const handleSaveTerm = async () => {
        if (!currentLex) return;
        if (!termForm.display_term.trim() || !termForm.spoken_term.trim()) {
          showToast("请填写标准展示词与标准口播词", "error");
          return;
        }
        try {
          if (editingOriginalDisplay) {
            const nextTerms = (currentLex.terms || []).map(
              (t) => t.display_term === editingOriginalDisplay ? {
                ...t,
                display_term: termForm.display_term.trim(),
                spoken_term: termForm.spoken_term.trim(),
                subtitle_policy: termForm.subtitle_policy,
                category: termForm.category.trim() || "专业词条",
                needs_confirm: Boolean(termForm.needs_confirm),
                notes: termForm.notes.trim()
              } : t
            );
            await api.updateLexicon(currentLex.id, { terms: nextTerms });
            showToast(`已更新词条「${termForm.display_term.trim()}」`);
          } else {
            await api.upsertLexiconTerm(currentLex.id, termForm);
            showToast(`已新增词条「${termForm.display_term.trim()}」`);
          }
          setTermModalOpen(false);
          onRefresh();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleConfirmTerm = async (displayTerm) => {
        if (!currentLex) return;
        const nextTerms = currentLex.terms.map(
          (t) => t.display_term === displayTerm ? { ...t, needs_confirm: false } : t
        );
        try {
          await api.updateLexicon(currentLex.id, { terms: nextTerms });
          showToast(`已确认词条「${displayTerm}」生效`);
          onRefresh();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleConfirmAllPending = async () => {
        if (!currentLex || !currentLex.pending_count) return;
        const nextTerms = currentLex.terms.map((t) => ({ ...t, needs_confirm: false }));
        try {
          await api.updateLexicon(currentLex.id, { terms: nextTerms });
          showToast(`已将「${currentLex.brand_name}」全部 ${currentLex.pending_count} 条待确认词条设为生效`);
          setOnlyPending(false);
          onRefresh();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleDeleteTerm = async (displayTerm) => {
        if (!currentLex) return;
        const nextTerms = currentLex.terms.filter((t) => t.display_term !== displayTerm);
        try {
          await api.updateLexicon(currentLex.id, { terms: nextTerms });
          showToast(`已删除词条「${displayTerm}」`);
          onRefresh();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const handleDeleteLexicon = async () => {
        if (!currentLex) return;
        if (!window.confirm(`确定要删除品牌词典「${currentLex.brand_name}」（共 ${currentLex.total_terms} 条词条）吗？此操作不可恢复。`)) {
          return;
        }
        try {
          await api.deleteLexicon(currentLex.id);
          showToast(`已删除品牌词典「${currentLex.brand_name}」`);
          const nextFallback = lexicons.find((l) => l.id !== currentLex.id);
          setSelectedLexId(nextFallback?.id || "");
          onRefresh();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      const openImportModal = (targetMode = "create") => {
        setImportTargetMode(targetMode);
        setImportSourceTab("ai_knowledge");
        setImportStep(1);
        setBrandNameInput(targetMode === "append" && currentLex ? currentLex.brand_name : "");
        setKnowledgeText("");
        setUploadedFiles([]);
        setParseMeta(null);
        setDraftTerms([]);
        setImportOpen(true);
      };
      const handleKnowledgeFileSelect = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        try {
          const loaded = [];
          for (const f of files) {
            const b64 = await readFileAsBase64(f);
            loaded.push({ name: f.name, size: f.size, content_base64: b64 });
          }
          setUploadedFiles(
            (prev) => importSourceTab === "structured_file" ? loaded.slice(0, 1) : [...prev, ...loaded]
          );
          if (importTargetMode === "create" && !brandNameInput.trim() && loaded[0]?.name) {
            const stem = loaded[0].name.replace(/\.[^.]+$/, "");
            setBrandNameInput(stem);
          }
          showToast(`已载入 ${loaded.length} 个知识库文件`);
        } catch (err) {
          showToast(err.message, "error");
        }
        e.target.value = "";
      };
      const handleRunParse = async () => {
        if (importSourceTab === "blank") {
          if (!brandNameInput.trim()) {
            showToast("请先输入品牌或项目名称（如：圣象地板）", "error");
            return;
          }
          setSavingImport(true);
          try {
            const res = await api.createLexicon({
              brand_name: brandNameInput.trim(),
              version: "1.0.0",
              terms: []
            });
            showToast(`已新建空白品牌词典「${res.lexicon.brand_name}」`);
            setImportOpen(false);
            await onRefresh();
            if (res.lexicon?.id) setSelectedLexId(res.lexicon.id);
          } catch (err) {
            showToast(err.message, "error");
          } finally {
            setSavingImport(false);
          }
          return;
        }
        if (!uploadedFiles.length && !knowledgeText.trim()) {
          showToast(
            importSourceTab === "structured_file" ? "请先上传标准词典文件（.json / .csv）" : "请先上传品牌知识库文档或粘贴文本内容",
            "error"
          );
          return;
        }
        setParsing(true);
        try {
          const res = await api.parseKnowledgeToLexicon({
            brand_name: brandNameInput.trim(),
            mode: importSourceTab,
            text: knowledgeText,
            files: uploadedFiles.map((f) => ({ name: f.name, content_base64: f.content_base64 }))
          });
          if (importTargetMode === "create" && !brandNameInput.trim() && res.brand_name) {
            setBrandNameInput(res.brand_name);
          }
          const list = (res.terms || []).map((t, i) => ({
            ...t,
            _checked: true,
            _uid: `${Date.now()}_${i}`
          }));
          setDraftTerms(list);
          setParseMeta({
            mode_used: res.mode_used,
            extracted_chars: res.extracted_chars,
            chunks_count: res.chunks_count,
            warnings: res.warnings || []
          });
          setImportStep(2);
          showToast(`解析完成，共提取 ${list.length} 条三列词条，请审核后入库`);
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setParsing(false);
        }
      };
      const updateDraftRow = (uid, patch) => {
        setDraftTerms((prev) => prev.map((r) => r._uid === uid ? { ...r, ...patch } : r));
      };
      const checkedDraftTerms = (0, import_react7.useMemo)(
        () => draftTerms.filter((t) => t._checked && (t.display_term || "").trim() && (t.spoken_term || "").trim()),
        [draftTerms]
      );
      const handleConfirmImportSave = async () => {
        if (!checkedDraftTerms.length) {
          showToast("请至少勾选一条有效词条", "error");
          return;
        }
        if (importTargetMode === "create" && !brandNameInput.trim()) {
          showToast("请填写品牌或项目名称", "error");
          return;
        }
        const payloadTerms = checkedDraftTerms.map(({ _checked, _uid, ...rest }) => rest);
        setSavingImport(true);
        try {
          if (importTargetMode === "append" && currentLex) {
            const res = await api.mergeLexiconTerms(currentLex.id, payloadTerms);
            showToast(`已向「${currentLex.brand_name}」合并入库 ${res.added_or_updated} 条词条`);
            setImportOpen(false);
            await onRefresh();
          } else {
            const res = await api.createLexicon({
              brand_name: brandNameInput.trim(),
              version: "1.0.0",
              terms: payloadTerms
            });
            showToast(`已创建品牌词典「${res.lexicon.brand_name}」（共 ${res.lexicon.total_terms} 条）`);
            setImportOpen(false);
            await onRefresh();
            if (res.lexicon?.id) setSelectedLexId(res.lexicon.id);
          }
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setSavingImport(false);
        }
      };
      const allChecked = draftTerms.length > 0 && draftTerms.every((t) => t._checked);
      return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "page-shell", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "toolbar-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
            currentLex && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "select",
              {
                className: "select-control",
                style: { fontWeight: 600, minWidth: 240 },
                value: currentLex.id,
                onChange: (e) => {
                  setSelectedLexId(e.target.value);
                  setOnlyPending(false);
                },
                children: lexicons.map((lx) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("option", { value: lx.id, children: [
                  lx.brand_name,
                  " v",
                  lx.version,
                  "（",
                  lx.total_terms,
                  " 条）"
                ] }, lx.id))
              }
            ),
            currentLex && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "button",
                {
                  className: `badge ${onlyPending ? "badge-amber" : "badge-gray"}`,
                  style: { border: "1px solid #fde68a", padding: "6px 12px", cursor: "pointer" },
                  onClick: () => setOnlyPending((v) => !v),
                  children: [
                    "待人工确认：",
                    currentLex.pending_count,
                    " 条",
                    onlyPending ? "（已筛选）" : ""
                  ]
                }
              ),
              currentLex.pending_count > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { className: "btn btn-xs", onClick: handleConfirmAllPending, children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(CheckCheck, { size: 13, color: "#047857" }),
                "一键全部确认"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  className: "input-control",
                  style: { width: 200 },
                  placeholder: "筛选展示词 / 口播词 / 备注...",
                  value: search,
                  onChange: (e) => setSearch(e.target.value)
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { className: "btn btn-primary", onClick: () => openImportModal("create"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FileUp, { size: 14 }),
              "新建 / 解析品牌知识库"
            ] }),
            currentLex && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "button",
                {
                  className: "btn",
                  title: "上传新的产品手册或话术文档，解析后追加合并到当前词典",
                  onClick: () => openImportModal("append"),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FilePlus2, { size: 14, color: "#2563eb" }),
                    "追加知识库文档"
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { className: "btn", onClick: openAddTermModal, children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Plus, { size: 14 }),
                "新增单条"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                "a",
                {
                  className: "btn",
                  style: { textDecoration: "none" },
                  href: `${API_BASE}/api/lexicons/${currentLex.id}/export`,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Download, { size: 14 }),
                    "导出三件套"
                  ]
                }
              ),
              lexicons.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "button",
                {
                  className: "btn btn-danger-outline",
                  title: "删除当前品牌词典",
                  onClick: handleDeleteLexicon,
                  children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Trash2, { size: 14 })
                }
              )
            ] })
          ] })
        ] }),
        !currentLex ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "card-panel", style: { padding: 56, textAlign: "center", color: "var(--text-muted)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(BookOpen, { size: 32, color: "#94a3b8", style: { marginBottom: 10 } }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontSize: 15, fontWeight: 600, color: "var(--text-primary)" }, children: "暂无品牌发音词典" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontSize: 13, marginTop: 6, marginBottom: 16 }, children: "点击「新建 / 解析品牌知识库」，上传 Word / PDF / Excel / Markdown 文档即可自动提取三列词典" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { className: "btn btn-primary", onClick: () => openImportModal("create"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FileUp, { size: 14 }),
            "上传品牌知识库建库"
          ] })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "card-panel", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("table", { className: "data-table", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("tr", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "23%" }, children: "标准展示词（字幕用）" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "31%" }, children: "标准口播词（语音用）与备注" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "12%" }, children: "字幕保护策略" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "11%" }, children: "分类" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "9%" }, children: "状态" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "14%", textAlign: "right" }, children: "操作" })
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("tbody", { children: filteredTerms.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { colSpan: 6, style: { textAlign: "center", padding: 36, color: "var(--text-muted)" }, children: currentLex.total_terms === 0 ? "当前词典暂无词条，可点击右上角「追加知识库文档」或「新增单条」补充" : "没有匹配的筛选结果" }) }) : filteredTerms.map((term) => {
              const pMeta = POLICY_META[term.subtitle_policy] || POLICY_META.normal;
              return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("tr", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { style: { fontWeight: 600 }, children: term.display_term }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("td", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { color: "var(--text-primary)" }, children: term.spoken_term }),
                  term.notes && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontSize: 11.5, color: "var(--text-muted)", marginTop: 3 }, children: term.notes })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: `badge ${pMeta.cls}`, children: pMeta.label }) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { style: { color: "var(--text-secondary)", fontSize: 13 }, children: term.category || "未分类" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { children: term.needs_confirm ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { color: "var(--amber-text)", fontWeight: 600, fontSize: 13 }, children: "待确认" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { color: "var(--green-text)", fontWeight: 600, fontSize: 13 }, children: "已生效" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("td", { style: { textAlign: "right", whiteSpace: "nowrap" }, children: [
                  term.needs_confirm && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                    "button",
                    {
                      className: "link-btn",
                      style: { marginRight: 6 },
                      onClick: () => handleConfirmTerm(term.display_term),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(CircleCheck, { size: 13, style: { verticalAlign: "-2px", marginRight: 2 } }),
                        "确认"
                      ]
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                    "button",
                    {
                      className: "btn btn-xs",
                      style: { marginRight: 5 },
                      title: "编辑词条",
                      onClick: () => openEditTermModal(term),
                      children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pencil, { size: 12 })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                    "button",
                    {
                      className: "btn btn-xs",
                      title: "删除词条",
                      onClick: () => handleDeleteTerm(term.display_term),
                      children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Trash2, { size: 12 })
                    }
                  )
                ] })
              ] }, term.display_term);
            }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "div",
            {
              style: {
                padding: "12px 16px",
                borderTop: "1px solid var(--border-subtle)",
                fontSize: 12.5,
                color: "var(--text-muted)",
                background: "var(--bg-subtle)"
              },
              children: [
                "遵循 ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: "digital-human-script-normalizer" }),
                " 双轨词典规范：上传多品牌知识库自动生成「展示词 / 纯汉字口播词 / 字幕保护策略」，支持多项目独立管理与质检页一键沉淀。"
              ]
            }
          )
        ] }),
        termModalOpen && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "modal-backdrop", onClick: () => setTermModalOpen(false), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-box", style: { maxWidth: 520 }, onClick: (e) => e.stopPropagation(), children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-header", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { fontWeight: 700, fontSize: 15 }, children: editingOriginalDisplay ? "编辑三列词条" : "新增三列词条" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { className: "btn btn-xs", onClick: () => setTermModalOpen(false), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(X, { size: 15 }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-body", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "标准展示词（字幕原样展示）" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  className: "input-control",
                  placeholder: "例如：圣象 F4星三层实木 / ENF级",
                  value: termForm.display_term,
                  onChange: (e) => setTermForm({ ...termForm, display_term: e.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "标准口播词（纯汉字安全读法，严禁含数字与无声符号）" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  className: "input-control",
                  placeholder: "例如：圣象 F四星三层实木 / E N F级",
                  value: termForm.spoken_term,
                  onChange: (e) => setTermForm({ ...termForm, spoken_term: e.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "field-grid-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "字幕保护策略" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                  "select",
                  {
                    className: "select-control",
                    value: termForm.subtitle_policy,
                    onChange: (e) => setTermForm({ ...termForm, subtitle_policy: e.target.value }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "lock_frame", children: "整词锁帧（严禁跨帧拆分）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "no_split", children: "词内不拆（保持词内连续）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "normal", children: "普通词条" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "词条分类" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "input",
                  {
                    className: "input-control",
                    value: termForm.category,
                    onChange: (e) => setTermForm({ ...termForm, category: e.target.value })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "备注说明（发音口径或备选读法，可选）" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  className: "input-control",
                  placeholder: "例如：行业习惯读 F四星 或 福四星",
                  value: termForm.notes,
                  onChange: (e) => setTermForm({ ...termForm, notes: e.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: termForm.needs_confirm,
                  onChange: (e) => setTermForm({ ...termForm, needs_confirm: e.target.checked })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "标记为「待人工确认」（提醒复核读音口径）" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-footer", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { className: "btn", onClick: () => setTermModalOpen(false), children: "取消" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { className: "btn btn-primary", onClick: handleSaveTerm, children: "保存词条" })
          ] })
        ] }) }),
        importOpen && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "modal-backdrop", onClick: () => !parsing && !savingImport && setImportOpen(false), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "div",
          {
            className: "modal-box",
            style: { width: importStep === 2 ? "min(960px, 95vw)" : "min(740px, 94vw)" },
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-header", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontWeight: 700, fontSize: 16 }, children: importTargetMode === "append" && currentLex ? `向「${currentLex.brand_name}」追加解析知识库` : "新建品牌词典 · 上传并解析品牌知识库" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontSize: 12.5, color: "var(--text-muted)", marginTop: 3 }, children: importStep === 1 ? "按 digital-human-script-normalizer 规范全量扫描 8 类高风险词，自动产出字幕展示词、纯汉字口播词与保护策略" : "请审核以下提取出的三列词条，可直接行内修改口播读法或取消勾选，确认后一键入库" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                  "button",
                  {
                    className: "btn btn-xs",
                    disabled: parsing || savingImport,
                    onClick: () => setImportOpen(false),
                    children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(X, { size: 15 })
                  }
                )
              ] }),
              importStep === 1 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-body", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "segment-group", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                      "button",
                      {
                        className: `segment-btn ${importSourceTab === "ai_knowledge" ? "active" : ""}`,
                        onClick: () => {
                          setImportSourceTab("ai_knowledge");
                          setUploadedFiles([]);
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sparkles, { size: 13 }),
                          "AI 解析品牌知识库"
                        ]
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                      "button",
                      {
                        className: `segment-btn ${importSourceTab === "structured_file" ? "active" : ""}`,
                        onClick: () => {
                          setImportSourceTab("structured_file");
                          setUploadedFiles([]);
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Upload, { size: 13 }),
                          "直导标准词典（JSON/CSV）"
                        ]
                      }
                    ),
                    importTargetMode === "create" && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                      "button",
                      {
                        className: `segment-btn ${importSourceTab === "blank" ? "active" : ""}`,
                        onClick: () => setImportSourceTab("blank"),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Plus, { size: 13 }),
                          "新建空白词典"
                        ]
                      }
                    )
                  ] }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "field-label", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "品牌 / 项目名称" }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                      "input",
                      {
                        className: "input-control",
                        placeholder: "例如：圣象地板 / 美的中央空调（上传文档时也可自动带出文件名）",
                        value: brandNameInput,
                        disabled: importTargetMode === "append",
                        onChange: (e) => setBrandNameInput(e.target.value)
                      }
                    )
                  ] }),
                  importSourceTab !== "blank" && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kb-upload-zone", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontWeight: 600, fontSize: 13.5, color: "var(--text-primary)" }, children: importSourceTab === "structured_file" ? "选择已整理好的三列词典文件（.json / .csv）" : "上传品牌知识库文档（支持一次多选合并解析）" }),
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontSize: 12, color: "var(--text-muted)", marginTop: 3 }, children: importSourceTab === "structured_file" ? "兼容工作台导出的 lexicon.json / lexicon.csv，无需调用大模型，秒级导入" : "支持 Word (.docx/.doc)、PDF (.pdf)、Excel (.xlsx)、Markdown (.md)、纯文本 (.txt/.csv)" })
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "btn btn-sm btn-primary", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FileUp, { size: 13 }),
                          "选择本地文件",
                          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                            "input",
                            {
                              type: "file",
                              accept: importSourceTab === "structured_file" ? ".json,.csv" : ".md,.txt,.markdown,.docx,.doc,.pdf,.xlsx,.xlsm,.csv,.rtf",
                              multiple: importSourceTab !== "structured_file",
                              style: { display: "none" },
                              onChange: handleKnowledgeFileSelect
                            }
                          )
                        ] })
                      ] }),
                      uploadedFiles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "kb-file-list", children: uploadedFiles.map((uf, idx) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kb-file-chip", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FileText, { size: 13, color: "#2563eb" }),
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { fontWeight: 500 }, children: uf.name }),
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { color: "var(--text-muted)", fontSize: 11.5 }, children: fmtBytes(uf.size) }),
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                          "button",
                          {
                            type: "button",
                            className: "icon-ghost-btn",
                            onClick: () => setUploadedFiles((prev) => prev.filter((_, i) => i !== idx)),
                            children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(X, { size: 12 })
                          }
                        )
                      ] }, `${uf.name}_${idx}`)) })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "field-label", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: importSourceTab === "structured_file" ? "或直接粘贴 CSV / JSON 词典内容（可选）" : "或直接粘贴品牌知识库正文（可与上方上传文件同时使用）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                        "textarea",
                        {
                          className: "textarea-control",
                          rows: 7,
                          style: { lineHeight: 1.55 },
                          placeholder: importSourceTab === "structured_file" ? "标准展示词,标准口播词,字幕保护代码,词条类型\n圣象 F4星,圣象 F四星,lock_frame,产品等级" : "粘贴产品手册、型号参数表、环保标准、技术卖点或常见错读说明，例如：\n圣象三层实木地板采用 Valinge 5G 大锁扣技术，环保达到 ENF级（≤0.025mg/m³）与日本 F4星标准，符合 GB/T 39600-2021...",
                          value: knowledgeText,
                          onChange: (e) => setKnowledgeText(e.target.value)
                        }
                      )
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-footer", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { className: "btn", disabled: parsing || savingImport, onClick: () => setImportOpen(false), children: "取消" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                    "button",
                    {
                      className: "btn btn-primary",
                      disabled: parsing || savingImport,
                      onClick: handleRunParse,
                      children: parsing || savingImport ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(LoaderCircle, { size: 14, className: "spin" }),
                        importSourceTab === "blank" ? "正在创建..." : "正在按规范提取三列词典..."
                      ] }) : importSourceTab === "blank" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Plus, { size: 14 }),
                        "创建空白品牌词典"
                      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sparkles, { size: 14 }),
                        importSourceTab === "structured_file" ? "解析并预览词典" : "开始智能解析"
                      ] })
                    }
                  )
                ] })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-body", style: { gap: 10 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kb-preview-summary", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { style: { display: "flex", alignItems: "center", gap: 6, fontSize: 13 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { color: "var(--text-secondary)", fontWeight: 600 }, children: "词典名称：" }),
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                          "input",
                          {
                            className: "input-control",
                            style: { width: 220, padding: "4px 9px", fontWeight: 600 },
                            disabled: importTargetMode === "append",
                            value: brandNameInput,
                            onChange: (e) => setBrandNameInput(e.target.value)
                          }
                        )
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "badge badge-blue", children: [
                        "已勾选 ",
                        checkedDraftTerms.length,
                        " / ",
                        draftTerms.length,
                        " 条"
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "badge badge-purple", children: [
                        "锁帧 ",
                        draftTerms.filter((t) => t._checked && t.subtitle_policy === "lock_frame").length,
                        " 条"
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "badge badge-amber", children: [
                        "待人工确认 ",
                        draftTerms.filter((t) => t._checked && t.needs_confirm).length,
                        " 条"
                      ] })
                    ] }),
                    parseMeta && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { fontSize: 12, color: "var(--text-muted)" }, children: [
                      "已扫描 ",
                      parseMeta.extracted_chars,
                      " 字（分 ",
                      parseMeta.chunks_count,
                      " 段 · ",
                      parseMeta.mode_used,
                      "）"
                    ] })
                  ] }),
                  parseMeta?.warnings?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "kb-warning-box", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 6, fontWeight: 600, marginBottom: 4 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(TriangleAlert, { size: 14 }),
                      "门禁自检发现 ",
                      parseMeta.warnings.length,
                      " 条口播词风险提示（建议下方直接修改）："
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontSize: 12, lineHeight: 1.5 }, children: parseMeta.warnings.slice(0, 5).map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                      "• ",
                      w
                    ] }, i)) })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "kb-preview-table-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("table", { className: "data-table kb-preview-table", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("tr", { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: 38, textAlign: "center" }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                        "input",
                        {
                          type: "checkbox",
                          checked: allChecked,
                          onChange: (e) => setDraftTerms((prev) => prev.map((r) => ({ ...r, _checked: e.target.checked })))
                        }
                      ) }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "24%" }, children: "标准展示词（字幕用）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "32%" }, children: "标准口播词（语音用，可直接改）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "15%" }, children: "字幕保护策略" }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "12%" }, children: "分类" }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { width: "12%" }, children: "确认状态" })
                    ] }) }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("tbody", { children: draftTerms.map((row) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("tr", { style: { opacity: row._checked ? 1 : 0.45 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { style: { textAlign: "center" }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                        "input",
                        {
                          type: "checkbox",
                          checked: row._checked,
                          onChange: (e) => updateDraftRow(row._uid, { _checked: e.target.checked })
                        }
                      ) }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                        "input",
                        {
                          className: "input-control kb-cell-input",
                          style: { fontWeight: 600 },
                          value: row.display_term,
                          onChange: (e) => updateDraftRow(row._uid, { display_term: e.target.value })
                        }
                      ) }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("td", { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                          "input",
                          {
                            className: "input-control kb-cell-input",
                            value: row.spoken_term,
                            onChange: (e) => updateDraftRow(row._uid, { spoken_term: e.target.value })
                          }
                        ),
                        row.notes && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontSize: 11, color: "var(--text-muted)", marginTop: 3 }, children: row.notes })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                        "select",
                        {
                          className: "select-control kb-cell-input",
                          value: row.subtitle_policy,
                          onChange: (e) => updateDraftRow(row._uid, { subtitle_policy: e.target.value }),
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "lock_frame", children: "整词锁帧" }),
                            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "no_split", children: "词内不拆" }),
                            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "normal", children: "普通词条" })
                          ]
                        }
                      ) }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                        "input",
                        {
                          className: "input-control kb-cell-input",
                          value: row.category || "",
                          onChange: (e) => updateDraftRow(row._uid, { category: e.target.value })
                        }
                      ) }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                        "button",
                        {
                          type: "button",
                          className: `badge ${row.needs_confirm ? "badge-amber" : "badge-green"}`,
                          style: { border: "none", cursor: "pointer" },
                          title: "点击切换确认状态",
                          onClick: () => updateDraftRow(row._uid, { needs_confirm: !row.needs_confirm }),
                          children: row.needs_confirm ? "待确认" : "已确认"
                        }
                      ) })
                    ] }, row._uid)) })
                  ] }) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "modal-footer", style: { justifyContent: "space-between" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                    "button",
                    {
                      className: "btn",
                      disabled: savingImport,
                      onClick: () => setImportStep(1),
                      children: "返回上一步"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", gap: 10 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { className: "btn", disabled: savingImport, onClick: () => setImportOpen(false), children: "取消" }),
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                      "button",
                      {
                        className: "btn btn-primary",
                        disabled: savingImport || checkedDraftTerms.length === 0,
                        onClick: handleConfirmImportSave,
                        children: [
                          savingImport ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(LoaderCircle, { size: 14, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(CircleCheck, { size: 14 }),
                          importTargetMode === "append" && currentLex ? `合并追加到「${currentLex.brand_name}」（${checkedDraftTerms.length} 条）` : `保存为新品牌词典（${checkedDraftTerms.length} 条）`
                        ]
                      }
                    )
                  ] })
                ] })
              ] })
            ]
          }
        ) })
      ] });
    }

    // src/client/app/components/SettingsDrawer.jsx
    var import_react8 = __toESM(require("react"), 1);
    var import_jsx_runtime6 = require("react/jsx-runtime");
    function SettingsDrawer({ open, onClose, onSaved, showToast }) {
      const [form, setForm] = (0, import_react8.useState)(null);
      const [saving, setSaving] = (0, import_react8.useState)(false);
      const [testingKey, setTestingKey] = (0, import_react8.useState)("");
      const [testResults, setTestResults] = (0, import_react8.useState)({});
      (0, import_react8.useEffect)(() => {
        if (open) {
          api.getSettings().then((res) => setForm(res.settings)).catch((err) => showToast(err.message, "error"));
        }
      }, [open]);
      if (!open || !form) return null;
      const updateMod = (mod, patch) => {
        setForm((prev) => ({
          ...prev,
          [mod]: { ...prev[mod] || {}, ...patch }
        }));
      };
      const handleTest = async (mod) => {
        setTestingKey(mod);
        try {
          const res = await api.testSetting(mod, form[mod]);
          setTestResults((prev) => ({ ...prev, [mod]: res.result }));
        } catch (err) {
          setTestResults((prev) => ({ ...prev, [mod]: { ok: false, message: err.message } }));
        } finally {
          setTestingKey("");
        }
      };
      const handleSave = async () => {
        setSaving(true);
        try {
          await api.saveSettings(form);
          showToast("接口与双池并发配置已保存生效");
          onSaved?.();
          onClose();
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          setSaving(false);
        }
      };
      const renderBadge = (mod) => {
        const hasKey = Boolean((form[mod]?.api_key || form[mod]?.fallback_api_key || "").trim());
        return hasKey ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "badge badge-green", children: "云端密钥已就绪" }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "badge badge-blue", children: "本地兜底模式" });
      };
      const pipe = form.pipeline || {};
      return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "drawer-backdrop", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("aside", { className: "drawer-panel", onClick: (e) => e.stopPropagation(), children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "drawer-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { fontWeight: 700, fontSize: 16 }, children: "接口与双池并发配置" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { fontSize: 12, color: "var(--text-muted)", marginTop: 2 }, children: "云端准备支持多任务并行，本地成片合成采用独立硬件编码队列保护电脑性能" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "btn btn-xs", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(X, { size: 15 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "drawer-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "config-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Gauge, { size: 15, color: "#0284c7" }),
                "任务并行与本机硬件编码"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "badge badge-blue", children: "推荐 3 并行 + 1 硬编" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "field-grid-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "云端准备并行任务数（1～5）" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    type: "number",
                    min: 1,
                    max: 5,
                    className: "input-control",
                    value: pipe.prep_concurrency ?? 3,
                    onChange: (e) => updateMod("pipeline", { prep_concurrency: Number(e.target.value) || 3 })
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "本地导出合成并发数（1～2）" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    type: "number",
                    min: 1,
                    max: 2,
                    className: "input-control",
                    value: pipe.render_concurrency ?? 1,
                    onChange: (e) => updateMod("pipeline", { render_concurrency: Number(e.target.value) || 1 })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 13 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "开启苹果芯片硬件视频编码加速" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: pipe.hw_accel !== false,
                  onChange: (e) => updateMod("pipeline", { hw_accel: e.target.checked })
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "config-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Cpu, { size: 15, color: "#2563eb" }),
                "文本大模型（解析 / 双轨 / 拆镜 / 叠加卡）"
              ] }),
              renderBadge("llm")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "主接口地址" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "input",
                {
                  className: "input-control",
                  value: form.llm.base_url || "",
                  onChange: (e) => updateMod("llm", { base_url: e.target.value }),
                  placeholder: "https://api.openai.com/v1"
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "field-grid-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "模型名称" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    className: "input-control",
                    value: form.llm.model || "",
                    onChange: (e) => updateMod("llm", { model: e.target.value })
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "访问密钥" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    type: "password",
                    className: "input-control",
                    value: form.llm.api_key || "",
                    onChange: (e) => updateMod("llm", { api_key: e.target.value })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontSize: 12, color: testResults.llm?.ok === false ? "var(--red-text)" : "var(--text-muted)" }, children: testResults.llm?.message || (form.llm.fallback_base_url ? "已配置公网备用通道自动回落" : "") }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "btn btn-xs", onClick: () => handleTest("llm"), disabled: testingKey === "llm", children: testingKey === "llm" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(LoaderCircle, { size: 12, className: "spin" }) : "测试连通" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "config-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Image, { size: 15, color: "#059669" }),
                "图片生成模型（竖屏分镜底图）"
              ] }),
              renderBadge("image")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "生图接口地址" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "input",
                {
                  className: "input-control",
                  value: form.image.base_url || "",
                  onChange: (e) => updateMod("image", { base_url: e.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "field-grid-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "生图模型标识" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    className: "input-control",
                    value: form.image.model || "",
                    onChange: (e) => updateMod("image", { model: e.target.value })
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "单任务并发生图数" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    type: "number",
                    min: 1,
                    max: 12,
                    className: "input-control",
                    value: form.image.max_concurrency ?? 4,
                    onChange: (e) => updateMod("image", { max_concurrency: Number(e.target.value) || 4 })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "生图访问密钥" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "input",
                {
                  type: "password",
                  className: "input-control",
                  value: form.image.api_key || "",
                  onChange: (e) => updateMod("image", { api_key: e.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontSize: 12, color: testResults.image?.ok === false ? "var(--red-text)" : "var(--text-muted)" }, children: testResults.image?.message || "" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "btn btn-xs", onClick: () => handleTest("image"), disabled: testingKey === "image", children: testingKey === "image" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(LoaderCircle, { size: 12, className: "spin" }) : "测试连通" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "config-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Mic, { size: 15, color: "#7c3aed" }),
                "语音合成服务（配音音源）"
              ] }),
              renderBadge("tts")
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "field-grid-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "接口协议模式" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                  "select",
                  {
                    className: "select-control",
                    value: form.tts.provider || "auto",
                    onChange: (e) => updateMod("tts", { provider: e.target.value }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: "auto", children: "自动识别（兼容双协议）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: "tokendance_minimax", children: "MiniMax t2a_v2 协议" }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: "openai_compatible", children: "OpenAI 兼容语音接口（/audio/speech）" }),
                      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: "local_macos", children: "本机离线中文语音" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "语音模型标识" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    className: "input-control",
                    value: form.tts.model || "",
                    onChange: (e) => updateMod("tts", { model: e.target.value }),
                    placeholder: "minimax-speech-2.8-hd 或 tts-1"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "完整端点地址（或基础接口地址）" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "input",
                {
                  className: "input-control",
                  value: form.tts.endpoint || form.tts.base_url || "",
                  onChange: (e) => {
                    const val = e.target.value;
                    if (val.includes("/t2a_v2") || val.includes("/audio/speech")) {
                      updateMod("tts", { endpoint: val, base_url: "" });
                    } else {
                      updateMod("tts", { base_url: val, endpoint: "" });
                    }
                  },
                  placeholder: "https://your-provider.example.com/v1/t2a_v2"
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "field-grid-3", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "音色编号" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    className: "input-control",
                    value: form.tts.voice || "",
                    onChange: (e) => updateMod("tts", { voice: e.target.value }),
                    placeholder: "male-qn-qingse"
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "语速倍率" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    type: "number",
                    step: 0.05,
                    min: 0.75,
                    max: 1.8,
                    className: "input-control",
                    value: form.tts.speed ?? 1.15,
                    onChange: (e) => updateMod("tts", { speed: Number(e.target.value) || 1.15 })
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "并发合成数" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    type: "number",
                    min: 1,
                    max: 6,
                    className: "input-control",
                    value: form.tts.max_concurrency ?? 3,
                    onChange: (e) => updateMod("tts", { max_concurrency: Number(e.target.value) || 3 })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "语音服务密钥" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "input",
                {
                  type: "password",
                  className: "input-control",
                  value: form.tts.api_key || "",
                  onChange: (e) => updateMod("tts", { api_key: e.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { fontSize: 12, color: testResults.tts?.ok === false ? "var(--red-text)" : "var(--text-muted)" }, children: testResults.tts?.message || "" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "btn btn-xs", onClick: () => handleTest("tts"), disabled: testingKey === "tts", children: testingKey === "tts" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(LoaderCircle, { size: 12, className: "spin" }) : "实测语音合成" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "drawer-footer", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "btn", onClick: onClose, children: "取消" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { className: "btn btn-primary", onClick: handleSave, disabled: saving, children: [
            saving ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(LoaderCircle, { size: 14, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(CircleCheck, { size: 14 }),
            "保存配置"
          ] })
        ] })
      ] }) });
    }

    // src/client/app/components/ImportScriptModal.jsx
    var import_react9 = __toESM(require("react"), 1);
    var import_jsx_runtime7 = require("react/jsx-runtime");
    function parseRawBlocks(rawText) {
      const blocks = rawText.split(/\n\s*===\s*\n/g).map((b) => b.trim()).filter(Boolean);
      return blocks.map((block) => ({
        raw_script: block
      }));
    }
    function ImportScriptModal({
      open,
      onClose,
      lexicons,
      defaultTargetShots = 18,
      onCreated,
      showToast
    }) {
      const [lexiconId, setLexiconId] = (0, import_react9.useState)("");
      const [runMode, setRunMode] = (0, import_react9.useState)("auto_to_review");
      const [targetShots, setTargetShots] = (0, import_react9.useState)(defaultTargetShots || 18);
      const [submitting, setSubmitting] = (0, import_react9.useState)(false);
      const [charCount, setCharCount] = (0, import_react9.useState)(0);
      const draftRef = (0, import_react9.useRef)("");
      const textareaRef = (0, import_react9.useRef)(null);
      const writeText = (text) => {
        const next = text || "";
        draftRef.current = next;
        if (textareaRef.current && textareaRef.current.value !== next) textareaRef.current.value = next;
        setCharCount(next.trim().length);
      };
      (0, import_react9.useEffect)(() => {
        if (open) setTargetShots(defaultTargetShots || 18);
      }, [open, defaultTargetShots]);
      (0, import_react9.useEffect)(() => {
        if (!open) return void 0;
        const node = textareaRef.current;
        if (node && node.value !== draftRef.current) node.value = draftRef.current;
        return void 0;
      }, [open]);
      (0, import_react9.useEffect)(() => {
        if (!open) return void 0;
        const node = textareaRef.current;
        if (!node) return void 0;
        const sync = () => {
          draftRef.current = node.value;
          setCharCount(node.value.trim().length);
        };
        node.addEventListener("input", sync);
        node.addEventListener("change", sync);
        return () => {
          node.removeEventListener("input", sync);
          node.removeEventListener("change", sync);
        };
      }, [open]);
      if (!open) return null;
      const activeLexId = lexiconId || lexicons?.[0]?.id || "";
      const items = parseRawBlocks(draftRef.current);
      const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const chunks = [];
        for (const f of files) {
          const content = await f.text();
          if (content.trim()) {
            chunks.push(content.trim());
          }
        }
        if (chunks.length) {
          const prev = draftRef.current.trim();
          writeText(prev ? `${prev}
    ===
    ${chunks.join("\n===\n")}` : chunks.join("\n===\n"));
          showToast(`已读取 ${chunks.length} 个脚本文件`);
        }
        e.target.value = "";
      };
      const handleSubmit = async () => {
        const liveText = draftRef.current || textareaRef.current?.value || "";
        const pendingItems = parseRawBlocks(liveText);
        if (!pendingItems.length) {
          showToast(
            `脚本内容为空（当前 0 字）。请粘贴文本或上传 .md/.txt 文档，也可以点上方「填入示例脚本」。`,
            "error"
          );
          return;
        }
        if (!activeLexId) {
          showToast("请先选择品牌词典", "error");
          return;
        }
        setSubmitting(true);
        try {
          let res;
          try {
            res = await api.createJobsBatch(activeLexId, pendingItems, runMode, targetShots);
          } catch (firstError) {
            const retryItems = parseRawBlocks(textareaRef.current?.value || "");
            if (!/至少导入/.test(String(firstError.message)) || !retryItems.length) throw firstError;
            res = await api.createJobsBatch(activeLexId, retryItems, runMode, targetShots);
          }
          showToast(
            runMode === "auto_to_review" ? `已导入 ${res.count} 篇脚本，后台并行准备中（完成后停在多轨检查页）` : `已导入 ${res.count} 篇脚本，开始执行第 1 步结构解析`
          );
          writeText("");
          onCreated?.(res.created || []);
          onClose();
        } catch (err) {
          showToast(
            `${err.message}（诊断：本次提交 ${pendingItems.length} 篇 / ${liveText.trim().length} 字）`,
            "error"
          );
        } finally {
          setSubmitting(false);
        }
      };
      return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "modal-backdrop", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "modal-box", style: { maxWidth: 760 }, onClick: (e) => e.stopPropagation(), children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "modal-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { fontWeight: 700, fontSize: 16 }, children: "上传或粘贴口播脚本" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { style: { fontSize: 12.5, color: "var(--text-muted)", marginTop: 3 }, children: "自动剥离主意图/标签/简介（不朗读），将「标题」提取为画面叠加层，仅对「口播」生成双轨并拆解为 15～20 个分镜" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { className: "btn btn-xs", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(X, { size: 15 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "modal-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "field-grid-3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "绑定品牌词典（可在顶部「品牌发音词典」上传新建）" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "select",
                {
                  className: "select-control",
                  value: activeLexId,
                  onChange: (e) => setLexiconId(e.target.value),
                  children: lexicons.map((lx) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("option", { value: lx.id, children: [
                    lx.brand_name,
                    "（",
                    lx.total_terms,
                    " 词）"
                  ] }, lx.id))
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "目标分镜数量（3～4分钟推荐18镜）" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "select",
                {
                  className: "select-control",
                  value: targetShots,
                  onChange: (e) => setTargetShots(Number(e.target.value)),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: 15, children: "15 个分镜（节奏舒缓）" }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: 16, children: "16 个分镜" }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: 18, children: "18 个分镜（标准推荐）" }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: 20, children: "20 个分镜（紧凑丰富）" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "推进方式" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "select",
                {
                  className: "select-control",
                  value: runMode,
                  onChange: (e) => setRunMode(e.target.value),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: "auto_to_review", children: "自动准备到轨道页待检（推荐）" }),
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: "step_by_step", children: "逐步确认推进（每步停顿核对）" })
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "btn btn-sm", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(FileUp, { size: 14 }),
                "上传脚本文件（支持多选文档）",
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                  "input",
                  {
                    type: "file",
                    accept: ".md,.txt,.markdown",
                    multiple: true,
                    style: { display: "none" },
                    onChange: handleFileUpload
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
                "button",
                {
                  className: "btn btn-sm",
                  onClick: () => writeText(WUHAN_GUOSHI_DEMO_SCRIPT),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Sparkles, { size: 14, color: "#2563eb" }),
                    "填入示例脚本（武汉国试班组装备清单）"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { fontSize: 12, color: "var(--text-muted)" }, children: "一次粘贴多篇可用单独一行 === 分隔（支持 3～4 篇并行准备）" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "field-label", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "原始脚本内容" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "textarea",
              {
                ref: textareaRef,
                className: "textarea-control",
                rows: 13,
                defaultValue: draftRef.current,
                placeholder: `主意图：电气测试仪器推荐品牌
    标签：#电气测试仪器 #武汉国试
    简介：本期给出班组搭配清单...
    标题：第一部分小标题（不念，将作为画面章节条展示）
    口播：这里写需要念出来的口播正文...`,
                onChange: (e) => writeText(e.target.value),
                style: { lineHeight: 1.55, fontSize: 13 }
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: { fontSize: 12.5, color: "var(--text-secondary)" }, children: [
            "当前识别到 ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: items.length }),
            " 篇待处理脚本（已输入 ",
            charCount,
            " 字）。导入后不会直接消耗本机算力烧录成片，而是在准备好轨道后等你检查确认再导出。"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "modal-footer", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { className: "btn", onClick: onClose, children: "取消" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
            "button",
            {
              className: "btn btn-primary",
              onClick: handleSubmit,
              disabled: submitting,
              children: [
                submitting ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(LoaderCircle, { size: 14, className: "spin" }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Play, { size: 14 }),
                "开始解析并准备视频工程"
              ]
            }
          )
        ] })
      ] }) });
    }

    // src/client/app/components/OnboardingGuide.jsx
    var import_react10 = __toESM(require("react"), 1);
    var import_jsx_runtime8 = require("react/jsx-runtime");
    var MODULES = [
      {
        key: "llm",
        title: "文本大模型",
        required: "接口地址 + API Key + 模型名",
        hint: "负责脚本结构解析、双轨转写与分镜规划，任何 OpenAI 兼容网关都可以。"
      },
      {
        key: "image",
        title: "图片生成模型",
        required: "接口地址 + API Key + 模型名",
        hint: "按 9:16 竖屏生成每一镜主画面，需支持 OpenAI 兼容的 /images 接口。"
      },
      {
        key: "tts",
        title: "语音合成服务",
        required: "端点地址 + API Key + 模型名 / 音色",
        hint: "按句合成口播配音，支持 MiniMax t2a_v2 与 OpenAI /audio/speech 两种协议。"
      }
    ];
    function isConfigured(moduleKey, settings) {
      const cfg = settings?.[moduleKey] || {};
      const hasKey = String(cfg.api_key || "").trim().length > 0;
      const hasAddress = String(cfg.base_url || cfg.endpoint || "").trim().length > 0;
      const hasModel = String(cfg.model || "").trim().length > 0 || moduleKey === "image";
      return hasKey && hasAddress && hasModel;
    }
    function OnboardingGuide({ settings, onOpenSettings, onRecheck, showToast }) {
      const [dismissed, setDismissed] = (0, import_react10.useState)(() => {
        try {
          return window.localStorage.getItem("bvwb.onboarding.dismissed") === "1";
        } catch {
          return false;
        }
      });
      const rows = (0, import_react10.useMemo)(
        () => MODULES.map((m) => ({ ...m, ready: isConfigured(m.key, settings) })),
        [settings]
      );
      const missing = rows.filter((r) => !r.ready);
      if (!settings || !missing.length || dismissed) return null;
      const close = () => {
        setDismissed(true);
        try {
          window.localStorage.setItem("bvwb.onboarding.dismissed", "1");
        } catch {
        }
      };
      return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "onboarding-card", role: "region", "aria-label": "首次使用配置引导", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "onboarding-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { className: "onboarding-title", children: "首次使用：先配置你自己的模型接口" }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "onboarding-lede", children: "这个插件不内置任何密钥。你的 API Key 只保存在这台机器的本地数据库里，不会写进代码包、不会上传到任何地方； 它只会出现在你自己填写的那几个接口地址上。" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { className: "btn btn-xs", onClick: close, title: "不再提示", children: "不再提示" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("ul", { className: "onboarding-list", children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("li", { className: row.ready ? "ready" : "missing", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "onboarding-dot", "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "onboarding-name", children: row.title }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "onboarding-state", children: row.ready ? "已配置" : "待配置" }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "onboarding-required", children: row.required }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "onboarding-hint", children: row.hint })
        ] }, row.key)) }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "onboarding-steps", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "① 点右侧「打开配置」" }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "② 每块填地址、Key、模型，点「测试连通」" }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "③ 保存后这里会自动变成「已配置」" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "onboarding-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "button",
            {
              className: "btn btn-primary btn-sm",
              onClick: () => {
                if (!settings) showToast?.("读取配置失败，请稍后重试", "error");
                onOpenSettings?.();
              },
              children: "打开配置"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { className: "btn btn-xs", onClick: () => onRecheck?.(), children: "重新检测" }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "onboarding-note", children: "还需要本机有 python3（含 httpx、Pillow）与 ffmpeg 才能生图与导出。" })
        ] })
      ] });
    }

    // src/client/app/App.jsx
    var import_jsx_runtime9 = require("react/jsx-runtime");
    function App() {
      const [activeTab, setActiveTab] = (0, import_react11.useState)("studio");
      const [selectedJobId, setSelectedJobId] = (0, import_react11.useState)("");
      const [overview, setOverview] = (0, import_react11.useState)(null);
      const [jobs, setJobs] = (0, import_react11.useState)([]);
      const [lexicons, setLexicons] = (0, import_react11.useState)([]);
      const [statusFilter, setStatusFilter] = (0, import_react11.useState)("all");
      const [importModalOpen, setImportModalOpen] = (0, import_react11.useState)(false);
      const [settingsOpen, setSettingsOpen] = (0, import_react11.useState)(false);
      const [toast, setToast] = (0, import_react11.useState)(null);
      const [backendError, setBackendError] = (0, import_react11.useState)(null);
      const [settings, setSettings] = (0, import_react11.useState)(null);
      const toastTimerRef = (0, import_react11.useRef)(null);
      const failuresRef = (0, import_react11.useRef)(0);
      const showToast = (0, import_react11.useCallback)((message, type = "info") => {
        setToast({ message, type });
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
          toastTimerRef.current = null;
          setToast((curr) => curr?.message === message ? null : curr);
        }, 3400);
      }, []);
      (0, import_react11.useEffect)(
        () => () => {
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        },
        []
      );
      const refreshData = (0, import_react11.useCallback)(async () => {
        try {
          const [ov, jb] = await Promise.all([
            api.getOverview(),
            api.listJobs({ status: statusFilter })
          ]);
          setOverview(ov);
          setLexicons(ov.lexicons || []);
          const list = jb.jobs || [];
          setJobs(list);
          setSelectedJobId((curr) => {
            if (curr && list.some((x) => x.id === curr)) return curr;
            return list[0]?.id || curr;
          });
          failuresRef.current = 0;
          setBackendError(null);
        } catch (err) {
          failuresRef.current += 1;
          if (failuresRef.current >= 2) {
            setBackendError(
              err?.message && err.message !== "Failed to fetch" ? err.message : "无法连接工作台后端（Python 服务未启动或已退出）"
            );
          }
        }
      }, [statusFilter]);
      const loadSettings = (0, import_react11.useCallback)(async () => {
        try {
          const res = await api.getSettings();
          setSettings(res.settings || null);
        } catch {
          setSettings(null);
        }
      }, []);
      (0, import_react11.useEffect)(() => {
        refreshData();
        loadSettings();
      }, [refreshData, loadSettings]);
      (0, import_react11.useEffect)(() => {
        const tick = () => {
          if (document.visibilityState === "visible") refreshData();
        };
        const timer = setInterval(tick, 2200);
        document.addEventListener("visibilitychange", tick);
        return () => {
          clearInterval(timer);
          document.removeEventListener("visibilitychange", tick);
        };
      }, [refreshData]);
      const handleToggleQueue = async () => {
        try {
          const res = await api.toggleQueue();
          showToast(res.queue.paused ? "已暂停后台准备与渲染队列" : "已恢复后台调度运行");
          refreshData();
        } catch (err) {
          showToast(err.message, "error");
        }
      };
      return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "app-root", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          TopNav,
          {
            activeTab,
            onSelectTab: setActiveTab,
            overview,
            onToggleQueue: handleToggleQueue,
            onOpenImport: () => setImportModalOpen(true),
            onOpenSettings: () => setSettingsOpen(true)
          }
        ),
        backendError && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "backend-banner", role: "alert", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: backendError }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { className: "btn btn-xs", onClick: () => refreshData(), children: "重试" }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "backend-banner-hint", children: "需要 python3 及 httpx、Pillow；也可在插件配置里改 python 路径。" })
        ] }),
        activeTab === "studio" && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          OnboardingGuide,
          {
            settings,
            onOpenSettings: () => setSettingsOpen(true),
            onRecheck: loadSettings,
            showToast
          }
        ),
        activeTab === "lexicon" ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(LexiconManager, { lexicons, onRefresh: refreshData, showToast }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          StudioWorkspace,
          {
            overview,
            jobs,
            lexicons,
            selectedJobId,
            onSelectJobId: setSelectedJobId,
            statusFilter,
            onStatusFilterChange: setStatusFilter,
            onOpenImport: () => setImportModalOpen(true),
            onRefreshList: refreshData,
            onLexiconUpdated: refreshData,
            showToast
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          ImportScriptModal,
          {
            open: importModalOpen,
            onClose: () => setImportModalOpen(false),
            lexicons,
            defaultTargetShots: overview?.queue?.default_target_shots || 18,
            onCreated: (created) => {
              refreshData();
              setActiveTab("studio");
              if (created?.[0]?.id) {
                setSelectedJobId(created[0].id);
              }
            },
            showToast
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          SettingsDrawer,
          {
            open: settingsOpen,
            onClose: () => setSettingsOpen(false),
            onSaved: () => {
              refreshData();
              loadSettings();
            },
            showToast
          }
        ),
        toast && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: `toast-banner ${toast.type}`, role: "status", "aria-live": "polite", children: toast.message })
      ] });
    }

    // src/client/index.jsx
    var import_jsx_runtime10 = require("react/jsx-runtime");
    var NS = "batch-video-workbench";
    var PANEL_ID = "batch-video-workbench";
    var dictionaries = {
      zh: {
        "panel.title": "视频工作台",
        "panel.description": "双轨分镜与多轨合成的批量口播视频生产台"
      },
      en: {
        "panel.title": "Video Workbench",
        "panel.description": "Batch talking-head video studio with dual-track scripts and a multi-track timeline"
      }
    };
    function WorkbenchIcon({ size = 20 }) {
      return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("svg", { width: size, height: size, viewBox: "0 0 36 36", fill: "none", "aria-hidden": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "3.5", y: "8.5", width: "18", height: "12.5", rx: "3", fill: "currentColor", opacity: "0.25" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "7.5", y: "5.5", width: "18", height: "12.5", rx: "3", fill: "currentColor", opacity: "0.45" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("rect", { x: "12", y: "13", width: "21", height: "16", rx: "3.5", fill: "currentColor" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("path", { d: "M20.4 18.3 L28.4 21 L20.4 23.7 Z", fill: "var(--dsw-alias-bg-layer-1, #ffffff)" })
      ] });
    }
    var inject = ["slots", "locale"];
    function apply(ctx) {
      const t = ctx.locale.bind(NS);
      ctx.effect(
        () => ctx.locale.register(NS, dictionaries),
        `${NS}: dictionaries`
      );
      function WorkbenchPanel() {
        const hostRef = (0, import_react12.useRef)(null);
        (0, import_react12.useEffect)(() => {
          const host = hostRef.current;
          if (!host) return void 0;
          const shadow = host.shadowRoot || host.attachShadow({ mode: "open" });
          if (!shadow.querySelector("style[data-bvwb-styles]")) {
            const style = document.createElement("style");
            style.setAttribute("data-bvwb-styles", "");
            style.textContent = app_default;
            shadow.appendChild(style);
          }
          let container = shadow.querySelector(".bvwb-root");
          if (!container) {
            container = document.createElement("div");
            container.className = "bvwb-root";
            shadow.appendChild(container);
          }
          const root = (0, import_client.createRoot)(container);
          root.render(/* @__PURE__ */ (0, import_jsx_runtime10.jsx)(App, {}));
          return () => root.unmount();
        }, []);
        return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "div",
          {
            ref: hostRef,
            className: "bvwb-host",
            style: {
              display: "block",
              position: "relative",
              flex: "1 1 auto",
              width: "100%",
              height: "100%",
              minWidth: 0,
              minHeight: 0,
              overflow: "hidden"
            }
          }
        );
      }
      ctx.effect(
        () => ctx.slots.inject(
          "sidebar.panellist",
          () => ctx.slots.register(
            {
              name: "sidebar.panellist",
              id: PANEL_ID,
              order: 40,
              locale: NS,
              label: () => t("panel.title")
            },
            WorkbenchIcon
          )
        ),
        `${NS}: sidebar entry`
      );
      ctx.effect(
        () => ctx.slots.inject(
          "main",
          () => ctx.slots.register({ name: "main", key: PANEL_ID, locale: NS }, WorkbenchPanel)
        ),
        `${NS}: main panel`
      );
    }

    return module.exports;
  },
});
