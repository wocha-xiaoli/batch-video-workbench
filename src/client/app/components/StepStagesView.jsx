import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookPlus,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Film,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { api } from '../api';

function formatDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec || 0)));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m}分${String(r).padStart(2, '0')}秒` : `${r}秒`;
}

// ==================== 步骤 ①：脚本结构解析面板 ====================

export function StepParsePanel({ job, onReload, onGoStage, showToast }) {
  const [docForm, setDocForm] = useState({ meta: { intent: '', tags: [], summary: '' }, sections: [] });
  const [targetShots, setTargetShots] = useState(job.target_shot_count || 18);
  const [showRaw, setShowRaw] = useState(false);
  const [rawText, setRawText] = useState(job.raw_script || '');
  const [saving, setSaving] = useState(false);
  const [reparsing, setReparsing] = useState(false);

  useEffect(() => {
    const pd = job.parsed_doc || {};
    setDocForm({
      meta: {
        intent: pd.meta?.intent || job.title || '',
        tags: pd.meta?.tags || [],
        summary: pd.meta?.summary || '',
      },
      sections: (pd.sections || []).map((s, i) => ({
        section_id: s.section_id || `sec_${String(i + 1).padStart(2, '0')}`,
        index: i + 1,
        heading: s.heading || '',
        narration: s.narration || '',
      })),
    });
    setTargetShots(job.target_shot_count || 18);
    setRawText(job.raw_script || '');
  }, [job.id, job.updated_at]);

  const totalChars = docForm.sections.reduce((acc, s) => acc + (s.narration || '').length, 0);

  const updateSection = (idx, field, val) => {
    setDocForm((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === idx ? { ...s, [field]: val } : s)),
    }));
  };

  const addSection = () => {
    setDocForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          section_id: `sec_${String(prev.sections.length + 1).padStart(2, '0')}`,
          index: prev.sections.length + 1,
          heading: '新增章节小标题',
          narration: '',
        },
      ],
    }));
  };

  const removeSection = (idx) => {
    if (docForm.sections.length <= 1) {
      showToast('至少需要保留一个口播章节', 'error');
      return;
    }
    setDocForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  };

  const handleLlmReparse = async () => {
    setReparsing(true);
    try {
      await api.saveParsedDoc(job.id, {
        raw_script: rawText,
        reparse_with_llm: true,
      });
      showToast('已通过文本大模型重新解析文稿结构');
      await onReload(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setReparsing(false);
    }
  };

  const handleSaveAndBuildDual = async (autoToReview = false) => {
    if (totalChars === 0) {
      showToast('口播正文不能为空', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.saveParsedDoc(job.id, {
        title: docForm.meta.intent || job.title,
        raw_script: rawText,
        target_shot_count: targetShots,
        parsed_doc: docForm,
      });
      await api.advanceJob(job.id, {
        from_step: 'dual_track',
        target_step: autoToReview ? 'broll' : 'dual_track',
        target_shot_count: targetShots,
      });
      showToast(autoToReview ? '已保存结构，后台开始重新生成双轨、分镜与时间轴' : '已保存结构，正在生成双轨脚本...');
      await onReload(true);
      onGoStage(autoToReview ? 'broll' : 'dual_track');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stage-scroll-body">
      <div className="stage-banner">
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>第 ① 步：脚本结构解析（分离朗读口播与画面标题）</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
            系统已自动剔除主意图、标签与简介（不进入配音）；<strong>章节小标题不会念出来</strong>，将作为画面顶部导视横幅放到视频上；仅有<strong>口播正文</strong>会合成语音。
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button className="btn btn-sm" onClick={() => setShowRaw((v) => !v)}>
            {showRaw ? '收起原始文稿' : '查看/修改原始文稿'}
          </button>
          <button className="btn btn-sm" onClick={handleLlmReparse} disabled={reparsing}>
            {reparsing ? <Loader2 size={13} className="spin" /> : <Sparkles size={13} color="#2563eb" />}
            用大模型重新解析
          </button>
        </div>
      </div>

      {showRaw && (
        <div className="card-panel" style={{ padding: 14, marginBottom: 14 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>原始上传/粘贴文稿</div>
          <textarea
            className="textarea-control"
            rows={7}
            style={{ width: '100%', fontSize: 12.5 }}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
          />
        </div>
      )}

      {/* 剥离出的不朗读元数据 */}
      <div className="card-panel" style={{ padding: 16, marginBottom: 16, background: 'var(--bg-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontWeight: 600, fontSize: 13.5 }}>归档发布信息（不朗读 · 导出成片时可一键复制）</span>
          <span className="badge badge-gray">已自动从配音流剥离</span>
        </div>
        <div className="field-grid-2">
          <label className="field-label">
            <span>主意图 / 项目标题</span>
            <input
              className="input-control"
              value={docForm.meta.intent}
              onChange={(e) => setDocForm((p) => ({ ...p, meta: { ...p.meta, intent: e.target.value } }))}
            />
          </label>
          <label className="field-label">
            <span>话题标签（空格分隔）</span>
            <input
              className="input-control"
              value={(docForm.meta.tags || []).join(' ')}
              onChange={(e) =>
                setDocForm((p) => ({
                  ...p,
                  meta: { ...p.meta, tags: e.target.value.split(/\s+/).filter(Boolean) },
                }))
              }
            />
          </label>
        </div>
        <label className="field-label" style={{ marginTop: 8 }}>
          <span>视频简介摘要</span>
          <textarea
            className="textarea-control"
            rows={2}
            value={docForm.meta.summary}
            onChange={(e) => setDocForm((p) => ({ ...p, meta: { ...p.meta, summary: e.target.value } }))}
          />
        </label>
      </div>

      {/* 章节小标题 + 纯口播列表 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>
          章节小标题与口播正文（共 {docForm.sections.length} 节 · 纯口播 {totalChars} 字 · 预计时长约 {formatDuration(totalChars / 4.4)}）
        </div>
        <button className="btn btn-xs" onClick={addSection}>
          <Plus size={13} />
          新增章节
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {docForm.sections.map((sec, idx) => (
          <div key={sec.section_id || idx} className="card-panel" style={{ padding: 15 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className="badge badge-blue">第 {String(idx + 1).padStart(2, '0')} 节</span>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>
                画面章节标题（不念，作视频顶部叠加条）：
              </span>
              <input
                className="input-control"
                style={{ flex: 1, fontWeight: 600 }}
                value={sec.heading}
                onChange={(e) => updateSection(idx, 'heading', e.target.value)}
                placeholder="输入本节画面小标题..."
              />
              <button className="btn btn-xs" title="删除此节" onClick={() => removeSection(idx)}>
                <Trash2 size={13} />
              </button>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                需要念出的口播正文（{(sec.narration || '').length} 字）：
              </div>
              <textarea
                className="textarea-control"
                rows={4}
                style={{ width: '100%', lineHeight: 1.6 }}
                value={sec.narration}
                onChange={(e) => updateSection(idx, 'narration', e.target.value)}
                placeholder="输入本节需要朗读的口播内容..."
              />
            </div>
          </div>
        ))}
      </div>

      {/* 底部推进栏 */}
      <div className="stage-action-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>拆镜目标数量：</span>
          <select
            className="select-control"
            value={targetShots}
            onChange={(e) => setTargetShots(Number(e.target.value))}
          >
            <option value={15}>15 个分镜</option>
            <option value={16}>16 个分镜</option>
            <option value={18}>18 个分镜（推荐）</option>
            <option value={20}>20 个分镜</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" onClick={() => handleSaveAndBuildDual(false)} disabled={saving}>
            {saving ? <Loader2 size={14} className="spin" /> : null}
            保存并仅执行第 ② 步（双轨解析）
          </button>
          <button className="btn btn-primary" onClick={() => handleSaveAndBuildDual(true)} disabled={saving}>
            {saving ? <Loader2 size={14} className="spin" /> : <ArrowRight size={14} />}
            保存并一键准备到四轨检查页
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================== 步骤 ②：双轨脚本对照面板 ====================

export function StepDualTrackPanel({ job, onReload, onGoStage, onLexiconUpdated, showToast }) {
  const [sections, setSections] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSections(job.dual_track?.sections || []);
  }, [job.id, job.updated_at]);

  const updateSecField = (idx, field, val) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: val } : s)));
  };

  const handleQuickAddTerm = async (disp, spk) => {
    try {
      await api.addTermToLexicon(job.id, {
        display_term: disp,
        spoken_term: spk,
        subtitle_policy: 'no_split',
        category: '型号与参数',
      });
      showToast(`已将「${disp} → ${spk}」存入品牌词典`);
      onLexiconUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveOnly = async () => {
    setSaving(true);
    try {
      await api.saveDualTrack(job.id, { ...(job.dual_track || {}), sections });
      showToast('双轨文稿修改已保存');
      await onReload(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmAndSplit = async (autoToReview = true) => {
    setSaving(true);
    try {
      await api.saveDualTrack(job.id, { ...(job.dual_track || {}), sections });
      await api.advanceJob(job.id, {
        from_step: 'storyboard',
        target_step: autoToReview ? 'broll' : 'storyboard',
      });
      showToast(
        autoToReview
          ? '双轨已锁定，正在拆解 15～20 个分镜并生成画面、语音与叠加卡...'
          : '正在拆解 15～20 个分镜并生成画面...'
      );
      await onReload(true);
      onGoStage(autoToReview ? 'broll' : 'storyboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!sections.length) {
    return (
      <div className="stage-scroll-body" style={{ textAlign: 'center', paddingTop: 64 }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: 14 }}>
          {job.status === 'running' ? '正在生成配音与字幕双轨脚本，请稍候...' : '尚未生成双轨脚本'}
        </div>
        {job.status !== 'running' && (
          <button
            className="btn btn-primary"
            onClick={() => api.advanceJob(job.id, { from_step: 'dual_track', target_step: 'dual_track' }).then(() => onReload(true))}
          >
            立即生成双轨脚本
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="stage-scroll-body">
      <div className="stage-banner">
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>第 ② 步：双轨脚本对照（给语音怎么念一套 vs 做画面字幕一套）</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
            左栏保留规范型号、符号与数字用于<strong>烧录画面字幕</strong>；右栏已结合品牌词典与大模型将型号、温度、单位全部转为顺畅的<strong>中文发音读法</strong>供语音合成朗读。
          </div>
        </div>
        <button className="btn btn-sm" onClick={handleSaveOnly} disabled={saving}>
          保存当前修改
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {sections.map((sec, idx) => (
          <div key={sec.section_id || idx} className="card-panel" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-blue">第 {String(idx + 1).padStart(2, '0')} 节</span>
                <strong style={{ fontSize: 14 }}>{sec.heading}</strong>
              </div>
              {sec.matched_terms?.length > 0 && (
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {sec.matched_terms.slice(0, 4).map((t) => (
                    <span key={t} className="badge badge-green" style={{ fontSize: 11 }}>
                      词典已锁定：{t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="dual-grid-2">
              <div className="dual-col">
                <div className="dual-col-label">画面字幕稿（用于切分屏幕字幕）</div>
                <textarea
                  className="textarea-control"
                  rows={5}
                  style={{ width: '100%', lineHeight: 1.6 }}
                  value={sec.display_text || ''}
                  onChange={(e) => updateSecField(idx, 'display_text', e.target.value)}
                />
              </div>
              <div className="dual-col">
                <div className="dual-col-label" style={{ color: '#6d28d9' }}>
                  配音朗读稿（给语音引擎念的纯中文读法）
                </div>
                <textarea
                  className="textarea-control"
                  rows={5}
                  style={{ width: '100%', lineHeight: 1.6, background: 'var(--purple-soft)' }}
                  value={sec.spoken_text || ''}
                  onChange={(e) => updateSecField(idx, 'spoken_text', e.target.value)}
                />
              </div>
            </div>

            {sec.conversions?.length > 0 && (
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>智能转写对照（点击可沉淀入词典）：</span>
                {sec.conversions.map((c, ci) => (
                  <button
                    key={ci}
                    className="conv-pill"
                    title="点击将此标准读法存入品牌词典"
                    onClick={() => handleQuickAddTerm(c.display, c.spoken)}
                  >
                    <span>{c.display}</span>
                    <span style={{ color: '#9ca3af' }}>→</span>
                    <span style={{ color: '#2563eb', fontWeight: 600 }}>{c.spoken}</span>
                    <BookPlus size={11} color="#2563eb" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="stage-action-footer">
        <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
          若已生成过分镜，无需重跑可直接点击顶部「④ 多轨组装与检查」；若修改了双轨正文可重新拆镜。
        </span>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" onClick={() => handleConfirmAndSplit(false)} disabled={saving}>
            仅重新拆解分镜与生图
          </button>
          <button className="btn btn-primary" onClick={() => handleConfirmAndSplit(true)} disabled={saving}>
            {saving ? <Loader2 size={14} className="spin" /> : <ArrowRight size={14} />}
            按此双轨拆解 {job.target_shot_count || 18} 个分镜并组装视频
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================== 步骤 ③：15~20 个分镜拆解面板 ====================

export function StepStoryboardPanel({ job, onReload, onGoStage, showToast }) {
  const shots = job.storyboard || [];
  const [targetCnt, setTargetCnt] = useState(job.target_shot_count || 18);
  const [busyId, setBusyId] = useState('');
  const audioRef = React.useRef(null);

  const playAudio = (url) => {
    if (!url || !audioRef.current) return;
    audioRef.current.src = url;
    audioRef.current.play().catch(() => {});
  };

  const handleResplit = async () => {
    try {
      await api.advanceJob(job.id, {
        from_step: 'storyboard',
        target_step: 'broll',
        target_shot_count: targetCnt,
      });
      showToast(`已提交重新拆解为 ${targetCnt} 个分镜并同步配音与叠加轨`);
      await onReload(true);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRegenImg = async (shot) => {
    setBusyId(shot.shot_id);
    try {
      await api.regenerateShotImage(job.id, shot.shot_id, { visual_prompt: shot.visual_prompt });
      showToast(`第 ${shot.index} 镜画面已重新生成`);
      await onReload(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="stage-scroll-body">
      <audio ref={audioRef} style={{ display: 'none' }} />
      <div className="stage-banner">
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            第 ③ 步：分镜拆解与素材总览（当前共 {shots.length} 个分镜 · 总时长约 {formatDuration(job.duration_sec)}）
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
            每个分镜均已关联网格画面、口播语音与防拆短字幕，并归属于对应的章节小标题之下。
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <select
            className="select-control"
            value={targetCnt}
            onChange={(e) => setTargetCnt(Number(e.target.value))}
          >
            <option value={15}>15 镜</option>
            <option value={16}>16 镜</option>
            <option value={18}>18 镜</option>
            <option value={20}>20 镜</option>
          </select>
          <button className="btn btn-sm" onClick={handleResplit} disabled={job.status === 'running'}>
            <RefreshCw size={13} />
            重新拆镜
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onGoStage('broll')} disabled={!shots.length}>
            进入多轨组装与检查
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {shots.length === 0 ? (
        <div className="card-panel" style={{ padding: 56, textAlign: 'center', color: 'var(--text-muted)' }}>
          {job.status === 'running' ? (
            <>
              <Loader2 size={24} className="spin" color="#2563eb" />
              <div style={{ marginTop: 10 }}>{job.progress_text}</div>
            </>
          ) : (
            <div>尚未拆解分镜，请从上一步推进或点击右上角「重新拆镜」</div>
          )}
        </div>
      ) : (
        <div className="storyboard-grid">
          {shots.map((shot) => (
            <div key={shot.shot_id} className="sb-grid-card">
              <div className="sb-grid-thumb">
                {busyId === shot.shot_id ? (
                  <Loader2 size={20} className="spin" color="#2563eb" />
                ) : shot.image_url ? (
                  <img src={shot.image_url} alt={`镜 ${shot.index}`} />
                ) : (
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>生成画面中...</span>
                )}
                <span className="sb-shot-tag">镜 {String(shot.index).padStart(2, '0')}</span>
                <span className="sb-dur-tag">{Number(shot.duration_sec || 0).toFixed(1)}秒</span>
              </div>
              <div className="sb-grid-info">
                <div className="sb-sec-pill" title={shot.section_heading}>
                  章节：{shot.section_heading}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.45, color: 'var(--text-primary)' }}>
                  {shot.display_text}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  画面提示：{shot.visual_prompt?.slice(0, 56)}...
                </div>
                <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', gap: 6 }}>
                  <button
                    className="btn btn-xs"
                    style={{ flex: 1 }}
                    disabled={busyId === shot.shot_id}
                    onClick={() => handleRegenImg(shot)}
                  >
                    <RefreshCw size={11} />
                    重绘此镜
                  </button>
                  <button
                    className="btn btn-xs"
                    style={{ flex: 1 }}
                    disabled={!shot.audio_url}
                    onClick={() => playAudio(shot.audio_url)}
                  >
                    <Volume2 size={11} />
                    {shot.audio_url ? '试听配音' : '待配音'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== 步骤 ⑤：确认无误导出成片面板 ====================

export function StepExportPanel({ job, onReload, onGoStage, showToast }) {
  const [submitting, setSubmitting] = useState(false);
  const shots = job.storyboard || [];
  const brolls = job.broll || [];
  const chapterBars = brolls.filter((b) => b.type === 'chapter_bar');
  const infoCards = brolls.filter((b) => b.type === 'info_card');
  const readyImages = shots.filter((s) => s.image_url).length;
  const readyAudios = shots.filter((s) => s.audio_url).length;
  const isRendering = job.status === 'render_queued' || job.status === 'rendering';

  const meta = job.parsed_doc?.meta || {};

  const copyText = (txt, label) => {
    if (!txt) return;
    navigator.clipboard.writeText(txt).then(() => showToast(`已复制${label}`));
  };

  const handleStartRender = async () => {
    setSubmitting(true);
    try {
      await api.renderJob(job.id);
      showToast('已提交至硬件加速渲染引擎，正在合成高清竖屏成片...');
      await onReload(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stage-scroll-body">
      <div className="stage-banner">
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>第 ⑤ 步：确认无误 · 合成并导出高清竖屏成片</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
            采用苹果芯片硬件加速编码，将分镜轻动效、顶部章节小标题、重点参数信息卡片、口播配音与防拆字幕合成为 1080×1920 成片。
          </div>
        </div>
        <button className="btn btn-sm" onClick={() => onGoStage('broll')}>
          返回轨道继续微调
        </button>
      </div>

      <div className="export-layout">
        {/* 左侧：工程就绪核对 + 渲染控制 + 发布文案复制 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card-panel" style={{ padding: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 12 }}>成片轨道核验摘要</div>
            <div className="check-summary-grid">
              <div className="check-item">
                <span className="check-label">分镜画面轨</span>
                <strong>
                  {readyImages} / {shots.length} 镜就绪
                </strong>
              </div>
              <div className="check-item">
                <span className="check-label">口播语音轨</span>
                <strong>
                  {readyAudios} / {shots.length} 段就绪
                </strong>
              </div>
              <div className="check-item">
                <span className="check-label">画面叠加层</span>
                <strong>
                  {chapterBars.length} 条章节标题 + {infoCards.length} 张重点卡
                </strong>
              </div>
              <div className="check-item">
                <span className="check-label">成片总时长</span>
                <strong>{formatDuration(job.duration_sec)}</strong>
              </div>
            </div>

            {job.timeline_dirty && job.has_video && (
              <div
                style={{
                  marginTop: 12,
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--amber-soft)',
                  border: '1px solid var(--amber-border)',
                  color: 'var(--amber-text)',
                  fontSize: 12.5,
                }}
              >
                提示：你在上次导出后对分镜画面、语音或叠加卡片做过新的修改。点击下方按钮重新导出即可极速更新成片（未改动镜头自动复用缓存）。
              </div>
            )}

            <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                style={{ padding: '10px 20px', fontSize: 14 }}
                disabled={isRendering || submitting || shots.length === 0}
                onClick={handleStartRender}
              >
                {isRendering || submitting ? <Loader2 size={16} className="spin" /> : <Film size={16} />}
                {isRendering
                  ? job.progress_text || '正在硬件编码合成成片...'
                  : job.has_video
                  ? '重新合成更新成片'
                  : '确认无误 · 立即合成导出视频'}
              </button>

              {job.has_video && !isRendering && (
                <a
                  className="btn"
                  style={{ padding: '10px 18px', fontSize: 14, textDecoration: 'none', borderColor: '#10b981', color: '#047857' }}
                  href={job.download_url}
                >
                  <Download size={16} />
                  下载高清成片视频
                </a>
              )}
            </div>
          </div>

          {/* 配套发布文案一键复制 */}
          <div className="card-panel" style={{ padding: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 12 }}>配套视频发布文案（一键复制）</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="copy-block">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>主标题 / 选题意图</span>
                  <button className="link-btn" style={{ fontSize: 12 }} onClick={() => copyText(meta.intent || job.title, '标题')}>
                    <Copy size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                    复制标题
                  </button>
                </div>
                <div style={{ fontWeight: 600 }}>{meta.intent || job.title}</div>
              </div>

              {meta.tags?.length > 0 && (
                <div className="copy-block">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>话题标签</span>
                    <button className="link-btn" style={{ fontSize: 12 }} onClick={() => copyText(meta.tags.join(' '), '话题标签')}>
                      <Copy size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                      复制标签
                    </button>
                  </div>
                  <div style={{ color: '#2563eb', fontSize: 13 }}>{meta.tags.join(' ')}</div>
                </div>
              )}

              {meta.summary && (
                <div className="copy-block">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>视频简介文案</span>
                    <button
                      className="link-btn"
                      style={{ fontSize: 12 }}
                      onClick={() =>
                        copyText(
                          `${meta.summary}${meta.tags?.length ? '\n' + meta.tags.join(' ') : ''}`,
                          '简介与标签'
                        )
                      }
                    >
                      <Copy size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                      复制完整发布文案
                    </button>
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)' }}>{meta.summary}</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 右侧：成片视频直接预览窗 */}
        <div className="card-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0f172a' }}>
          {job.has_video && job.video_url ? (
            <video
              key={job.video_url}
              src={job.video_url}
              controls
              playsInline
              style={{ width: '100%', maxWidth: 310, aspectRatio: '9 / 16', borderRadius: 12, background: '#000' }}
            />
          ) : (
            <div style={{ color: '#94a3b8', textAlign: 'center', padding: 32 }}>
              {isRendering ? (
                <>
                  <Loader2 size={28} className="spin" color="#60a5fa" />
                  <div style={{ marginTop: 12, color: '#e2e8f0', fontWeight: 600 }}>{job.progress_text}</div>
                </>
              ) : (
                <>
                  <CheckCircle2 size={32} color="#64748b" style={{ marginBottom: 8 }} />
                  <div style={{ fontSize: 14, color: '#cbd5e1', fontWeight: 600 }}>成片尚未合成</div>
                  <div style={{ fontSize: 12.5, marginTop: 6 }}>
                    在「④ 多轨组装与检查」核对无误后，点击左侧「确认无误 · 立即合成导出视频」即可生成高清竖屏视频
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
