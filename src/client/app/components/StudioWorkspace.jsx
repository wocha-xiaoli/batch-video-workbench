import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpToLine,
  Check,
  Download,
  Film,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api } from '../api';
import { WUHAN_GUOSHI_DEMO_SCRIPT } from '../demoScript';
import {
  StepDualTrackPanel,
  StepExportPanel,
  StepParsePanel,
  StepStoryboardPanel,
} from './StepStagesView';
import TimelineComposer from './TimelineComposer';

const STAGE_TABS = [
  { key: 'parse', stepNum: '①', label: '脚本结构解析', stepField: 'parse' },
  { key: 'dual_track', stepNum: '②', label: '配音与字幕双轨', stepField: 'dual_track' },
  { key: 'storyboard', stepNum: '③', label: '分镜拆解与生图', stepField: 'storyboard' },
  { key: 'broll', stepNum: '④', label: '多轨组装与检查', stepField: 'broll' },
  { key: 'render', stepNum: '⑤', label: '确认无误导出', stepField: 'render' },
];

function getStatusBadge(job) {
  switch (job.status) {
    case 'ready_to_review':
    case 'needs_review':
      return { text: '待检查轨道', cls: 'badge-blue' };
    case 'completed':
      return { text: job.timeline_dirty ? '待更新导出' : '已导出成片', cls: job.timeline_dirty ? 'badge-amber' : 'badge-green' };
    case 'rendering':
    case 'render_queued':
      return { text: '合成导出中', cls: 'badge-purple' };
    case 'paused_step':
      return { text: '待确认下一步', cls: 'badge-amber' };
    case 'failed':
      return { text: '执行异常', cls: 'badge-red' };
    case 'running':
      return { text: '并行准备中', cls: 'badge-blue' };
    default:
      return { text: '排队等待', cls: 'badge-gray' };
  }
}

function inferInitialStage(job) {
  if (!job) return 'parse';
  if (job.status === 'completed' || job.status === 'rendering' || job.status === 'render_queued') {
    return 'render';
  }
  if (job.status === 'ready_to_review' || job.steps?.broll === 'done' || (job.storyboard || []).length > 0) {
    return 'broll';
  }
  if (job.steps?.dual_track === 'done') return 'dual_track';
  return 'parse';
}

