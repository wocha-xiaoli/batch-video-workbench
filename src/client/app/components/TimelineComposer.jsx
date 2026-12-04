import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookPlus,
  Check,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Maximize2,
  Mic,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { api } from '../api';

const MOTION_OPTIONS = [
  { value: 'zoom_in', label: '缓慢拉近' },
  { value: 'pan_right', label: '轻微右移' },
  { value: 'zoom_out', label: '缓慢拉远' },
  { value: 'static', label: '静态定格' },
];

function fmtClock(sec) {
  const s = Math.max(0, Number(sec || 0));
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function calcVisualWidth(text) {
  let w = 0;
  for (const ch of String(text || '')) {
    if (/\s/.test(ch)) w += 0.3;
    else if (ch.charCodeAt(0) < 128) w += 0.55;
    else if ('，。！？；：、（）《》【】“”‘’「」『』'.includes(ch)) w += 0.75;
    else w += 1.0;
  }
  return w;
}

/**
 * 1080×1920 虚拟原生画布 + ResizeObserver 等比缩放组件：
 * 内部所有坐标、字号、圆角、边距 1:1 复刻 backend/renderer.py 的导出像素参数，
 * 确保任意预览尺寸下都与最终导出 MP4 所见即所得、零错位零截断。
 */
function ScaledPhoneStage({
  className = '',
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
  onSelectInfoCard,
}) {
  const frameRef = useRef(null);
  const [scale, setScale] = useState(0.25);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const syncScale = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 1080);
    };
    syncScale();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncScale);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncScale);
    return () => window.removeEventListener('resize', syncScale);
  }, [previewSource]);

  const chapterCompact = useMemo(() => {
    if (!liveChapterBar?.title) return false;
    // 与 renderer.py 对应：1080px 宽下 38px 标题可用宽度约 760px（约 20 个全角字），超过时降为 33px 双行
    return calcVisualWidth(liveChapterBar.title) > 19.6;
  }, [liveChapterBar?.title]);

  return (
    <div ref={frameRef} className={`phone-stage ${brollThemeCls} ${className}`}>
      {previewSource === 'mp4' && videoUrl ? (
        <video key={videoUrl} src={videoUrl} controls playsInline />
      ) : liveShot ? (
        <div
          className="native-stage-1080"
          style={{ transform: `scale(${scale})` }}
        >
          {/* 第 1 层：分镜主画面（带轻动效模拟） */}
          {liveShot.image_url ? (
            <img
              key={`${liveShot.shot_id}:${liveShot.image_url}`}
              src={liveShot.image_url}
              alt=""
              className={`stage-bg-img ${isPlaying ? `motion-${liveShot.motion || 'zoom_in'}` : ''}`}
            />
          ) : (
            <div className="stage-bg-placeholder">正在生成第 {liveShot.index} 镜画面...</div>
          )}

          {/* 第 2 层：顶部章节小标题横幅（1:1 对齐 renderer.py chapter_bar） */}
          {liveChapterBar && (
            <div
              className={`overlay-chapter-bar ${chapterCompact ? 'is-multiline' : ''}`}
              onClick={onSelectChapterBar}
              title="点击编辑此章节标题横幅"
            >
              <span className="ov-ch-badge">{liveChapterBar.badge}</span>
              <span className="ov-ch-title">{liveChapterBar.title}</span>
            </div>
          )}

          {/* 第 3 层：中下部重点型号/参数信息卡片（1:1 对齐 renderer.py info_card） */}
          {liveInfoCard && (
            <div
              className="overlay-info-card"
              onClick={onSelectInfoCard}
              title="点击编辑此重点参数卡片"
            >
              <div className="ov-card-head">
                <span className="ov-card-badge">{liveInfoCard.badge}</span>
                <span className="ov-card-title">{liveInfoCard.title}</span>
              </div>
              <div className="ov-card-divider" />
              <ul className="ov-card-bullets">
                {(liveInfoCard.bullets || []).slice(0, 3).map((bl, bi) => (
                  <li key={bi}>
                    <span className="ov-card-dot" />
                    <span className="ov-card-bullet-text">{bl}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 第 4 层：底部防拆帧展示字幕（1:1 对齐 renderer.py ASS 样式与断行） */}
          {liveSubtitle && (
            <div className={`subtitle-overlay ${subtitleTheme || 'black_outline'}`}>
              {liveSubtitle}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default function TimelineComposer({
  job,
  onJobUpdated,
  onReload,
  onGoExport,
  onLexiconUpdated,
  showToast,
}) {
  const shots = job.storyboard || [];
  const brolls = job.broll || [];
  const styleCfg = job.style || {};

  const [previewSource, setPreviewSource] = useState('live'); // live | mp4
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState('image'); // image | audio | broll
  const [selectedShotId, setSelectedShotId] = useState('');
  const [selectedBrollId, setSelectedBrollId] = useState('');
  const [playhead, setPlayhead] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pxPerSec, setPxPerSec] = useState(26); // 时间轴每秒像素比例

  // 局部编辑状态
  const [shotDraft, setShotDraft] = useState({
    visual_prompt: '',
    motion: 'zoom_in',
    display_text: '',
    spoken_text: '',
  });
  const [microInstruction, setMicroInstruction] = useState('');
  const [brollDraft, setBrollDraft] = useState(null);
  const [lexTermForm, setLexTermForm] = useState({ display_term: '', spoken_term: '' });
  const [showLexQuick, setShowLexQuick] = useState(false);

  const [busyAction, setBusyAction] = useState(''); // img | aud | broll | replan
  const audioRef = useRef(null);
  const playingShotIdxRef = useRef(-1);
  const timelineScrollRef = useRef(null);

  const totalDuration = useMemo(() => {
    if (!shots.length) return 0;
    const last = shots[shots.length - 1];
    return Math.max(Number(job.duration_sec || 0), Number(last.end_sec || 0));
  }, [shots, job.duration_sec]);

  // 初始化默认选中第一镜与第一张信息卡
  useEffect(() => {
    if (shots.length && (!selectedShotId || !shots.some((s) => s.shot_id === selectedShotId))) {
      setSelectedShotId(shots[0].shot_id);
    }
    if (brolls.length && (!selectedBrollId || !brolls.some((b) => b.broll_id === selectedBrollId))) {
      const firstCard = brolls.find((b) => b.type === 'info_card') || brolls[0];
      setSelectedBrollId(firstCard.broll_id);
    }
  }, [job.id, shots.length, brolls.length]);

  const selectedShot = useMemo(
    () => shots.find((s) => s.shot_id === selectedShotId) || shots[0] || null,
    [shots, selectedShotId]
  );

  const selectedBroll = useMemo(
    () => brolls.find((b) => b.broll_id === selectedBrollId) || brolls[0] || null,
    [brolls, selectedBrollId]
  );

  // 当切换选中的分镜或 B-Roll 时，同步右侧表单草稿
  useEffect(() => {
    if (selectedShot) {
      setShotDraft({
        visual_prompt: selectedShot.visual_prompt || '',
        motion: selectedShot.motion || 'zoom_in',
        display_text: selectedShot.display_text || '',
        spoken_text: selectedShot.spoken_text || '',
      });
    }
  }, [selectedShot?.shot_id, selectedShot?.visual_prompt, selectedShot?.display_text, selectedShot?.spoken_text, selectedShot?.motion]);

  useEffect(() => {
    if (selectedBroll) {
      setBrollDraft({
        ...selectedBroll,
        bulletsText: (selectedBroll.bullets || []).join('\n'),
      });
    } else {
      setBrollDraft(null);
    }
  }, [selectedBroll?.broll_id, job.updated_at]);

  // ==================== 根据当前播放指针计算实时画面四层状态 ====================

  const liveShot = useMemo(() => {
    if (!shots.length) return null;
    const hit = shots.find((s) => playhead >= s.start_sec && playhead <= s.end_sec + 0.16);
    if (hit) return hit;
    if (playhead >= totalDuration) return shots[shots.length - 1];
    return shots[0];
  }, [shots, playhead, totalDuration]);

  const liveChapterBar = useMemo(() => {
    if (styleCfg.show_chapter_bar === false) return null;
    return brolls.find(
      (b) => b.type === 'chapter_bar' && playhead >= b.start_sec && playhead <= b.end_sec + 0.16
    );
  }, [brolls, playhead, styleCfg.show_chapter_bar]);

  const liveInfoCard = useMemo(() => {
    if (styleCfg.show_info_cards === false) return null;
    return brolls.find((b) => b.type === 'info_card' && playhead >= b.start_sec && playhead <= b.end_sec);
  }, [brolls, playhead, styleCfg.show_info_cards]);

  const liveSubtitle = useMemo(() => {
    if (!liveShot) return '';
    const frames = liveShot.subtitle_frames || [];
    const hitF = frames.find((f) => playhead >= (f.start_sec ?? 0) && playhead <= (f.end_sec ?? 9999));
    if (hitF) {
      if (Array.isArray(hitF.lines) && hitF.lines.length) {
        return hitF.lines.join('\n');
      }
      return hitF.text || '';
    }
    return liveShot.display_text || '';
  }, [liveShot, playhead]);

  // Esc 快捷键关闭放大预览弹窗
  useEffect(() => {
    if (!previewModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewModalOpen]);

  // ==================== 连续多轨预演播放引擎 ====================

  const stopLivePlayback = () => {
    setIsPlaying(false);
    playingShotIdxRef.current = -1;
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  useEffect(() => {
    return () => stopLivePlayback();
  }, [job.id]);

  const startPlayFromSec = (sec) => {
    if (!shots.length) return;
    setPreviewSource('live');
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
      showToast('当前分镜尚未生成语音，请等待配音完成或点击重新生成本段语音', 'error');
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
    setPreviewSource('live');
    setSelectedShotId(shot.shot_id);
    setPlayhead(shot.start_sec + 0.05);
    if (!shot.audio_url) {
      showToast('本段暂无配音，可点击右侧「重新生成本段语音」', 'error');
      return;
    }
    if (audioRef.current) {
      audioRef.current.src = shot.audio_url;
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  // ==================== 局部修改操作处理 ====================

  const handleSaveShotMeta = async (patch = {}) => {
    if (!selectedShot) return;
    try {
      const res = await api.updateShot(job.id, selectedShot.shot_id, {
        visual_prompt: shotDraft.visual_prompt,
        motion: shotDraft.motion,
        display_text: shotDraft.display_text,
        spoken_text: shotDraft.spoken_text,
        ...patch,
      });
      onJobUpdated(res.job);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRegenerateImage = async (useInstruction = false) => {
    if (!selectedShot) return;
    setBusyAction('img');
    try {
      const payload = useInstruction
        ? { instruction: microInstruction }
        : { visual_prompt: shotDraft.visual_prompt };
      const res = await api.regenerateShotImage(job.id, selectedShot.shot_id, payload);
      onJobUpdated(res.job);
      if (useInstruction) setMicroInstruction('');
      showToast(`第 ${selectedShot.index} 镜画面已重新生成`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleUploadLocalImage = (file) => {
    if (!file || !selectedShot) return;
    const reader = new FileReader();
    reader.onload = async () => {
      setBusyAction('img');
      try {
        const res = await api.uploadShotImage(job.id, selectedShot.shot_id, String(reader.result || ''));
        onJobUpdated(res.job);
        showToast(`第 ${selectedShot.index} 镜已替换为本地图片`);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setBusyAction('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRegenerateAudio = async () => {
    if (!selectedShot) return;
    stopLivePlayback();
    setBusyAction('aud');
    try {
      const res = await api.regenerateShotAudio(job.id, selectedShot.shot_id, {
        spoken_text: shotDraft.spoken_text,
        display_text: shotDraft.display_text,
      });
      onJobUpdated(res.job);
      const updatedShot = (res.job.storyboard || []).find((s) => s.shot_id === selectedShot.shot_id);
      showToast(`第 ${selectedShot.index} 段语音已重新生成（新时长 ${updatedShot?.duration_sec || 0} 秒，全轨道已自动重对齐）`);
      if (updatedShot?.audio_url && audioRef.current) {
        setPlayhead(updatedShot.start_sec + 0.05);
        audioRef.current.src = updatedShot.audio_url;
        audioRef.current.play().catch(() => {});
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleSaveBrollItem = async () => {
    if (!brollDraft) return;
    setBusyAction('broll');
    try {
      const bullets = (brollDraft.bulletsText || '')
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 3);
      const fromIdx = Math.max(1, Math.min(shots.length, Number(brollDraft.from_shot_index || 1)));
      const toIdx = Math.max(fromIdx, Math.min(shots.length, Number(brollDraft.to_shot_index || fromIdx)));

      const nextList = brolls.map((b) =>
        b.broll_id === brollDraft.broll_id
          ? {
              ...b,
              badge: brollDraft.badge,
              title: brollDraft.title,
              bullets: b.type === 'chapter_bar' ? [] : bullets,
              from_shot_index: fromIdx,
              to_shot_index: toIdx,
              custom_timing: false,
            }
          : b
      );
      const res = await api.saveBrolls(job.id, nextList);
      onJobUpdated(res.job);
      showToast('叠加层卡片已更新并对齐时间轴');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleAddInfoCard = async () => {
    if (!shots.length) return;
    const anchorIdx = selectedShot?.index || 1;
    const newId = `broll_card_custom_${Date.now().toString().slice(-5)}`;
    const newCard = {
      broll_id: newId,
      type: 'info_card',
      section_index: selectedShot?.section_index || 1,
      badge: '核心参数',
      title: '新增重点信息卡',
      bullets: ['点击右侧输入第一条参数要点', '输入第二条选型或技术亮点'],
      from_shot_index: anchorIdx,
      to_shot_index: anchorIdx,
      custom_timing: false,
      start_sec: 0,
      end_sec: 0,
    };
    const res = await api.saveBrolls(job.id, [...brolls, newCard]);
    onJobUpdated(res.job);
    setSelectedBrollId(newId);
    setInspectorTab('broll');
    if (selectedShot) setPlayhead(selectedShot.start_sec + 0.2);
    showToast(`已在第 ${anchorIdx} 镜新增重点信息卡`);
  };

  const handleDeleteBroll = async (brollId) => {
    const nextList = brolls.filter((b) => b.broll_id !== brollId);
    try {
      const res = await api.saveBrolls(job.id, nextList);
      onJobUpdated(res.job);
      if (selectedBrollId === brollId) {
        setSelectedBrollId(nextList[0]?.broll_id || '');
      }
      showToast('已移除该叠加卡片');
    } catch (err) {
      showToast(err.message || '移除叠加卡片失败', 'error');
    }
  };

  const handleReplanAllBrolls = async () => {
    setBusyAction('replan');
    try {
      const res = await api.replanBroll(job.id);
      onJobUpdated(res.job);
      showToast('已由文本大模型根据章节小标题重新规划全片叠加卡片');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleStylePatch = async (patch, successMsg = '') => {
    try {
      const res = await api.updateJobStyle(job.id, patch);
      onJobUpdated(res.job);
      if (successMsg) showToast(successMsg);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddTerm = async () => {
    if (!lexTermForm.display_term.trim() || !lexTermForm.spoken_term.trim()) {
      showToast('请填写展示词与标准读音', 'error');
      return;
    }
    try {
      await api.addTermToLexicon(job.id, lexTermForm);
      showToast(`已将「${lexTermForm.display_term}」加入品牌词典`);
      setLexTermForm({ display_term: '', spoken_term: '' });
      setShowLexQuick(false);
      onLexiconUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ==================== 时间标尺与五轨布局计算 ====================

  const timelineWidthPx = Math.max(780, Math.ceil((totalDuration + 4) * pxPerSec));
  const rulerStepSec = pxPerSec >= 30 ? 5 : pxPerSec >= 18 ? 10 : 15;
  const ticks = useMemo(() => {
    const arr = [];
    for (let t = 0; t <= totalDuration + 2; t += rulerStepSec) {
      arr.push(t);
    }
    return arr;
  }, [totalDuration, rulerStepSec]);

  const chapterBrolls = useMemo(() => brolls.filter((b) => b.type === 'chapter_bar'), [brolls]);
  const cardBrolls = useMemo(() => brolls.filter((b) => b.type === 'info_card'), [brolls]);
  const allSubtitleBlocks = useMemo(() => {
    const list = [];
    shots.forEach((s) => {
      (s.subtitle_frames || []).forEach((f, fi) => {
        list.push({
          id: `${s.shot_id}_f${fi}`,
          shot_id: s.shot_id,
          text: f.text,
          start_sec: f.start_sec ?? s.start_sec,
          end_sec: f.end_sec ?? s.end_sec,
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
    setPreviewSource('live');
    setPlayhead(targetSec);
    const hitS = shots.find((s) => targetSec >= s.start_sec && targetSec <= s.end_sec + 0.16);
    if (hitS) setSelectedShotId(hitS.shot_id);
  };

  if (!shots.length) {
    return (
      <div className="stage-scroll-body" style={{ textAlign: 'center', paddingTop: 72 }}>
        <Loader2 size={28} className={job.status === 'running' ? 'spin' : ''} color="#2563eb" />
        <div style={{ marginTop: 12, fontWeight: 600, fontSize: 15 }}>
          {job.status === 'running' || job.status === 'queued'
            ? job.progress_text || '正在后台并行准备分镜、配音与叠加层轨道...'
            : '当前尚未生成分镜轨道数据'}
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>
          准备池会自动完成「解析 → 双轨 → 15～20镜生图 → 配音 → 叠加卡规划」，完成后立即在此展示完整多轨时间轴。
        </div>
      </div>
    );
  }

  const brollThemeCls = `broll-theme-${styleCfg.broll_theme || 'tech_blue'}`;

  return (
    <div className="composer-shell">
      <audio
        ref={audioRef}
        onTimeUpdate={handleAudioTimeUpdate}
        onEnded={handleAudioEnded}
        style={{ display: 'none' }}
      />

      {/* 上半工作区：左侧 9:16 竖屏实时合成预览 + 右侧单点精修检查器 */}
      <div className="composer-upper">
        {/* 左侧：9:16 竖屏所见即所得播放器 */}
        <div className="composer-player-pane">
          <div className="pane-bar player-pane-bar">
            <div className="player-bar-left">
              <strong>竖屏合成预览</strong>
              <span className="player-clock-tag">
                {fmtClock(playhead)} / {fmtClock(totalDuration)}
              </span>
            </div>
            <div className="player-bar-right">
              <div className="segment-group" style={{ padding: 2 }}>
                <button
                  className={`segment-btn ${previewSource === 'live' ? 'active' : ''}`}
                  style={{ padding: '3px 9px', fontSize: 12, whiteSpace: 'nowrap' }}
                  onClick={() => setPreviewSource('live')}
                >
                  实时预演
                </button>
                <button
                  className={`segment-btn ${previewSource === 'mp4' ? 'active' : ''}`}
                  style={{ padding: '3px 9px', fontSize: 12, whiteSpace: 'nowrap' }}
                  disabled={!job.has_video}
                  onClick={() => {
                    stopLivePlayback();
                    setPreviewSource('mp4');
                  }}
                >
                  已导出成片
                </button>
              </div>
              <button
                className="btn btn-xs player-expand-btn"
                title="放大预览画面（按 Esc 退出）"
                onClick={() => setPreviewModalOpen(true)}
              >
                <Maximize2 size={13} />
              </button>
            </div>
          </div>

          <div className="player-canvas-wrap">
            <div className="phone-stage-slot">
              <ScaledPhoneStage
                brollThemeCls={brollThemeCls}
                previewSource={previewSource}
                videoUrl={job.video_url}
                liveShot={liveShot}
                liveChapterBar={liveChapterBar}
                liveInfoCard={liveInfoCard}
                liveSubtitle={liveSubtitle}
                subtitleTheme={styleCfg.subtitle_theme || 'black_outline'}
                isPlaying={isPlaying}
                onSelectChapterBar={() => {
                  if (!liveChapterBar) return;
                  setSelectedBrollId(liveChapterBar.broll_id);
                  setInspectorTab('broll');
                }}
                onSelectInfoCard={() => {
                  if (!liveInfoCard) return;
                  setSelectedBrollId(liveInfoCard.broll_id);
                  setInspectorTab('broll');
                }}
              />
            </div>

            {previewSource === 'live' && (
              <div className="player-controls-row">
                <button className="btn btn-primary btn-xs" onClick={togglePlay}>
                  {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                  {isPlaying ? '暂停预演' : '连续播放'}
                </button>
                {liveShot && (
                  <button className="btn btn-xs" onClick={() => playSingleShotAudio(liveShot)}>
                    <Volume2 size={12} />
                    单听第 {liveShot.index} 镜
                  </button>
                )}
                <button className="btn btn-xs" style={{ borderColor: '#2563eb', color: '#2563eb' }} onClick={onGoExport}>
                  <Film size={12} />
                  去导出
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 右侧：局部修改与单点重新生成检查器 */}
        <div className="composer-inspector-pane">
          <div className="pane-bar">
            <div className="segment-group" style={{ padding: 2 }}>
              <button
                className={`segment-btn ${inspectorTab === 'image' ? 'active' : ''}`}
                style={{ padding: '4px 12px', fontSize: 12.5 }}
                onClick={() => setInspectorTab('image')}
              >
                <ImageIcon size={13} />
                分镜画面修改
              </button>
              <button
                className={`segment-btn ${inspectorTab === 'audio' ? 'active' : ''}`}
                style={{ padding: '4px 12px', fontSize: 12.5 }}
                onClick={() => setInspectorTab('audio')}
              >
                <Mic size={13} />
                语音与字幕修改
              </button>
              <button
                className={`segment-btn ${inspectorTab === 'broll' ? 'active' : ''}`}
                style={{ padding: '4px 12px', fontSize: 12.5 }}
                onClick={() => setInspectorTab('broll')}
              >
                <Layers size={13} />
                标题与信息卡 ({brolls.length})
              </button>
            </div>

            {selectedShot && inspectorTab !== 'broll' && (
              <span className="badge badge-blue">
                当前选中：第 {String(selectedShot.index).padStart(2, '0')} 镜（{fmtClock(selectedShot.start_sec)}～{fmtClock(selectedShot.end_sec)}）
              </span>
            )}
          </div>

          <div className="inspector-body">
            {/* Tab 1：某个分镜图片重新生成 / 替换 */}
            {inspectorTab === 'image' && selectedShot && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div className="insp-thumb">
                    {busyAction === 'img' ? (
                      <Loader2 size={22} className="spin" color="#2563eb" />
                    ) : selectedShot.image_url ? (
                      <img src={selectedShot.image_url} alt="" />
                    ) : (
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>待生图</span>
                    )}
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      所属小标题：<strong>{selectedShot.section_heading}</strong>
                    </div>
                    <div style={{ fontSize: 13, background: 'var(--bg-subtle)', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                      本镜字幕：{selectedShot.display_text}
                    </div>

                    <div className="field-grid-2">
                      <label className="field-label">
                        <span>本镜运镜动效</span>
                        <select
                          className="select-control"
                          value={shotDraft.motion}
                          onChange={(e) => {
                            const val = e.target.value;
                            setShotDraft((p) => ({ ...p, motion: val }));
                            handleSaveShotMeta({ motion: val });
                          }}
                        >
                          {MOTION_OPTIONS.map((m) => (
                            <option key={m.value} value={m.value}>
                              {m.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="field-label">
                        <span>本地实拍设备图替换</span>
                        <label className="btn btn-sm" style={{ width: '100%' }}>
                          <Upload size={13} />
                          上传本地图片替换此镜
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={(e) => handleUploadLocalImage(e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <label className="field-label">
                  <span>分镜生图提示词（可直接修改后点击重新生成）</span>
                  <textarea
                    className="textarea-control"
                    rows={3}
                    value={shotDraft.visual_prompt}
                    onChange={(e) => setShotDraft((p) => ({ ...p, visual_prompt: e.target.value }))}
                    onBlur={() => handleSaveShotMeta()}
                  />
                </label>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={busyAction === 'img'}
                    onClick={() => handleRegenerateImage(false)}
                  >
                    {busyAction === 'img' ? <Loader2 size={13} className="spin" /> : <RefreshCw size={13} />}
                    重新生成第 {selectedShot.index} 镜图片
                  </button>

                  <div style={{ flex: 1, display: 'flex', gap: 6 }}>
                    <input
                      className="input-control"
                      style={{ flex: 1, fontSize: 12.5 }}
                      placeholder="或输入一句话微调，如：改成户外变电站高压设备实景..."
                      value={microInstruction}
                      onChange={(e) => setMicroInstruction(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && microInstruction.trim()) handleRegenerateImage(true);
                      }}
                    />
                    <button
                      className="btn btn-sm"
                      disabled={!microInstruction.trim() || busyAction === 'img'}
                      onClick={() => handleRegenerateImage(true)}
                    >
                      <Send size={13} />
                      局部改图
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2：某段语音重新生成 & 展示字幕微调 */}
            {inspectorTab === 'audio' && selectedShot && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    当前第 <strong>{selectedShot.index}</strong> 段语音时长：<strong>{Number(selectedShot.duration_sec || 0).toFixed(2)} 秒</strong>
                    （重配后后续镜头与叠加卡片将自动顺延对齐）
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-xs" onClick={() => playSingleShotAudio(selectedShot)}>
                      <Volume2 size={12} />
                      试听本段语音
                    </button>
                    <button className="btn btn-xs" onClick={() => setShowLexQuick((v) => !v)}>
                      <BookPlus size={12} />
                      沉淀专词读法
                    </button>
                  </div>
                </div>

                {showLexQuick && (
                  <div className="micro-prompt-box" style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <input
                      className="input-control"
                      style={{ flex: 1, fontSize: 12.5 }}
                      placeholder="标准展示词（如 UT195E）"
                      value={lexTermForm.display_term}
                      onChange={(e) => setLexTermForm((p) => ({ ...p, display_term: e.target.value }))}
                    />
                    <input
                      className="input-control"
                      style={{ flex: 1, fontSize: 12.5 }}
                      placeholder="标准读音（如 U T 一九五 E）"
                      value={lexTermForm.spoken_term}
                      onChange={(e) => setLexTermForm((p) => ({ ...p, spoken_term: e.target.value }))}
                    />
                    <button className="btn btn-primary btn-xs" onClick={handleAddTerm}>
                      存入词典
                    </button>
                  </div>
                )}

                <label className="field-label">
                  <span style={{ color: '#6d28d9', fontWeight: 600 }}>
                    配音朗读稿（修改读法后点击下方「重新生成本段语音」）
                  </span>
                  <textarea
                    className="textarea-control"
                    rows={3}
                    style={{ background: 'var(--purple-soft)', lineHeight: 1.55 }}
                    value={shotDraft.spoken_text}
                    onChange={(e) => setShotDraft((p) => ({ ...p, spoken_text: e.target.value }))}
                  />
                </label>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={busyAction === 'aud'}
                    onClick={handleRegenerateAudio}
                  >
                    {busyAction === 'aud' ? <Loader2 size={13} className="spin" /> : <RefreshCw size={13} />}
                    重新生成第 {selectedShot.index} 段语音并同步时间轴
                  </button>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    支持纯汉字调整多音字或停顿逗号
                  </span>
                </div>

                <label className="field-label" style={{ marginTop: 4 }}>
                  <span>画面展示字幕（修改失焦后自动按防拆帧规则重新切分短句）</span>
                  <textarea
                    className="textarea-control"
                    rows={2}
                    value={shotDraft.display_text}
                    onChange={(e) => setShotDraft((p) => ({ ...p, display_text: e.target.value }))}
                    onBlur={() => handleSaveShotMeta()}
                  />
                </label>

                <div className="field-grid-2">
                  <label className="field-label">
                    <span>全局烧录字幕样式</span>
                    <select
                      className="select-control"
                      value={styleCfg.subtitle_theme || 'black_outline'}
                      onChange={(e) => handleStylePatch({ subtitle_theme: e.target.value })}
                    >
                      <option value="black_outline">清晰黑边白字</option>
                      <option value="dark_box">深色底框白字</option>
                      <option value="warm_gold">醒目暖金黑边</option>
                    </select>
                  </label>
                  <label className="field-label">
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span>单屏字幕最大字宽（按词边界均分）</span>
                      <button
                        type="button"
                        className="link-btn"
                        style={{ fontSize: 11.5, padding: 0 }}
                        onClick={() =>
                          handleStylePatch(
                            { resplit_subtitles: true },
                            '已按词边界均衡规则重切全片字幕，可直接在左侧预览'
                          )
                        }
                      >
                        重切全片字幕
                      </button>
                    </span>
                    <select
                      className="select-control"
                      value={styleCfg.max_subtitle_width || 15}
                      onChange={(e) =>
                        handleStylePatch(
                          { max_subtitle_width: Number(e.target.value) },
                          `已切换为单屏 ${e.target.value} 字并按词边界重切全片字幕`
                        )
                      }
                    >
                      <option value={14}>紧凑单行 · 14 字</option>
                      <option value={15}>标准单行 · 15 字（推荐）</option>
                      <option value={18}>宽松双行 · 18 字</option>
                      <option value={20}>长句双行 · 20 字</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {/* Tab 3：章节小标题与重点信息卡 B-Roll 编辑 */}
            {inspectorTab === 'broll' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <select
                      className="select-control"
                      style={{ fontSize: 12.5, maxWidth: 260 }}
                      value={selectedBroll?.broll_id || ''}
                      onChange={(e) => {
                        const bid = e.target.value;
                        setSelectedBrollId(bid);
                        const found = brolls.find((b) => b.broll_id === bid);
                        if (found) setPlayhead(found.start_sec + 0.1);
                      }}
                    >
                      {brolls.map((b) => (
                        <option key={b.broll_id} value={b.broll_id}>
                          [{b.type === 'chapter_bar' ? '章节横幅' : '重点卡片'}] 镜{b.from_shot_index}~{b.to_shot_index} · {b.title}
                        </option>
                      ))}
                    </select>

                    <select
                      className="select-control"
                      style={{ fontSize: 12.5 }}
                      value={styleCfg.broll_theme || 'tech_blue'}
                      onChange={(e) => handleStylePatch({ broll_theme: e.target.value })}
                    >
                      <option value="tech_blue">配色：电力科技蓝</option>
                      <option value="dark_glass">配色：极简暗黑玻璃</option>
                      <option value="warm_amber">配色：工程琥珀金</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-xs" onClick={handleAddInfoCard}>
                      <Plus size={12} />
                      新增重点卡
                    </button>
                    <button
                      className="btn btn-xs"
                      disabled={busyAction === 'replan'}
                      onClick={handleReplanAllBrolls}
                    >
                      {busyAction === 'replan' ? <Loader2 size={12} className="spin" /> : <Sparkles size={12} color="#2563eb" />}
                      大模型重排卡片
                    </button>
                  </div>
                </div>

                {brollDraft && (
                  <div className="card-panel" style={{ padding: 12, background: 'var(--bg-subtle)' }}>
                    <div className="field-grid-3">
                      <label className="field-label">
                        <span>角标文字</span>
                        <input
                          className="input-control"
                          value={brollDraft.badge || ''}
                          onChange={(e) => setBrollDraft((p) => ({ ...p, badge: e.target.value }))}
                        />
                      </label>
                      <label className="field-label">
                        <span>起始分镜（第几镜出现）</span>
                        <input
                          type="number"
                          min={1}
                          max={shots.length}
                          className="input-control"
                          value={brollDraft.from_shot_index || 1}
                          onChange={(e) => setBrollDraft((p) => ({ ...p, from_shot_index: Number(e.target.value) }))}
                        />
                      </label>
                      <label className="field-label">
                        <span>结束分镜（持续到第几镜）</span>
                        <input
                          type="number"
                          min={brollDraft.from_shot_index || 1}
                          max={shots.length}
                          className="input-control"
                          value={brollDraft.to_shot_index || 1}
                          onChange={(e) => setBrollDraft((p) => ({ ...p, to_shot_index: Number(e.target.value) }))}
                        />
                      </label>
                    </div>

                    <label className="field-label" style={{ marginTop: 8 }}>
                      <span>{brollDraft.type === 'chapter_bar' ? '章节小标题文案' : '卡片主标题（型号或核心概念）'}</span>
                      <input
                        className="input-control"
                        value={brollDraft.title || ''}
                        onChange={(e) => setBrollDraft((p) => ({ ...p, title: e.target.value }))}
                      />
                    </label>

                    {brollDraft.type !== 'chapter_bar' && (
                      <label className="field-label" style={{ marginTop: 8 }}>
                        <span>卡片参数要点（每行一条，最多 3 条）</span>
                        <textarea
                          className="textarea-control"
                          rows={3}
                          value={brollDraft.bulletsText || ''}
                          onChange={(e) => setBrollDraft((p) => ({ ...p, bulletsText: e.target.value }))}
                        />
                      </label>
                    )}

                    <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <button
                        className="btn btn-xs btn-danger-outline"
                        onClick={() => handleDeleteBroll(brollDraft.broll_id)}
                      >
                        <Trash2 size={12} />
                        删除此卡片
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={busyAction === 'broll'}
                        onClick={handleSaveBrollItem}
                      >
                        <Check size={13} />
                        保存此叠加卡修改
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 下半工作区：按真实秒数对齐的五轨可视化时间轴检视器 */}
      <div className="composer-timeline-dock">
        <div className="timeline-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12.5 }}>
            <strong>多轨道时间轴检视器</strong>
            <span style={{ color: 'var(--text-muted)' }}>
              点击刻度尺或任意轨道块即可跳转定位并精修（共 {shots.length} 镜 · {fmtClock(totalDuration)}）
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ZoomOut
              size={14}
              style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}
              onClick={() => setPxPerSec((p) => Math.max(10, p - 6))}
            />
            <input
              type="range"
              min={10}
              max={52}
              value={pxPerSec}
              onChange={(e) => setPxPerSec(Number(e.target.value))}
              style={{ width: 96 }}
            />
            <ZoomIn
              size={14}
              style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}
              onClick={() => setPxPerSec((p) => Math.min(52, p + 6))}
            />
          </div>
        </div>

        <div className="timeline-tracks-wrap">
          {/* 左侧固定轨道名称列 */}
          <div className="timeline-labels-col">
            <div className="tl-label-cell ruler-corner">时间刻度</div>
            <div className="tl-label-cell">章节标题轨</div>
            <div className="tl-label-cell">重点信息卡</div>
            <div className="tl-label-cell">分镜画面轨</div>
            <div className="tl-label-cell">口播语音轨</div>
            <div className="tl-label-cell">烧录字幕轨</div>
          </div>

          {/* 右侧横向同步滚动真实时间画布 */}
          <div className="timeline-scroll-area" ref={timelineScrollRef}>
            <div className="timeline-canvas" style={{ width: timelineWidthPx }}>
              {/* 贯穿五轨的红色播放指针 */}
              <div
                className="playhead-line"
                style={{ left: Math.round(playhead * pxPerSec) }}
              >
                <span className="playhead-cap" />
              </div>

              {/* 0. 时间刻度尺 */}
              <div className="tl-ruler-row" onClick={handleRulerClick}>
                {ticks.map((t) => (
                  <div key={t} className="tl-tick" style={{ left: Math.round(t * pxPerSec) }}>
                    <span>{fmtClock(t)}</span>
                  </div>
                ))}
              </div>

              {/* 1. 章节小标题轨 */}
              <div className="tl-lane">
                {chapterBrolls.map((cb) => {
                  const left = Math.round(cb.start_sec * pxPerSec);
                  const width = Math.max(36, Math.round((cb.end_sec - cb.start_sec) * pxPerSec) - 2);
                  const active = selectedBroll?.broll_id === cb.broll_id && inspectorTab === 'broll';
                  return (
                    <div
                      key={cb.broll_id}
                      className={`tl-block tl-chapter ${active ? 'selected' : ''}`}
                      style={{ left, width }}
                      title={`${cb.badge}：${cb.title}`}
                      onClick={() => {
                        stopLivePlayback();
                        setPreviewSource('live');
                        setSelectedBrollId(cb.broll_id);
                        setInspectorTab('broll');
                        setPlayhead(cb.start_sec + 0.08);
                      }}
                    >
                      <strong>{cb.badge}</strong>
                      <span>{cb.title}</span>
                    </div>
                  );
                })}
              </div>

              {/* 2. 重点参数信息卡轨 */}
              <div className="tl-lane">
                {cardBrolls.map((cd) => {
                  const left = Math.round(cd.start_sec * pxPerSec);
                  const width = Math.max(44, Math.round((cd.end_sec - cd.start_sec) * pxPerSec) - 2);
                  const active = selectedBroll?.broll_id === cd.broll_id && inspectorTab === 'broll';
                  return (
                    <div
                      key={cd.broll_id}
                      className={`tl-block tl-infocard ${active ? 'selected' : ''}`}
                      style={{ left, width }}
                      title={`${cd.badge} · ${cd.title}\n${(cd.bullets || []).join('；')}`}
                      onClick={() => {
                        stopLivePlayback();
                        setPreviewSource('live');
                        setSelectedBrollId(cd.broll_id);
                        setInspectorTab('broll');
                        setPlayhead(cd.start_sec + 0.1);
                      }}
                    >
                      <span>{cd.title}</span>
                    </div>
                  );
                })}
              </div>

              {/* 3. 分镜主画面轨 */}
              <div className="tl-lane">
                {shots.map((s) => {
                  const left = Math.round(s.start_sec * pxPerSec);
                  const width = Math.max(40, Math.round(s.duration_sec * pxPerSec) - 2);
                  const active = selectedShot?.shot_id === s.shot_id;
                  return (
                    <div
                      key={s.shot_id}
                      className={`tl-block tl-shot ${active ? 'selected' : ''}`}
                      style={{ left, width }}
                      title={`第 ${s.index} 镜（${s.duration_sec}秒）：${s.display_text}`}
                      onClick={() => {
                        stopLivePlayback();
                        setPreviewSource('live');
                        setSelectedShotId(s.shot_id);
                        setInspectorTab('image');
                        setPlayhead(s.start_sec + 0.05);
                      }}
                    >
                      {s.image_url && <img src={s.image_url} alt="" className="tl-shot-thumb" />}
                      <strong>镜{String(s.index).padStart(2, '0')}</strong>
                      <span className="tl-dur">{Number(s.duration_sec).toFixed(1)}秒</span>
                    </div>
                  );
                })}
              </div>

              {/* 4. 口播语音轨 */}
              <div className="tl-lane">
                {shots.map((s) => {
                  const left = Math.round(s.start_sec * pxPerSec);
                  const width = Math.max(40, Math.round(s.duration_sec * pxPerSec) - 2);
                  const active = selectedShot?.shot_id === s.shot_id && inspectorTab === 'audio';
                  return (
                    <div
                      key={s.shot_id}
                      className={`tl-block tl-audio ${active ? 'selected' : ''}`}
                      style={{ left, width }}
                      title={`点击试听/修改第 ${s.index} 段配音：${s.spoken_text}`}
                      onClick={() => {
                        setSelectedShotId(s.shot_id);
                        setInspectorTab('audio');
                        playSingleShotAudio(s);
                      }}
                    >
                      <Volume2 size={11} style={{ flexShrink: 0 }} />
                      <span>{s.spoken_text}</span>
                    </div>
                  );
                })}
              </div>

              {/* 5. 展示字幕轨 */}
              <div className="tl-lane">
                {allSubtitleBlocks.map((fb) => {
                  const left = Math.round(fb.start_sec * pxPerSec);
                  const width = Math.max(24, Math.round((fb.end_sec - fb.start_sec) * pxPerSec) - 2);
                  return (
                    <div
                      key={fb.id}
                      className="tl-block tl-sub"
                      style={{ left, width }}
                      title={fb.text}
                      onClick={() => {
                        stopLivePlayback();
                        setPreviewSource('live');
                        setSelectedShotId(fb.shot_id);
                        setInspectorTab('audio');
                        setPlayhead(fb.start_sec + 0.05);
                      }}
                    >
                      <span>{fb.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 一键放大预览弹窗（接近真实手机大屏尺寸，1080×1920 像素级等比预演） */}
      {previewModalOpen && (
        <div
          className="preview-lightbox-backdrop"
          onClick={() => setPreviewModalOpen(false)}
        >
          <div
            className="preview-lightbox-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="preview-lightbox-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <strong style={{ color: '#fff', fontSize: 14 }}>{job.title}</strong>
                {liveShot && previewSource === 'live' && (
                  <span className="lightbox-shot-pill">
                    第 {String(liveShot.index).padStart(2, '0')} / {shots.length} 镜
                  </span>
                )}
                <span style={{ color: '#94a3b8', fontSize: 12.5, fontVariantNumeric: 'tabular-nums' }}>
                  {fmtClock(playhead)} / {fmtClock(totalDuration)}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="segment-group lightbox-seg" style={{ padding: 2 }}>
                  <button
                    className={`segment-btn ${previewSource === 'live' ? 'active' : ''}`}
                    style={{ padding: '4px 11px', fontSize: 12 }}
                    onClick={() => setPreviewSource('live')}
                  >
                    实时预演
                  </button>
                  <button
                    className={`segment-btn ${previewSource === 'mp4' ? 'active' : ''}`}
                    style={{ padding: '4px 11px', fontSize: 12 }}
                    disabled={!job.has_video}
                    onClick={() => {
                      stopLivePlayback();
                      setPreviewSource('mp4');
                    }}
                  >
                    已导出成片
                  </button>
                </div>
                <button
                  className="lightbox-close-btn"
                  title="关闭放大预览 (Esc)"
                  onClick={() => setPreviewModalOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="preview-lightbox-stage-wrap">
              <ScaledPhoneStage
                className="lightbox-phone-stage"
                brollThemeCls={brollThemeCls}
                previewSource={previewSource}
                videoUrl={job.video_url}
                liveShot={liveShot}
                liveChapterBar={liveChapterBar}
                liveInfoCard={liveInfoCard}
                liveSubtitle={liveSubtitle}
                subtitleTheme={styleCfg.subtitle_theme || 'black_outline'}
                isPlaying={isPlaying}
                onSelectChapterBar={() => {
                  if (!liveChapterBar) return;
                  setSelectedBrollId(liveChapterBar.broll_id);
                  setInspectorTab('broll');
                  setPreviewModalOpen(false);
                }}
                onSelectInfoCard={() => {
                  if (!liveInfoCard) return;
                  setSelectedBrollId(liveInfoCard.broll_id);
                  setInspectorTab('broll');
                  setPreviewModalOpen(false);
                }}
              />
            </div>

            {previewSource === 'live' && (
              <div className="preview-lightbox-foot">
                <button className="btn btn-primary btn-sm" onClick={togglePlay}>
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                  {isPlaying ? '暂停' : '播放'}
                </button>
                <input
                  type="range"
                  className="lightbox-scrubber"
                  min={0}
                  max={Math.max(1, totalDuration)}
                  step={0.1}
                  value={Math.min(totalDuration, playhead)}
                  onChange={(e) => {
                    const sec = Number(e.target.value);
                    stopLivePlayback();
                    setPlayhead(sec);
                    const hitS = shots.find((s) => sec >= s.start_sec && sec <= s.end_sec + 0.16);
                    if (hitS) setSelectedShotId(hitS.shot_id);
                  }}
                />
                {liveShot && (
                  <button className="btn btn-sm" onClick={() => playSingleShotAudio(liveShot)}>
                    <Volume2 size={14} />
                    单听第 {liveShot.index} 镜
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
