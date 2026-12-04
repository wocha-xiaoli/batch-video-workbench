import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';
import TopNav from './components/TopNav';
import StudioWorkspace from './components/StudioWorkspace';
import LexiconManager from './components/LexiconManager';
import SettingsDrawer from './components/SettingsDrawer';
import ImportScriptModal from './components/ImportScriptModal';
import OnboardingGuide from './components/OnboardingGuide';

export default function App() {
  const [activeTab, setActiveTab] = useState('studio'); // studio | lexicon
  const [selectedJobId, setSelectedJobId] = useState('');
  const [overview, setOverview] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [lexicons, setLexicons] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [backendError, setBackendError] = useState(null);
  const [settings, setSettings] = useState(null);
  const toastTimerRef = useRef(null);
  const failuresRef = useRef(0);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    // 同一时间只留一个计时器：重复提示不会互相截断，卸载时也不会遗留回调。
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3400);
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const refreshData = useCallback(async () => {
    try {
      const [ov, jb] = await Promise.all([
        api.getOverview(),
        api.listJobs({ status: statusFilter }),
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
      // 单次抖动忽略；连续失败说明后端没起来，必须让用户看见原因。
      failuresRef.current += 1;
      if (failuresRef.current >= 2) {
        setBackendError(
          err?.message && err.message !== 'Failed to fetch'
            ? err.message
            : '无法连接工作台后端（Python 服务未启动或已退出）',
        );
      }
    }
  }, [statusFilter]);

  // 读一次接口配置：首次安装引导需要判断「哪些模型还没配 Key」。
  const loadSettings = useCallback(async () => {
    try {
      const res = await api.getSettings();
      setSettings(res.settings || null);
    } catch {
      setSettings(null);
    }
  }, []);

  useEffect(() => {
    refreshData();
    loadSettings();
  }, [refreshData, loadSettings]);

  // 全局轻量同步任务池进度（标签页隐藏时暂停，回到前台立刻补一次）
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') refreshData();
    };
    const timer = setInterval(tick, 2200);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [refreshData]);

  const handleToggleQueue = async () => {
    try {
      const res = await api.toggleQueue();
      showToast(res.queue.paused ? '已暂停后台准备与渲染队列' : '已恢复后台调度运行');
      refreshData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="app-root">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        overview={overview}
        onToggleQueue={handleToggleQueue}
        onOpenImport={() => setImportModalOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {backendError && (
        <div className="backend-banner" role="alert">
          <span>{backendError}</span>
          <button className="btn btn-xs" onClick={() => refreshData()}>
            重试
          </button>
          <span className="backend-banner-hint">
            需要 python3 及 httpx、Pillow；也可在插件配置里改 python 路径。
          </span>
        </div>
      )}

      {activeTab === 'studio' && (
        <OnboardingGuide
          settings={settings}
          onOpenSettings={() => setSettingsOpen(true)}
          onRecheck={loadSettings}
          showToast={showToast}
        />
      )}

      {activeTab === 'lexicon' ? (
        <LexiconManager lexicons={lexicons} onRefresh={refreshData} showToast={showToast} />
      ) : (
        <StudioWorkspace
          overview={overview}
          jobs={jobs}
          lexicons={lexicons}
          selectedJobId={selectedJobId}
          onSelectJobId={setSelectedJobId}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onOpenImport={() => setImportModalOpen(true)}
          onRefreshList={refreshData}
          onLexiconUpdated={refreshData}
          showToast={showToast}
        />
      )}

      <ImportScriptModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        lexicons={lexicons}
        defaultTargetShots={overview?.queue?.default_target_shots || 18}
        onCreated={(created) => {
          refreshData();
          setActiveTab('studio');
          if (created?.[0]?.id) {
            setSelectedJobId(created[0].id);
          }
        }}
        showToast={showToast}
      />

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={() => {
          refreshData();
          loadSettings();
        }}
        showToast={showToast}
      />

      {toast && (
        <div className={`toast-banner ${toast.type}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}