export default function StudioWorkspace({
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
  showToast,
}) {
  const [jobDetail, setJobDetail] = useState(null);
  const [loadingJob, setLoadingJob] = useState(false);
  const [activeStage, setActiveStage] = useState('broll');
  const [creatingDemo, setCreatingDemo] = useState(false);

  const activeId = selectedJobId || jobs?.[0]?.id || '';

  const loadDetail = useCallback(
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
        if (!silent) showToast(err.message, 'error');
      } finally {
        if (!silent) setLoadingJob(false);
      }
    },
    [activeId, showToast]
  );

  // 切换选中任务时载入详情并定位最合适的步骤页
  useEffect(() => {
    if (activeId) {
      loadDetail(false, true);
    } else {
      setJobDetail(null);
    }
  }, [activeId]);

  // 任务执行期间自动刷新当前任务详情
  useEffect(() => {
    if (!jobDetail) return;
    const busy = ['queued', 'running', 'render_queued', 'rendering'].includes(jobDetail.status);
    if (!busy) return;
    const timer = setInterval(async () => {
      // 面板不可见时不再拉取详情，避免后台标签页长期空转。
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      try {
        const res = await api.getJob(jobDetail.id);
        const prevStatus = jobDetail.status;
        setJobDetail(res.job);
        if (prevStatus === 'running' && res.job.status === 'ready_to_review') {
          setActiveStage('broll');
          showToast(`「${res.job.title}」多轨组装已完成，现在可播放检查或局部微调！`);
          onRefreshList?.();
        } else if (
          (prevStatus === 'rendering' || prevStatus === 'render_queued') &&
          res.job.status === 'completed'
        ) {
          setActiveStage('render');
          showToast(`「${res.job.title}」高清竖屏成片已导出就绪！`);
          onRefreshList?.();
        }
      } catch {
        // 静默忽略网络瞬断
      }
    }, 1800);
    return () => clearInterval(timer);
  }, [jobDetail?.id, jobDetail?.status]);

  const handleDeleteJob = async (e, id) => {
    e.stopPropagation();
    try {
      await api.deleteJob(id);
      showToast('已删除该视频任务');
      if (id === activeId) {
        onSelectJobId('');
      }
      onRefreshList?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePrioritizeJob = async (e, id) => {
    e.stopPropagation();
    try {
      await api.prioritizeJob(id);
      showToast('已提升任务优先级');
      onRefreshList?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleQuickStartDemo = async () => {
    const lexId = lexicons?.[0]?.id;
    if (!lexId) {
      showToast('未找到品牌词典', 'error');
      return;
    }
    setCreatingDemo(true);
    try {
      const res = await api.createJobsBatch(
        lexId,
        [{ raw_script: WUHAN_GUOSHI_DEMO_SCRIPT }],
        'auto_to_review',
        18
      );
      const first = res.created?.[0];
      showToast('已导入武汉国试示例脚本，后台开始解析、双轨转换与 18 镜组装...');
      await onRefreshList?.();
      if (first) {
        onSelectJobId(first.id);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCreatingDemo(false);
    }
  };

  const stats = overview?.stats || { total: 0, preparing: 0, review: 0, completed: 0 };

  return (
    <div className="studio-layout">
      {/* 左侧：多任务并行列表 */}
      <aside className="studio-sidebar">
        <div className="sidebar-head">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <strong style={{ fontSize: 13.5 }}>视频任务池 ({stats.total})</strong>
            <div style={{ display: 'flex', gap: 5 }}>
              {stats.completed > 0 && (
                <button
                  className="btn btn-xs"
                  title="打包下载全部已导出成片"
                  onClick={() => api.downloadBatchZip().catch((err) => showToast(err.message, 'error'))}
                >
                  <Download size={12} />
                  打包
                </button>
              )}
              <button className="btn btn-primary btn-xs" onClick={onOpenImport}>
                <Plus size={12} />
                导入
              </button>
            </div>
          </div>

          <div className="sidebar-filter-pills">
            {[
              { k: 'all', label: `全部 ${stats.total}` },
              { k: 'preparing', label: `准备 ${stats.preparing}` },
              { k: 'review', label: `待检 ${stats.review}` },
              { k: 'completed', label: `成片 ${stats.completed}` },
            ].map((f) => (
              <button
                key={f.k}
                className={`mini-pill ${statusFilter === f.k ? 'active' : ''}`}
                onClick={() => onStatusFilterChange(f.k)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-job-list">
          {jobs.length === 0 ? (
            <div style={{ padding: '28px 14px', textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
              暂无匹配任务，点击右上角导入脚本
            </div>
          ) : (
            jobs.map((j) => {
              const selected = j.id === activeId;
              const badge = getStatusBadge(j);
              const doneSteps = Object.values(j.steps || {}).filter((v) => v === 'done').length;
              const pct = Math.round((doneSteps / 6) * 100);

              return (
                <div
                  key={j.id}
                  className={`job-card-item ${selected ? 'selected' : ''}`}
                  onClick={() => onSelectJobId(j.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span className="job-seq">#{String(j.seq_no).padStart(3, '0')}</span>
                    <span className={`badge ${badge.cls}`} style={{ fontSize: 11, padding: '2px 6px' }}>
                      {badge.text}
                    </span>
                  </div>
                  <div className="job-item-title" title={j.title}>
                    {j.title}
                  </div>
                  <div className="job-mini-progress">
                    <div style={{ width: `${pct}%` }} />
                  </div>
                  <div className="job-item-foot">
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {j.progress_text}
                    </span>
                    <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
                      {j.status === 'queued' && (
                        <button className="icon-ghost-btn" title="置顶优先" onClick={(e) => handlePrioritizeJob(e, j.id)}>
                          <ArrowUpToLine size={12} />
                        </button>
                      )}
                      <button className="icon-ghost-btn" title="移除任务" onClick={(e) => handleDeleteJob(e, j.id)}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* 右侧：五步可控视频工作台 */}
      <main className="studio-main">
        {!activeId ? (
          <div className="empty-studio-hero">
            <div style={{ maxWidth: 520, textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>
                口播脚本 → 双轨编译 → 15～20分镜 → 多轨组装与成片导出
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 22 }}>
                上传文档或粘贴脚本后，系统会自动分离<strong>「需要念的口播」</strong>与<strong>「放画面上的章节小标题」</strong>，
                生成<strong>配音读法与画面字幕两套文稿</strong>，拆解为 15～20 个分镜，并由文本大模型添加重点参数卡片组装到多轨道时间轴供你检查、单镜重绘或重配语音，最后确认导出。
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button className="btn btn-primary" onClick={onOpenImport}>
                  <Plus size={15} />
                  上传或粘贴口播脚本
                </button>
                <button className="btn" onClick={handleQuickStartDemo} disabled={creatingDemo}>
                  {creatingDemo ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} color="#2563eb" />}
                  一键载入武汉国试示例脚本体验
                </button>
              </div>
            </div>
          </div>
        ) : loadingJob && !jobDetail ? (
          <div className="empty-studio-hero">
            <Loader2 size={26} className="spin" color="#2563eb" />
          </div>
        ) : jobDetail ? (
          <>
            {/* 右侧顶栏：当前任务信息 + 五步工作流切换条 */}
            <div className="studio-stage-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <span style={{ fontWeight: 700, color: 'var(--blue-primary)' }}>
                  #{String(jobDetail.seq_no).padStart(3, '0')}
                </span>
                <strong
                  style={{
                    fontSize: 15,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 280,
                  }}
                  title={jobDetail.title}
                >
                  {jobDetail.title}
                </strong>
                {jobDetail.status === 'failed' && (
                  <button
                    className="btn btn-xs btn-danger-outline"
                    onClick={() =>
                      api
                        .retryJob(jobDetail.id, jobDetail.current_step || 'parse')
                        .then(() => loadDetail(true))
                        .catch((err) => showToast(err.message || '重试失败', 'error'))
                    }
                  >
                    <RefreshCw size={11} />
                    从失败步重试
                  </button>
                )}
              </div>

              {/* 五步导航器 */}
              <div className="stage-stepper">
                {STAGE_TABS.map((st) => {
                  const stState = jobDetail.steps?.[st.stepField] || 'pending';
                  const isCurrent = activeStage === st.key;
                  return (
                    <button
                      key={st.key}
                      className={`stepper-btn ${isCurrent ? 'active' : ''} state-${stState}`}
                      onClick={() => setActiveStage(st.key)}
                    >
                      <span className="stepper-icon">
                        {stState === 'done' ? (
                          <Check size={11} />
                        ) : stState === 'running' ? (
                          <Loader2 size={11} className="spin" />
                        ) : stState === 'error' ? (
                          <AlertCircle size={11} />
                        ) : (
                          st.stepNum
                        )}
                      </span>
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {jobDetail.has_video && (
                  <a className="btn btn-xs" style={{ textDecoration: 'none' }} href={jobDetail.download_url}>
                    <Download size={12} />
                    下载成片
                  </a>
                )}
                <button
                  className="btn btn-primary btn-xs"
                  onClick={() => setActiveStage('render')}
                >
                  <Film size={12} />
                  去导出
                </button>
              </div>
            </div>

            {/* 对应步骤工作面 */}
            <div className="studio-stage-content">
              {activeStage === 'parse' && (
                <StepParsePanel
                  job={jobDetail}
                  onReload={loadDetail}
                  onGoStage={setActiveStage}
                  showToast={showToast}
                />
              )}
              {activeStage === 'dual_track' && (
                <StepDualTrackPanel
                  job={jobDetail}
                  onReload={loadDetail}
                  onGoStage={setActiveStage}
                  onLexiconUpdated={onLexiconUpdated}
                  showToast={showToast}
                />
              )}
              {activeStage === 'storyboard' && (
                <StepStoryboardPanel
                  job={jobDetail}
                  onReload={loadDetail}
                  onGoStage={setActiveStage}
                  showToast={showToast}
                />
              )}
              {activeStage === 'broll' && (
                <TimelineComposer
                  job={jobDetail}
                  onJobUpdated={(nextJob) => {
                    setJobDetail(nextJob);
                    onRefreshList?.();
                  }}
                  onReload={loadDetail}
                  onGoExport={() => setActiveStage('render')}
                  onLexiconUpdated={onLexiconUpdated}
                  showToast={showToast}
                />
              )}
              {activeStage === 'render' && (
                <StepExportPanel
                  job={jobDetail}
                  onReload={loadDetail}
                  onGoStage={setActiveStage}
                  showToast={showToast}
                />
              )}
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
