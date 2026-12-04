// DSH 插件里，后端由宿主以 /batch-video-workbench 前缀反向代理，
// 因此所有请求都相对此前缀发出（见包根目录的 index.js）。
export const API_BASE = '/batch-video-workbench';

const BASE = API_BASE;

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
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

export const api = {
  getOverview: () => request('/api/overview'),
  listJobs: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.lexicon_id) qs.set('lexicon_id', params.lexicon_id);
    if (params.search) qs.set('search', params.search);
    return request(`/api/jobs?${qs.toString()}`);
  },
  getJob: (jobId) => request(`/api/jobs/${jobId}`),
  createJobsBatch: (lexiconId, items, runMode = 'auto_to_review', targetShotCount = 18) =>
    request('/api/jobs/batch', {
      method: 'POST',
      body: JSON.stringify({
        lexicon_id: lexiconId,
        items,
        run_mode: runMode,
        target_shot_count: targetShotCount,
      }),
    }),
  deleteJob: (jobId) => request(`/api/jobs/${jobId}`, { method: 'DELETE' }),
  prioritizeJob: (jobId) => request(`/api/jobs/${jobId}/prioritize`, { method: 'POST', body: '{}' }),
  advanceJob: (jobId, payload = {}) =>
    request(`/api/jobs/${jobId}/advance`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  retryJob: (jobId, fromStep = 'parse') =>
    request(`/api/jobs/${jobId}/retry`, {
      method: 'POST',
      body: JSON.stringify({ from_step: fromStep }),
    }),
  renderJob: (jobId) => request(`/api/jobs/${jobId}/render`, { method: 'POST', body: '{}' }),
  replanBroll: (jobId) => request(`/api/jobs/${jobId}/replan-broll`, { method: 'POST', body: '{}' }),
  toggleQueue: (paused) =>
    request('/api/queue/toggle', {
      method: 'POST',
      body: JSON.stringify(paused === undefined ? {} : { paused }),
    }),
  saveParsedDoc: (jobId, payload) =>
    request(`/api/jobs/${jobId}/parsed-doc`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  saveDualTrack: (jobId, dualTrack) =>
    request(`/api/jobs/${jobId}/dual-track`, {
      method: 'PUT',
      body: JSON.stringify({ dual_track: dualTrack }),
    }),
  saveBrolls: (jobId, brollList) =>
    request(`/api/jobs/${jobId}/brolls`, {
      method: 'PUT',
      body: JSON.stringify({ broll: brollList }),
    }),
  updateJobStyle: (jobId, style) =>
    request(`/api/jobs/${jobId}/style`, {
      method: 'PUT',
      body: JSON.stringify(style),
    }),
  updateShot: (jobId, shotId, patch) =>
    request(`/api/jobs/${jobId}/shots/${shotId}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    }),
  regenerateShotImage: (jobId, shotId, payload = {}) =>
    request(`/api/jobs/${jobId}/shots/${shotId}/regenerate-image`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  uploadShotImage: (jobId, shotId, dataUrl) =>
    request(`/api/jobs/${jobId}/shots/${shotId}/upload-image`, {
      method: 'POST',
      body: JSON.stringify({ data_url: dataUrl }),
    }),
  regenerateShotAudio: (jobId, shotId, payload = {}) =>
    request(`/api/jobs/${jobId}/shots/${shotId}/regenerate-audio`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  addTermToLexicon: (jobId, term) =>
    request(`/api/jobs/${jobId}/add-term`, {
      method: 'POST',
      body: JSON.stringify(term),
    }),
  listLexicons: () => request('/api/lexicons'),
  parseKnowledgeToLexicon: (payload) =>
    request('/api/lexicons/parse-knowledge', { method: 'POST', body: JSON.stringify(payload) }),
  createLexicon: (payload) =>
    request('/api/lexicons', { method: 'POST', body: JSON.stringify(payload) }),
  mergeLexiconTerms: (lexId, terms) =>
    request(`/api/lexicons/${lexId}/merge-terms`, { method: 'POST', body: JSON.stringify({ terms }) }),
  updateLexicon: (lexId, payload) =>
    request(`/api/lexicons/${lexId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteLexicon: (lexId) =>
    request(`/api/lexicons/${lexId}`, { method: 'DELETE' }),
  upsertLexiconTerm: (lexId, term) =>
    request(`/api/lexicons/${lexId}/terms`, { method: 'POST', body: JSON.stringify(term) }),
  getSettings: () => request('/api/settings'),
  saveSettings: (settings) =>
    request('/api/settings', { method: 'PUT', body: JSON.stringify(settings) }),
  testSetting: (module, config) =>
    request('/api/settings/test', { method: 'POST', body: JSON.stringify({ module, config }) }),
  async downloadBatchZip(jobIds = []) {
    const res = await fetch(`${BASE}/api/jobs/download-zip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_ids: jobIds }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '批量打包下载失败');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '视频成片打包导出.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
