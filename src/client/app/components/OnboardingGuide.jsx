import React, { useMemo, useState } from 'react';

const MODULES = [
  {
    key: 'llm',
    title: '文本大模型',
    required: '接口地址 + API Key + 模型名',
    hint: '负责脚本结构解析、双轨转写与分镜规划，任何 OpenAI 兼容网关都可以。',
  },
  {
    key: 'image',
    title: '图片生成模型',
    required: '接口地址 + API Key + 模型名',
    hint: '按 9:16 竖屏生成每一镜主画面，需支持 OpenAI 兼容的 /images 接口。',
  },
  {
    key: 'tts',
    title: '语音合成服务',
    required: '端点地址 + API Key + 模型名 / 音色',
    hint: '按句合成口播配音，支持 MiniMax t2a_v2 与 OpenAI /audio/speech 两种协议。',
  },
];

function isConfigured(moduleKey, settings) {
  const cfg = settings?.[moduleKey] || {};
  const hasKey = String(cfg.api_key || '').trim().length > 0;
  const hasAddress = String(cfg.base_url || cfg.endpoint || '').trim().length > 0;
  const hasModel = String(cfg.model || '').trim().length > 0 || moduleKey === 'image';
  return hasKey && hasAddress && hasModel;
}

/**
 * 首次安装引导：插件本身不携带任何密钥，所有 Key 都落在本机数据目录的 SQLite 里。
 * 缺少任何一个服务时在制作台顶部常驻提示，直到用户填好并保存。
 */
export default function OnboardingGuide({ settings, onOpenSettings, onRecheck, showToast }) {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.localStorage.getItem('bvwb.onboarding.dismissed') === '1';
    } catch {
      return false;
    }
  });

  const rows = useMemo(
    () => MODULES.map((m) => ({ ...m, ready: isConfigured(m.key, settings) })),
    [settings],
  );
  const missing = rows.filter((r) => !r.ready);

  if (!settings || !missing.length || dismissed) return null;

  const close = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem('bvwb.onboarding.dismissed', '1');
    } catch {
      /* 忽略无痕模式下的存储失败 */
    }
  };

  return (
    <section className="onboarding-card" role="region" aria-label="首次使用配置引导">
      <div className="onboarding-head">
        <div>
          <strong className="onboarding-title">首次使用：先配置你自己的模型接口</strong>
          <p className="onboarding-lede">
            这个插件不内置任何密钥。你的 API Key 只保存在这台机器的本地数据库里，不会写进代码包、不会上传到任何地方；
            它只会出现在你自己填写的那几个接口地址上。
          </p>
        </div>
        <button className="btn btn-xs" onClick={close} title="不再提示">
          不再提示
        </button>
      </div>

      <ul className="onboarding-list">
        {rows.map((row) => (
          <li key={row.key} className={row.ready ? 'ready' : 'missing'}>
            <span className="onboarding-dot" aria-hidden="true" />
            <span className="onboarding-name">{row.title}</span>
            <span className="onboarding-state">{row.ready ? '已配置' : '待配置'}</span>
            <span className="onboarding-required">{row.required}</span>
            <span className="onboarding-hint">{row.hint}</span>
          </li>
        ))}
      </ul>

      <div className="onboarding-steps">
        <span>① 点右侧「打开配置」</span>
        <span>② 每块填地址、Key、模型，点「测试连通」</span>
        <span>③ 保存后这里会自动变成「已配置」</span>
      </div>

      <div className="onboarding-actions">
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            if (!settings) showToast?.('读取配置失败，请稍后重试', 'error');
            onOpenSettings?.();
          }}
        >
          打开配置
        </button>
        <button className="btn btn-xs" onClick={() => onRecheck?.()}>
          重新检测
        </button>
        <span className="onboarding-note">
          还需要本机有 python3（含 httpx、Pillow）与 ffmpeg 才能生图与导出。
        </span>
      </div>
    </section>
  );
}
