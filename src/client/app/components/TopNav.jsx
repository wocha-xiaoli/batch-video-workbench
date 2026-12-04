import React from 'react';
import { Clapperboard, Pause, Play, Plus, SlidersHorizontal } from 'lucide-react';

export default function TopNav({
  activeTab,
  onSelectTab,
  overview,
  onToggleQueue,
  onOpenImport,
  onOpenSettings,
}) {
  const queueInfo = overview?.queue || {};
  const stats = overview?.stats || { preparing: 0, review: 0, rendering: 0, completed: 0 };
  const paused = Boolean(queueInfo.paused);
  const prepActive = (queueInfo.active_prep_ids || []).length;
  const prepMax = queueInfo.prep_concurrency || 3;
  const renActive = (queueInfo.active_render_ids || []).length;

  return (
    <header className="top-nav">
      <div className="brand-group">
        <div className="brand-logo" onClick={() => onSelectTab('studio')}>
          <span className="brand-mark">
            <Clapperboard size={16} />
          </span>
          <span>口播视频智造台</span>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-tab ${activeTab === 'studio' ? 'active' : ''}`}
            onClick={() => onSelectTab('studio')}
          >
            视频制作台
            {stats.review > 0 && (
              <span className="badge badge-blue" style={{ padding: '1px 6px', fontSize: 11 }}>
                {stats.review} 待检
              </span>
            )}
          </button>
          <button
            className={`nav-tab ${activeTab === 'lexicon' ? 'active' : ''}`}
            onClick={() => onSelectTab('lexicon')}
          >
            品牌发音词典
          </button>
          <button className="nav-tab" onClick={onOpenSettings}>
            <SlidersHorizontal size={14} />
            接口与并发配置
          </button>
        </nav>
      </div>

      <div className="nav-actions">
        <div className={`status-pill ${paused ? 'paused' : ''}`}>
          <span className="pulse-dot" />
          <span>
            {paused
              ? '调度已暂停'
              : `准备池 ${prepActive}/${prepMax} 并行 · 导出通道 ${renActive > 0 ? '合成中' : '就绪'}`}
          </span>
        </div>

        <button className="btn btn-sm" onClick={onToggleQueue}>
          {paused ? <Play size={13} /> : <Pause size={13} />}
          {paused ? '恢复调度' : '暂停调度'}
        </button>

        <button className="btn btn-primary btn-sm" onClick={onOpenImport}>
          <Plus size={15} />
          新建 / 导入脚本
        </button>
      </div>
    </header>
  );
}
