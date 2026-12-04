import React, { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, Gauge, Image, Loader2, Mic, X } from 'lucide-react';
import { api } from '../api';

export default function SettingsDrawer({ open, onClose, onSaved, showToast }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [testingKey, setTestingKey] = useState('');
  const [testResults, setTestResults] = useState({});

  useEffect(() => {
    if (open) {
      api
        .getSettings()
        .then((res) => setForm(res.settings))
        .catch((err) => showToast(err.message, 'error'));
    }
  }, [open]);

  if (!open || !form) return null;

  const updateMod = (mod, patch) => {
    setForm((prev) => ({
      ...prev,
      [mod]: { ...(prev[mod] || {}), ...patch },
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
      setTestingKey('');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.saveSettings(form);
      showToast('接口与双池并发配置已保存生效');
      onSaved?.();
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const renderBadge = (mod) => {
    const hasKey = Boolean((form[mod]?.api_key || form[mod]?.fallback_api_key || '').trim());
    return hasKey ? (
      <span className="badge badge-green">云端密钥已就绪</span>
    ) : (
      <span className="badge badge-blue">本地兜底模式</span>
    );
  };

  const pipe = form.pipeline || {};

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>接口与双池并发配置</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              云端准备支持多任务并行，本地成片合成采用独立硬件编码队列保护电脑性能
            </div>
          </div>
          <button className="btn btn-xs" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="drawer-body">
          {/* 0. 全局并发与硬件加速 */}
          <div className="config-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Gauge size={15} color="#0284c7" />
                任务并行与本机硬件编码
              </strong>
              <span className="badge badge-blue">推荐 3 并行 + 1 硬编</span>
            </div>

            <div className="field-grid-2">
              <label className="field-label">
                <span>云端准备并行任务数（1～5）</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  className="input-control"
                  value={pipe.prep_concurrency ?? 3}
                  onChange={(e) => updateMod('pipeline', { prep_concurrency: Number(e.target.value) || 3 })}
                />
              </label>
              <label className="field-label">
                <span>本地导出合成并发数（1～2）</span>
                <input
                  type="number"
                  min={1}
                  max={2}
                  className="input-control"
                  value={pipe.render_concurrency ?? 1}
                  onChange={(e) => updateMod('pipeline', { render_concurrency: Number(e.target.value) || 1 })}
                />
              </label>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
              <span>开启苹果芯片硬件视频编码加速</span>
              <input
                type="checkbox"
                checked={pipe.hw_accel !== false}
                onChange={(e) => updateMod('pipeline', { hw_accel: e.target.checked })}
              />
            </label>
          </div>

          {/* 1. 文本大模型 */}
          <div className="config-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Cpu size={15} color="#2563eb" />
                文本大模型（解析 / 双轨 / 拆镜 / 叠加卡）
              </strong>
              {renderBadge('llm')}
            </div>

            <label className="field-label">
              <span>主接口地址</span>
              <input
                className="input-control"
                value={form.llm.base_url || ''}
                onChange={(e) => updateMod('llm', { base_url: e.target.value })}
                placeholder="https://api.openai.com/v1"
              />
            </label>

            <div className="field-grid-2">
              <label className="field-label">
                <span>模型名称</span>
                <input
                  className="input-control"
                  value={form.llm.model || ''}
                  onChange={(e) => updateMod('llm', { model: e.target.value })}
                />
              </label>
              <label className="field-label">
                <span>访问密钥</span>
                <input
                  type="password"
                  className="input-control"
                  value={form.llm.api_key || ''}
                  onChange={(e) => updateMod('llm', { api_key: e.target.value })}
                />
              </label>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: testResults.llm?.ok === false ? 'var(--red-text)' : 'var(--text-muted)' }}>
                {testResults.llm?.message || (form.llm.fallback_base_url ? '已配置公网备用通道自动回落' : '')}
              </span>
              <button className="btn btn-xs" onClick={() => handleTest('llm')} disabled={testingKey === 'llm'}>
                {testingKey === 'llm' ? <Loader2 size={12} className="spin" /> : '测试连通'}
              </button>
            </div>
          </div>

          {/* 2. 图片生成模型 */}
          <div className="config-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Image size={15} color="#059669" />
                图片生成模型（竖屏分镜底图）
              </strong>
              {renderBadge('image')}
            </div>

            <label className="field-label">
              <span>生图接口地址</span>
              <input
                className="input-control"
                value={form.image.base_url || ''}
                onChange={(e) => updateMod('image', { base_url: e.target.value })}
              />
            </label>

            <div className="field-grid-2">
              <label className="field-label">
                <span>生图模型标识</span>
                <input
                  className="input-control"
                  value={form.image.model || ''}
                  onChange={(e) => updateMod('image', { model: e.target.value })}
                />
              </label>
              <label className="field-label">
                <span>单任务并发生图数</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  className="input-control"
                  value={form.image.max_concurrency ?? 4}
                  onChange={(e) => updateMod('image', { max_concurrency: Number(e.target.value) || 4 })}
                />
              </label>
            </div>

            <label className="field-label">
              <span>生图访问密钥</span>
              <input
                type="password"
                className="input-control"
                value={form.image.api_key || ''}
                onChange={(e) => updateMod('image', { api_key: e.target.value })}
              />
            </label>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: testResults.image?.ok === false ? 'var(--red-text)' : 'var(--text-muted)' }}>
                {testResults.image?.message || ''}
              </span>
              <button className="btn btn-xs" onClick={() => handleTest('image')} disabled={testingKey === 'image'}>
                {testingKey === 'image' ? <Loader2 size={12} className="spin" /> : '测试连通'}
              </button>
            </div>
          </div>

          {/* 3. 语音合成服务（兼容 MiniMax t2a_v2 与 OpenAI /audio/speech 双协议） */}
          <div className="config-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Mic size={15} color="#7c3aed" />
                语音合成服务（配音音源）
              </strong>
              {renderBadge('tts')}
            </div>

            <div className="field-grid-2">
              <label className="field-label">
                <span>接口协议模式</span>
                <select
                  className="select-control"
                  value={form.tts.provider || 'auto'}
                  onChange={(e) => updateMod('tts', { provider: e.target.value })}
                >
                  <option value="auto">自动识别（兼容双协议）</option>
                  <option value="tokendance_minimax">MiniMax t2a_v2 协议</option>
                  <option value="openai_compatible">OpenAI 兼容语音接口（/audio/speech）</option>
                  <option value="local_macos">本机离线中文语音</option>
                </select>
              </label>

              <label className="field-label">
                <span>语音模型标识</span>
                <input
                  className="input-control"
                  value={form.tts.model || ''}
                  onChange={(e) => updateMod('tts', { model: e.target.value })}
                  placeholder="minimax-speech-2.8-hd 或 tts-1"
                />
              </label>
            </div>

            <label className="field-label">
              <span>完整端点地址（或基础接口地址）</span>
              <input
                className="input-control"
                value={form.tts.endpoint || form.tts.base_url || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.includes('/t2a_v2') || val.includes('/audio/speech')) {
                    updateMod('tts', { endpoint: val, base_url: '' });
                  } else {
                    updateMod('tts', { base_url: val, endpoint: '' });
                  }
                }}
                placeholder="https://your-provider.example.com/v1/t2a_v2"
              />
            </label>

            <div className="field-grid-3">
              <label className="field-label">
                <span>音色编号</span>
                <input
                  className="input-control"
                  value={form.tts.voice || ''}
                  onChange={(e) => updateMod('tts', { voice: e.target.value })}
                  placeholder="male-qn-qingse"
                />
              </label>
              <label className="field-label">
                <span>语速倍率</span>
                <input
                  type="number"
                  step={0.05}
                  min={0.75}
                  max={1.8}
                  className="input-control"
                  value={form.tts.speed ?? 1.15}
                  onChange={(e) => updateMod('tts', { speed: Number(e.target.value) || 1.15 })}
                />
              </label>
              <label className="field-label">
                <span>并发合成数</span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  className="input-control"
                  value={form.tts.max_concurrency ?? 3}
                  onChange={(e) => updateMod('tts', { max_concurrency: Number(e.target.value) || 3 })}
                />
              </label>
            </div>

            <label className="field-label">
              <span>语音服务密钥</span>
              <input
                type="password"
                className="input-control"
                value={form.tts.api_key || ''}
                onChange={(e) => updateMod('tts', { api_key: e.target.value })}
              />
            </label>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: testResults.tts?.ok === false ? 'var(--red-text)' : 'var(--text-muted)' }}>
                {testResults.tts?.message || ''}
              </span>
              <button className="btn btn-xs" onClick={() => handleTest('tts')} disabled={testingKey === 'tts'}>
                {testingKey === 'tts' ? <Loader2 size={12} className="spin" /> : '实测语音合成'}
              </button>
            </div>
          </div>
        </div>

        <div className="drawer-footer">
          <button className="btn" onClick={onClose}>
            取消
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 size={14} className="spin" /> : <CheckCircle2 size={14} />}
            保存配置
          </button>
        </div>
      </aside>
    </div>
  );
}
