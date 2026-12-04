/**
 * 口播视频智造台 —— DSH Web 客户端插件入口。
 *
 * 由 tools/build-client.mjs 打包成 lib/client.js（lazy-CJS 工厂格式），
 * 宿主从 /plugins/batch-video-workbench/client.js 取用。
 *
 * 界面沿用工作台原有的 React 组件树，但挂进 Shadow DOM：
 * 工作台自带 1600+ 行全局样式（含 `*`、`.modal-backdrop` 这类通配选择器），
 * 直接注入文档会污染 Harness 外壳，Shadow DOM 是最干净的隔离层。
 */
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import cssText from './app/index.css';
import App from './app/App.jsx';

/** 本地化命名空间，也是词典、面板 id 与侧栏条目的共同标识。 */
const NS = 'batch-video-workbench';

/** 中央面板的 key，与侧栏图标 id 一致，点击侧栏条目即可切到该面板。 */
const PANEL_ID = 'batch-video-workbench';

const dictionaries = {
  zh: {
    'panel.title': '视频工作台',
    'panel.description': '双轨分镜与多轨合成的批量口播视频生产台',
  },
  en: {
    'panel.title': 'Video Workbench',
    'panel.description': 'Batch talking-head video studio with dual-track scripts and a multi-track timeline',
  },
};

/** 侧栏条目图标：沿用包内 icon.svg 的构图，按插槽给的尺寸重绘。
 *  卡片用 currentColor 跟随侧栏文字色（选中/悬停也一致），只有播放三角保留品牌蓝。 */
function WorkbenchIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="3.5" y="8.5" width="18" height="12.5" rx="3" fill="currentColor" opacity="0.25" />
      <rect x="7.5" y="5.5" width="18" height="12.5" rx="3" fill="currentColor" opacity="0.45" />
      <rect x="12" y="13" width="21" height="16" rx="3.5" fill="currentColor" />
      <path d="M20.4 18.3 L28.4 21 L20.4 23.7 Z" fill="var(--dsw-alias-bg-layer-1, #ffffff)" />
    </svg>
  );
}

export const inject = ['slots', 'locale'];

export function apply(ctx) {
  const t = ctx.locale.bind(NS);

  ctx.effect(
    () => ctx.locale.register(NS, dictionaries),
    `${NS}: dictionaries`,
  );

  /**
   * 中央面板：把工作台整棵树装进 shadow root。
   *
   * 样式表只注入一次；React 根在 effect 里创建、卸载时销毁，
   * 因此反复切换面板不会叠出第二个实例。
   */
  function WorkbenchPanel() {
    const hostRef = useRef(null);

    useEffect(() => {
      const host = hostRef.current;
      if (!host) return undefined;

      const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });

      if (!shadow.querySelector('style[data-bvwb-styles]')) {
        const style = document.createElement('style');
        style.setAttribute('data-bvwb-styles', '');
        style.textContent = cssText;
        shadow.appendChild(style);
      }

      let container = shadow.querySelector('.bvwb-root');
      if (!container) {
        container = document.createElement('div');
        container.className = 'bvwb-root';
        shadow.appendChild(container);
      }

      const root = createRoot(container);
      root.render(<App />);
      return () => root.unmount();
    }, []);

    // 宿主元素在 light DOM，shadow 里的样式表管不到它，高度必须内联；
    // 否则主面板的 flex 子项按内容撑高，长列表会被外框裁掉而无法滚动。
    return (
      <div
        ref={hostRef}
        className="bvwb-host"
        style={{
          display: 'block',
          position: 'relative',
          flex: '1 1 auto',
          width: '100%',
          height: '100%',
          minWidth: 0,
          minHeight: 0,
          overflow: 'hidden',
        }}
      />
    );
  }

  ctx.effect(
    () =>
      ctx.slots.inject('sidebar.panellist', () =>
        ctx.slots.register(
          {
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 40,
            locale: NS,
            label: () => t('panel.title'),
          },
          WorkbenchIcon,
        ),
      ),
    `${NS}: sidebar entry`,
  );

  ctx.effect(
    () =>
      ctx.slots.inject('main', () =>
        ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS }, WorkbenchPanel),
      ),
    `${NS}: main panel`,
  );
}
