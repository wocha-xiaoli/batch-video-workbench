import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCheck,
  CheckCircle2,
  Download,
  FilePlus2,
  FileText,
  FileUp,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api, API_BASE } from '../api';

const POLICY_META = {
  lock_frame: { label: '整词锁帧', cls: 'badge-blue' },
  no_split: { label: '词内不拆', cls: 'badge-purple' },
  normal: { label: '普通词条', cls: 'badge-gray' },
};

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const b64 = res.includes(',') ? res.split(',', 2)[1] : res;
      resolve(b64);
    };
    reader.onerror = () => reject(new Error(`读取文件「${file.name}」失败`));
    reader.readAsDataURL(file);
  });
}

function fmtBytes(n) {
  if (!n) return '0 B';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export default function LexiconManager({ lexicons, onRefresh, showToast }) {
  const [selectedLexId, setSelectedLexId] = useState(lexicons[0]?.id || '');
  const [onlyPending, setOnlyPending] = useState(false);
  const [search, setSearch] = useState('');

  // 单条新增 / 编辑弹窗状态
  const [termModalOpen, setTermModalOpen] = useState(false);
  const [editingOriginalDisplay, setEditingOriginalDisplay] = useState('');
  const [termForm, setTermForm] = useState({
    display_term: '',
    spoken_term: '',
    subtitle_policy: 'no_split',
    category: '专业词条',
    needs_confirm: false,
    notes: '',
  });

  // 品牌知识库导入 / 解析两步向导弹窗状态
  const [importOpen, setImportOpen] = useState(false);
  const [importTargetMode, setImportTargetMode] = useState('create'); // create | append
  const [importSourceTab, setImportSourceTab] = useState('ai_knowledge'); // ai_knowledge | structured_file | blank
  const [importStep, setImportStep] = useState(1); // 1: 上传与配置  2: 解析结果审核入库
  const [brandNameInput, setBrandNameInput] = useState('');
  const [knowledgeText, setKnowledgeText] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]); // [{ name, size, content_base64 }]
  const [parsing, setParsing] = useState(false);
  const [savingImport, setSavingImport] = useState(false);
  const [parseMeta, setParseMeta] = useState(null); // { mode_used, extracted_chars, chunks_count, warnings }
  const [draftTerms, setDraftTerms] = useState([]); // [{ ...term, _checked: true, _uid }]

  const currentLex = useMemo(
    () => lexicons.find((l) => l.id === selectedLexId) || lexicons[0] || null,
    [lexicons, selectedLexId]
  );

  const filteredTerms = useMemo(() => {
    if (!currentLex) return [];
    return (currentLex.terms || []).filter((t) => {
      if (onlyPending && !t.needs_confirm) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          (t.display_term || '').toLowerCase().includes(q) ||
          (t.spoken_term || '').toLowerCase().includes(q) ||
          (t.category || '').toLowerCase().includes(q) ||
          (t.notes || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [currentLex, onlyPending, search]);

  // ==================== 现有词典单条管理 ====================

  const openAddTermModal = () => {
    setEditingOriginalDisplay('');
    setTermForm({
      display_term: '',
      spoken_term: '',
      subtitle_policy: 'no_split',
      category: '专业词条',
      needs_confirm: false,
      notes: '',
    });
    setTermModalOpen(true);
  };

  const openEditTermModal = (term) => {
    setEditingOriginalDisplay(term.display_term);
    setTermForm({
      display_term: term.display_term || '',
      spoken_term: term.spoken_term || '',
      subtitle_policy: term.subtitle_policy || 'no_split',
      category: term.category || '专业词条',
      needs_confirm: Boolean(term.needs_confirm),
      notes: term.notes || '',
    });
    setTermModalOpen(true);
  };

  const handleSaveTerm = async () => {
    if (!currentLex) return;
    if (!termForm.display_term.trim() || !termForm.spoken_term.trim()) {
      showToast('请填写标准展示词与标准口播词', 'error');
      return;
    }
    try {
      if (editingOriginalDisplay) {
        const nextTerms = (currentLex.terms || []).map((t) =>
          t.display_term === editingOriginalDisplay
            ? {
                ...t,
                display_term: termForm.display_term.trim(),
                spoken_term: termForm.spoken_term.trim(),
                subtitle_policy: termForm.subtitle_policy,
                category: termForm.category.trim() || '专业词条',
                needs_confirm: Boolean(termForm.needs_confirm),
                notes: termForm.notes.trim(),
              }
            : t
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
      showToast(err.message, 'error');
    }
  };

  const handleConfirmTerm = async (displayTerm) => {
    if (!currentLex) return;
    const nextTerms = currentLex.terms.map((t) =>
      t.display_term === displayTerm ? { ...t, needs_confirm: false } : t
    );
    try {
      await api.updateLexicon(currentLex.id, { terms: nextTerms });
      showToast(`已确认词条「${displayTerm}」生效`);
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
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
      showToast(err.message, 'error');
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
      showToast(err.message, 'error');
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
      setSelectedLexId(nextFallback?.id || '');
      onRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ==================== 品牌知识库上传与智能解析向导 ====================

  const openImportModal = (targetMode = 'create') => {
    setImportTargetMode(targetMode);
    setImportSourceTab('ai_knowledge');
    setImportStep(1);
    setBrandNameInput(targetMode === 'append' && currentLex ? currentLex.brand_name : '');
    setKnowledgeText('');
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
      setUploadedFiles((prev) =>
        importSourceTab === 'structured_file' ? loaded.slice(0, 1) : [...prev, ...loaded]
      );
      if (importTargetMode === 'create' && !brandNameInput.trim() && loaded[0]?.name) {
        const stem = loaded[0].name.replace(/\.[^.]+$/, '');
        setBrandNameInput(stem);
      }
      showToast(`已载入 ${loaded.length} 个知识库文件`);
    } catch (err) {
      showToast(err.message, 'error');
    }
    e.target.value = '';
  };

  const handleRunParse = async () => {
    if (importSourceTab === 'blank') {
      if (!brandNameInput.trim()) {
        showToast('请先输入品牌或项目名称（如：圣象地板）', 'error');
        return;
      }
      setSavingImport(true);
      try {
        const res = await api.createLexicon({
          brand_name: brandNameInput.trim(),
          version: '1.0.0',
          terms: [],
        });
        showToast(`已新建空白品牌词典「${res.lexicon.brand_name}」`);
        setImportOpen(false);
        await onRefresh();
        if (res.lexicon?.id) setSelectedLexId(res.lexicon.id);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setSavingImport(false);
      }
      return;
    }

    if (!uploadedFiles.length && !knowledgeText.trim()) {
      showToast(
        importSourceTab === 'structured_file'
          ? '请先上传标准词典文件（.json / .csv）'
          : '请先上传品牌知识库文档或粘贴文本内容',
        'error'
      );
      return;
    }

    setParsing(true);
    try {
      const res = await api.parseKnowledgeToLexicon({
        brand_name: brandNameInput.trim(),
        mode: importSourceTab,
        text: knowledgeText,
        files: uploadedFiles.map((f) => ({ name: f.name, content_base64: f.content_base64 })),
      });
      if (importTargetMode === 'create' && !brandNameInput.trim() && res.brand_name) {
        setBrandNameInput(res.brand_name);
      }
      const list = (res.terms || []).map((t, i) => ({
        ...t,
        _checked: true,
        _uid: `${Date.now()}_${i}`,
      }));
      setDraftTerms(list);
      setParseMeta({
        mode_used: res.mode_used,
        extracted_chars: res.extracted_chars,
        chunks_count: res.chunks_count,
        warnings: res.warnings || [],
      });
      setImportStep(2);
      showToast(`解析完成，共提取 ${list.length} 条三列词条，请审核后入库`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setParsing(false);
    }
  };

  const updateDraftRow = (uid, patch) => {
    setDraftTerms((prev) => prev.map((r) => (r._uid === uid ? { ...r, ...patch } : r)));
  };

  const checkedDraftTerms = useMemo(
    () => draftTerms.filter((t) => t._checked && (t.display_term || '').trim() && (t.spoken_term || '').trim()),
    [draftTerms]
  );

  const handleConfirmImportSave = async () => {
    if (!checkedDraftTerms.length) {
      showToast('请至少勾选一条有效词条', 'error');
      return;
    }
    if (importTargetMode === 'create' && !brandNameInput.trim()) {
      showToast('请填写品牌或项目名称', 'error');
      return;
    }

    const payloadTerms = checkedDraftTerms.map(({ _checked, _uid, ...rest }) => rest);
    setSavingImport(true);
    try {
      if (importTargetMode === 'append' && currentLex) {
        const res = await api.mergeLexiconTerms(currentLex.id, payloadTerms);
        showToast(`已向「${currentLex.brand_name}」合并入库 ${res.added_or_updated} 条词条`);
        setImportOpen(false);
        await onRefresh();
      } else {
        const res = await api.createLexicon({
          brand_name: brandNameInput.trim(),
          version: '1.0.0',
          terms: payloadTerms,
        });
        showToast(`已创建品牌词典「${res.lexicon.brand_name}」（共 ${res.lexicon.total_terms} 条）`);
        setImportOpen(false);
        await onRefresh();
        if (res.lexicon?.id) setSelectedLexId(res.lexicon.id);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingImport(false);
    }
  };

  const allChecked = draftTerms.length > 0 && draftTerms.every((t) => t._checked);

  return (
    <div className="page-shell">
      <div className="toolbar-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {currentLex && (
            <select
              className="select-control"
              style={{ fontWeight: 600, minWidth: 240 }}
              value={currentLex.id}
              onChange={(e) => {
                setSelectedLexId(e.target.value);
                setOnlyPending(false);
              }}
            >
              {lexicons.map((lx) => (
                <option key={lx.id} value={lx.id}>
                  {lx.brand_name} v{lx.version}（{lx.total_terms} 条）
                </option>
              ))}
            </select>
          )}

          {currentLex && (
            <>
              <button
                className={`badge ${onlyPending ? 'badge-amber' : 'badge-gray'}`}
                style={{ border: '1px solid #fde68a', padding: '6px 12px', cursor: 'pointer' }}
                onClick={() => setOnlyPending((v) => !v)}
              >
                待人工确认：{currentLex.pending_count} 条{onlyPending ? '（已筛选）' : ''}
              </button>

              {currentLex.pending_count > 0 && (
                <button className="btn btn-xs" onClick={handleConfirmAllPending}>
                  <CheckCheck size={13} color="#047857" />
                  一键全部确认
                </button>
              )}

              <input
                className="input-control"
                style={{ width: 200 }}
                placeholder="筛选展示词 / 口播词 / 备注..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => openImportModal('create')}>
            <FileUp size={14} />
            新建 / 解析品牌知识库
          </button>

          {currentLex && (
            <>
              <button
                className="btn"
                title="上传新的产品手册或话术文档，解析后追加合并到当前词典"
                onClick={() => openImportModal('append')}
              >
                <FilePlus2 size={14} color="#2563eb" />
                追加知识库文档
              </button>
              <button className="btn" onClick={openAddTermModal}>
                <Plus size={14} />
                新增单条
              </button>
              <a
                className="btn"
                style={{ textDecoration: 'none' }}
                href={`${API_BASE}/api/lexicons/${currentLex.id}/export`}
              >
                <Download size={14} />
                导出三件套
              </a>
              {lexicons.length > 1 && (
                <button
                  className="btn btn-danger-outline"
                  title="删除当前品牌词典"
                  onClick={handleDeleteLexicon}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {!currentLex ? (
        <div className="card-panel" style={{ padding: 56, textAlign: 'center', color: 'var(--text-muted)' }}>
          <BookOpen size={32} color="#94a3b8" style={{ marginBottom: 10 }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>暂无品牌发音词典</div>
          <div style={{ fontSize: 13, marginTop: 6, marginBottom: 16 }}>
            点击「新建 / 解析品牌知识库」，上传 Word / PDF / Excel / Markdown 文档即可自动提取三列词典
          </div>
          <button className="btn btn-primary" onClick={() => openImportModal('create')}>
            <FileUp size={14} />
            上传品牌知识库建库
          </button>
        </div>
      ) : (
        <div className="card-panel">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '23%' }}>标准展示词（字幕用）</th>
                <th style={{ width: '31%' }}>标准口播词（语音用）与备注</th>
                <th style={{ width: '12%' }}>字幕保护策略</th>
                <th style={{ width: '11%' }}>分类</th>
                <th style={{ width: '9%' }}>状态</th>
                <th style={{ width: '14%', textAlign: 'right' }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredTerms.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                    {currentLex.total_terms === 0
                      ? '当前词典暂无词条，可点击右上角「追加知识库文档」或「新增单条」补充'
                      : '没有匹配的筛选结果'}
                  </td>
                </tr>
              ) : (
                filteredTerms.map((term) => {
                  const pMeta = POLICY_META[term.subtitle_policy] || POLICY_META.normal;
                  return (
                    <tr key={term.display_term}>
                      <td style={{ fontWeight: 600 }}>{term.display_term}</td>
                      <td>
                        <div style={{ color: 'var(--text-primary)' }}>{term.spoken_term}</div>
                        {term.notes && (
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>
                            {term.notes}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${pMeta.cls}`}>{pMeta.label}</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{term.category || '未分类'}</td>
                      <td>
                        {term.needs_confirm ? (
                          <span style={{ color: 'var(--amber-text)', fontWeight: 600, fontSize: 13 }}>待确认</span>
                        ) : (
                          <span style={{ color: 'var(--green-text)', fontWeight: 600, fontSize: 13 }}>已生效</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {term.needs_confirm && (
                          <button
                            className="link-btn"
                            style={{ marginRight: 6 }}
                            onClick={() => handleConfirmTerm(term.display_term)}
                          >
                            <CheckCircle2 size={13} style={{ verticalAlign: '-2px', marginRight: 2 }} />
                            确认
                          </button>
                        )}
                        <button
                          className="btn btn-xs"
                          style={{ marginRight: 5 }}
                          title="编辑词条"
                          onClick={() => openEditTermModal(term)}
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          className="btn btn-xs"
                          title="删除词条"
                          onClick={() => handleDeleteTerm(term.display_term)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          <div
            style={{
              padding: '12px 16px',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: 12.5,
              color: 'var(--text-muted)',
              background: 'var(--bg-subtle)',
            }}
          >
            遵循 <strong>digital-human-script-normalizer</strong> 双轨词典规范：上传多品牌知识库自动生成「展示词 / 纯汉字口播词 / 字幕保护策略」，支持多项目独立管理与质检页一键沉淀。
          </div>
        </div>
      )}

      {/* 单条新增 / 编辑弹窗 */}
      {termModalOpen && (
        <div className="modal-backdrop" onClick={() => setTermModalOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span style={{ fontWeight: 700, fontSize: 15 }}>
                {editingOriginalDisplay ? '编辑三列词条' : '新增三列词条'}
              </span>
              <button className="btn btn-xs" onClick={() => setTermModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <div className="modal-body">
              <label className="field-label">
                <span>标准展示词（字幕原样展示）</span>
                <input
                  className="input-control"
                  placeholder="例如：圣象 F4星三层实木 / ENF级"
                  value={termForm.display_term}
                  onChange={(e) => setTermForm({ ...termForm, display_term: e.target.value })}
                />
              </label>
              <label className="field-label">
                <span>标准口播词（纯汉字安全读法，严禁含数字与无声符号）</span>
                <input
                  className="input-control"
                  placeholder="例如：圣象 F四星三层实木 / E N F级"
                  value={termForm.spoken_term}
                  onChange={(e) => setTermForm({ ...termForm, spoken_term: e.target.value })}
                />
              </label>
              <div className="field-grid-2">
                <label className="field-label">
                  <span>字幕保护策略</span>
                  <select
                    className="select-control"
                    value={termForm.subtitle_policy}
                    onChange={(e) => setTermForm({ ...termForm, subtitle_policy: e.target.value })}
                  >
                    <option value="lock_frame">整词锁帧（严禁跨帧拆分）</option>
                    <option value="no_split">词内不拆（保持词内连续）</option>
                    <option value="normal">普通词条</option>
                  </select>
                </label>
                <label className="field-label">
                  <span>词条分类</span>
                  <input
                    className="input-control"
                    value={termForm.category}
                    onChange={(e) => setTermForm({ ...termForm, category: e.target.value })}
                  />
                </label>
              </div>
              <label className="field-label">
                <span>备注说明（发音口径或备选读法，可选）</span>
                <input
                  className="input-control"
                  placeholder="例如：行业习惯读 F四星 或 福四星"
                  value={termForm.notes}
                  onChange={(e) => setTermForm({ ...termForm, notes: e.target.value })}
                />
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={termForm.needs_confirm}
                  onChange={(e) => setTermForm({ ...termForm, needs_confirm: e.target.checked })}
                />
                <span>标记为「待人工确认」（提醒复核读音口径）</span>
              </label>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setTermModalOpen(false)}>
                取消
              </button>
              <button className="btn btn-primary" onClick={handleSaveTerm}>
                保存词条
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 新建 / 导入并解析品牌知识库两步向导弹窗 */}
      {importOpen && (
        <div className="modal-backdrop" onClick={() => !parsing && !savingImport && setImportOpen(false)}>
          <div
            className="modal-box"
            style={{ width: importStep === 2 ? 'min(960px, 95vw)' : 'min(740px, 94vw)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>
                  {importTargetMode === 'append' && currentLex
                    ? `向「${currentLex.brand_name}」追加解析知识库`
                    : '新建品牌词典 · 上传并解析品牌知识库'}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
                  {importStep === 1
                    ? '按 digital-human-script-normalizer 规范全量扫描 8 类高风险词，自动产出字幕展示词、纯汉字口播词与保护策略'
                    : '请审核以下提取出的三列词条，可直接行内修改口播读法或取消勾选，确认后一键入库'}
                </div>
              </div>
              <button
                className="btn btn-xs"
                disabled={parsing || savingImport}
                onClick={() => setImportOpen(false)}
              >
                <X size={15} />
              </button>
            </div>

            {importStep === 1 ? (
              <>
                <div className="modal-body">
                  {/* 导入方式切换 */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div className="segment-group">
                      <button
                        className={`segment-btn ${importSourceTab === 'ai_knowledge' ? 'active' : ''}`}
                        onClick={() => {
                          setImportSourceTab('ai_knowledge');
                          setUploadedFiles([]);
                        }}
                      >
                        <Sparkles size={13} />
                        AI 解析品牌知识库
                      </button>
                      <button
                        className={`segment-btn ${importSourceTab === 'structured_file' ? 'active' : ''}`}
                        onClick={() => {
                          setImportSourceTab('structured_file');
                          setUploadedFiles([]);
                        }}
                      >
                        <Upload size={13} />
                        直导标准词典（JSON/CSV）
                      </button>
                      {importTargetMode === 'create' && (
                        <button
                          className={`segment-btn ${importSourceTab === 'blank' ? 'active' : ''}`}
                          onClick={() => setImportSourceTab('blank')}
                        >
                          <Plus size={13} />
                          新建空白词典
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 品牌名称 */}
                  <label className="field-label">
                    <span>品牌 / 项目名称</span>
                    <input
                      className="input-control"
                      placeholder="例如：圣象地板 / 美的中央空调（上传文档时也可自动带出文件名）"
                      value={brandNameInput}
                      disabled={importTargetMode === 'append'}
                      onChange={(e) => setBrandNameInput(e.target.value)}
                    />
                  </label>

                  {importSourceTab !== 'blank' && (
                    <>
                      {/* 文件上传区 */}
                      <div className="kb-upload-zone">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--text-primary)' }}>
                              {importSourceTab === 'structured_file'
                                ? '选择已整理好的三列词典文件（.json / .csv）'
                                : '上传品牌知识库文档（支持一次多选合并解析）'}
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                              {importSourceTab === 'structured_file'
                                ? '兼容工作台导出的 lexicon.json / lexicon.csv，无需调用大模型，秒级导入'
                                : '支持 Word (.docx/.doc)、PDF (.pdf)、Excel (.xlsx)、Markdown (.md)、纯文本 (.txt/.csv)'}
                            </div>
                          </div>
                          <label className="btn btn-sm btn-primary">
                            <FileUp size={13} />
                            选择本地文件
                            <input
                              type="file"
                              accept={
                                importSourceTab === 'structured_file'
                                  ? '.json,.csv'
                                  : '.md,.txt,.markdown,.docx,.doc,.pdf,.xlsx,.xlsm,.csv,.rtf'
                              }
                              multiple={importSourceTab !== 'structured_file'}
                              style={{ display: 'none' }}
                              onChange={handleKnowledgeFileSelect}
                            />
                          </label>
                        </div>

                        {uploadedFiles.length > 0 && (
                          <div className="kb-file-list">
                            {uploadedFiles.map((uf, idx) => (
                              <div key={`${uf.name}_${idx}`} className="kb-file-chip">
                                <FileText size={13} color="#2563eb" />
                                <span style={{ fontWeight: 500 }}>{uf.name}</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>{fmtBytes(uf.size)}</span>
                                <button
                                  type="button"
                                  className="icon-ghost-btn"
                                  onClick={() => setUploadedFiles((prev) => prev.filter((_, i) => i !== idx))}
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 直接粘贴文本区 */}
                      <label className="field-label">
                        <span>
                          {importSourceTab === 'structured_file'
                            ? '或直接粘贴 CSV / JSON 词典内容（可选）'
                            : '或直接粘贴品牌知识库正文（可与上方上传文件同时使用）'}
                        </span>
                        <textarea
                          className="textarea-control"
                          rows={7}
                          style={{ lineHeight: 1.55 }}
                          placeholder={
                            importSourceTab === 'structured_file'
                              ? '标准展示词,标准口播词,字幕保护代码,词条类型\n圣象 F4星,圣象 F四星,lock_frame,产品等级'
                              : '粘贴产品手册、型号参数表、环保标准、技术卖点或常见错读说明，例如：\n圣象三层实木地板采用 Valinge 5G 大锁扣技术，环保达到 ENF级（≤0.025mg/m³）与日本 F4星标准，符合 GB/T 39600-2021...'
                          }
                          value={knowledgeText}
                          onChange={(e) => setKnowledgeText(e.target.value)}
                        />
                      </label>
                    </>
                  )}
                </div>

                <div className="modal-footer">
                  <button className="btn" disabled={parsing || savingImport} onClick={() => setImportOpen(false)}>
                    取消
                  </button>
                  <button
                    className="btn btn-primary"
                    disabled={parsing || savingImport}
                    onClick={handleRunParse}
                  >
                    {parsing || savingImport ? (
                      <>
                        <Loader2 size={14} className="spin" />
                        {importSourceTab === 'blank' ? '正在创建...' : '正在按规范提取三列词典...'}
                      </>
                    ) : importSourceTab === 'blank' ? (
                      <>
                        <Plus size={14} />
                        创建空白品牌词典
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        {importSourceTab === 'structured_file' ? '解析并预览词典' : '开始智能解析'}
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="modal-body" style={{ gap: 10 }}>
                  {/* 顶部审核统计与名称确认 */}
                  <div className="kb-preview-summary">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>词典名称：</span>
                        <input
                          className="input-control"
                          style={{ width: 220, padding: '4px 9px', fontWeight: 600 }}
                          disabled={importTargetMode === 'append'}
                          value={brandNameInput}
                          onChange={(e) => setBrandNameInput(e.target.value)}
                        />
                      </label>
                      <span className="badge badge-blue">已勾选 {checkedDraftTerms.length} / {draftTerms.length} 条</span>
                      <span className="badge badge-purple">
                        锁帧 {draftTerms.filter((t) => t._checked && t.subtitle_policy === 'lock_frame').length} 条
                      </span>
                      <span className="badge badge-amber">
                        待人工确认 {draftTerms.filter((t) => t._checked && t.needs_confirm).length} 条
                      </span>
                    </div>
                    {parseMeta && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        已扫描 {parseMeta.extracted_chars} 字（分 {parseMeta.chunks_count} 段 · {parseMeta.mode_used}）
                      </div>
                    )}
                  </div>

                  {parseMeta?.warnings?.length > 0 && (
                    <div className="kb-warning-box">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, marginBottom: 4 }}>
                        <AlertTriangle size={14} />
                        门禁自检发现 {parseMeta.warnings.length} 条口播词风险提示（建议下方直接修改）：
                      </div>
                      <div style={{ fontSize: 12, lineHeight: 1.5 }}>
                        {parseMeta.warnings.slice(0, 5).map((w, i) => (
                          <div key={i}>• {w}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 可编辑审核表 */}
                  <div className="kb-preview-table-wrap">
                    <table className="data-table kb-preview-table">
                      <thead>
                        <tr>
                          <th style={{ width: 38, textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={allChecked}
                              onChange={(e) =>
                                setDraftTerms((prev) => prev.map((r) => ({ ...r, _checked: e.target.checked })))
                              }
                            />
                          </th>
                          <th style={{ width: '24%' }}>标准展示词（字幕用）</th>
                          <th style={{ width: '32%' }}>标准口播词（语音用，可直接改）</th>
                          <th style={{ width: '15%' }}>字幕保护策略</th>
                          <th style={{ width: '12%' }}>分类</th>
                          <th style={{ width: '12%' }}>确认状态</th>
                        </tr>
                      </thead>
                      <tbody>
                        {draftTerms.map((row) => (
                          <tr key={row._uid} style={{ opacity: row._checked ? 1 : 0.45 }}>
                            <td style={{ textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                checked={row._checked}
                                onChange={(e) => updateDraftRow(row._uid, { _checked: e.target.checked })}
                              />
                            </td>
                            <td>
                              <input
                                className="input-control kb-cell-input"
                                style={{ fontWeight: 600 }}
                                value={row.display_term}
                                onChange={(e) => updateDraftRow(row._uid, { display_term: e.target.value })}
                              />
                            </td>
                            <td>
                              <input
                                className="input-control kb-cell-input"
                                value={row.spoken_term}
                                onChange={(e) => updateDraftRow(row._uid, { spoken_term: e.target.value })}
                              />
                              {row.notes && (
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                                  {row.notes}
                                </div>
                              )}
                            </td>
                            <td>
                              <select
                                className="select-control kb-cell-input"
                                value={row.subtitle_policy}
                                onChange={(e) => updateDraftRow(row._uid, { subtitle_policy: e.target.value })}
                              >
                                <option value="lock_frame">整词锁帧</option>
                                <option value="no_split">词内不拆</option>
                                <option value="normal">普通词条</option>
                              </select>
                            </td>
                            <td>
                              <input
                                className="input-control kb-cell-input"
                                value={row.category || ''}
                                onChange={(e) => updateDraftRow(row._uid, { category: e.target.value })}
                              />
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`badge ${row.needs_confirm ? 'badge-amber' : 'badge-green'}`}
                                style={{ border: 'none', cursor: 'pointer' }}
                                title="点击切换确认状态"
                                onClick={() => updateDraftRow(row._uid, { needs_confirm: !row.needs_confirm })}
                              >
                                {row.needs_confirm ? '待确认' : '已确认'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
                  <button
                    className="btn"
                    disabled={savingImport}
                    onClick={() => setImportStep(1)}
                  >
                    返回上一步
                  </button>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn" disabled={savingImport} onClick={() => setImportOpen(false)}>
                      取消
                    </button>
                    <button
                      className="btn btn-primary"
                      disabled={savingImport || checkedDraftTerms.length === 0}
                      onClick={handleConfirmImportSave}
                    >
                      {savingImport ? <Loader2 size={14} className="spin" /> : <CheckCircle2 size={14} />}
                      {importTargetMode === 'append' && currentLex
                        ? `合并追加到「${currentLex.brand_name}」（${checkedDraftTerms.length} 条）`
                        : `保存为新品牌词典（${checkedDraftTerms.length} 条）`}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
