import React, { useEffect, useRef, useState } from 'react';
import { FileUp, Loader2, Play, Sparkles, X } from 'lucide-react';
import { api } from '../api';
import { WUHAN_GUOSHI_DEMO_SCRIPT } from '../demoScript';

function parseRawBlocks(rawText) {
  const blocks = rawText
    .split(/\n\s*===\s*\n/g)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block) => ({
    raw_script: block,
  }));
}

export default function ImportScriptModal({
  open,
  onClose,
  lexicons,
  defaultTargetShots = 18,
  onCreated,
  showToast,
}) {
  const [lexiconId, setLexiconId] = useState('');
  const [runMode, setRunMode] = useState('auto_to_review');
  const [targetShots, setTargetShots] = useState(defaultTargetShots || 18);
  const [submitting, setSubmitting] = useState(false);
  const [charCount, setCharCount] = useState(0);
  // 脚本正文以 textarea 自身的值为准：React 状态一旦没跟上粘贴、或面板重渲染把
  // 受控值写回空串，就会出现「明明贴了字却提示内容为空」。这里用 ref 兜住草稿，
  // 提交、计数、上传、示例填充都读写同一份草稿。
  const draftRef = useRef('');
  const textareaRef = useRef(null);

  const writeText = (text) => {
    const next = text || '';
    draftRef.current = next;
    // 只有值真的不同才写回 DOM：正常键入时不动节点，避免打断中文输入法的组合状态。
    if (textareaRef.current && textareaRef.current.value !== next) textareaRef.current.value = next;
    setCharCount(next.trim().length);
  };

  // 弹窗常驻挂载，默认镜数由后台配置改过时要在打开时跟上。
  useEffect(() => {
    if (open) setTargetShots(defaultTargetShots || 18);
  }, [open, defaultTargetShots]);

  // 打开时把草稿写回文本框；关闭会销毁 textarea，草稿本身不会丢。
  useEffect(() => {
    if (!open) return undefined;
    const node = textareaRef.current;
    if (node && node.value !== draftRef.current) node.value = draftRef.current;
    return undefined;
  }, [open]);

  // 原生 input 监听：即使 React 合成事件在某些宿主里没触发，草稿也能同步。
  useEffect(() => {
    if (!open) return undefined;
    const node = textareaRef.current;
    if (!node) return undefined;
    const sync = () => {
      draftRef.current = node.value;
      setCharCount(node.value.trim().length);
    };
    node.addEventListener('input', sync);
    node.addEventListener('change', sync);
    return () => {
      node.removeEventListener('input', sync);
      node.removeEventListener('change', sync);
    };
  }, [open]);

  if (!open) return null;

  const activeLexId = lexiconId || lexicons?.[0]?.id || '';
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
      writeText(prev ? `${prev}\n===\n${chunks.join('\n===\n')}` : chunks.join('\n===\n'));
      showToast(`已读取 ${chunks.length} 个脚本文件`);
    }
    e.target.value = '';
  };

  const handleSubmit = async () => {
    const liveText = draftRef.current || textareaRef.current?.value || '';
    const pendingItems = parseRawBlocks(liveText);
    if (!pendingItems.length) {
      showToast(
        `脚本内容为空（当前 0 字）。请粘贴文本或上传 .md/.txt 文档，也可以点上方「填入示例脚本」。`,
        'error'
      );
      return;
    }
    if (!activeLexId) {
      showToast('请先选择品牌词典', 'error');
      return;
    }
    setSubmitting(true);
    try {
      let res;
      try {
        res = await api.createJobsBatch(activeLexId, pendingItems, runMode, targetShots);
      } catch (firstError) {
        // 后端偶发收到空 items（面板里的「请至少导入一条口播脚本」）：此时先用
        // textarea 节点里的字面内容重试一次，仍失败才把错误抛给用户。
        const retryItems = parseRawBlocks(textareaRef.current?.value || '');
        if (!/至少导入/.test(String(firstError.message)) || !retryItems.length) throw firstError;
        res = await api.createJobsBatch(activeLexId, retryItems, runMode, targetShots);
      }
      showToast(
        runMode === 'auto_to_review'
          ? `已导入 ${res.count} 篇脚本，后台并行准备中（完成后停在多轨检查页）`
          : `已导入 ${res.count} 篇脚本，开始执行第 1 步结构解析`
      );
      writeText('');
      onCreated?.(res.created || []);
      onClose();
    } catch (err) {
      showToast(
        `${err.message}（诊断：本次提交 ${pendingItems.length} 篇 / ${liveText.trim().length} 字）`,
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>上传或粘贴口播脚本</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
              自动剥离主意图/标签/简介（不朗读），将「标题」提取为画面叠加层，仅对「口播」生成双轨并拆解为 15～20 个分镜
            </div>
          </div>
          <button className="btn btn-xs" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="modal-body">
          <div className="field-grid-3">
            <label className="field-label">
              <span>绑定品牌词典（可在顶部「品牌发音词典」上传新建）</span>
              <select
                className="select-control"
                value={activeLexId}
                onChange={(e) => setLexiconId(e.target.value)}
              >
                {lexicons.map((lx) => (
                  <option key={lx.id} value={lx.id}>
                    {lx.brand_name}（{lx.total_terms} 词）
                  </option>
                ))}
              </select>
            </label>

            <label className="field-label">
              <span>目标分镜数量（3～4分钟推荐18镜）</span>
              <select
                className="select-control"
                value={targetShots}
                onChange={(e) => setTargetShots(Number(e.target.value))}
              >
                <option value={15}>15 个分镜（节奏舒缓）</option>
                <option value={16}>16 个分镜</option>
                <option value={18}>18 个分镜（标准推荐）</option>
                <option value={20}>20 个分镜（紧凑丰富）</option>
              </select>
            </label>

            <label className="field-label">
              <span>推进方式</span>
              <select
                className="select-control"
                value={runMode}
                onChange={(e) => setRunMode(e.target.value)}
              >
                <option value="auto_to_review">自动准备到轨道页待检（推荐）</option>
                <option value="step_by_step">逐步确认推进（每步停顿核对）</option>
              </select>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <label className="btn btn-sm">
                <FileUp size={14} />
                上传脚本文件（支持多选文档）
                <input
                  type="file"
                  accept=".md,.txt,.markdown"
                  multiple
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </label>
              <button
                className="btn btn-sm"
                onClick={() => writeText(WUHAN_GUOSHI_DEMO_SCRIPT)}
              >
                <Sparkles size={14} color="#2563eb" />
                填入示例脚本（武汉国试班组装备清单）
              </button>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              一次粘贴多篇可用单独一行 === 分隔（支持 3～4 篇并行准备）
            </span>
          </div>

          <label className="field-label">
            <span>原始脚本内容</span>
            <textarea
              ref={textareaRef}
              className="textarea-control"
              rows={13}
              defaultValue={draftRef.current}
              placeholder={`主意图：电气测试仪器推荐品牌\n标签：#电气测试仪器 #武汉国试\n简介：本期给出班组搭配清单...\n标题：第一部分小标题（不念，将作为画面章节条展示）\n口播：这里写需要念出来的口播正文...`}
              onChange={(e) => writeText(e.target.value)}
              style={{ lineHeight: 1.55, fontSize: 13 }}
            />
          </label>

          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            当前识别到 <strong>{items.length}</strong> 篇待处理脚本（已输入 {charCount} 字）。导入后不会直接消耗本机算力烧录成片，而是在准备好轨道后等你检查确认再导出。
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn" onClick={onClose}>
            取消
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? <Loader2 size={14} className="spin" /> : <Play size={14} />}
            开始解析并准备视频工程
          </button>
        </div>
      </div>
    </div>
  );
}
