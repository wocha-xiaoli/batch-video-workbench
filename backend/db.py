"""SQLite 持久化存储层：品牌词典、多任务并行池、六步工作流状态与模型接口配置。"""

from __future__ import annotations

import json
import os
import sqlite3
import threading
import time
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

from .config import (
    DATA_DIR,
    DB_PATH,
    SAMPLE_LEXICON_PATH,
    STUDIO_DATA_DIR,
    WORKSPACE_BRAND_LEXICONS_DIR,
    ensure_dirs,
)

_DB_LOCK = threading.RLock()

STEP_ORDER = ["parse", "dual_track", "storyboard", "tts", "broll", "render"]

DEFAULT_SETTINGS: Dict[str, Dict[str, Any]] = {
    "pipeline": {
        "label": "全局并发与渲染引擎配置",
        "prep_concurrency": 3,       # 云端准备池并发任务数（默认同时准备 3 个任务，可调 1~5）
        "render_concurrency": 1,     # 本地 FFmpeg 导出并发数（默认 1 路独立硬编，可调 1~2）
        "default_target_shots": 18,  # 默认分镜拆解数量（15~20 镜）
        "hw_accel": True,            # 开启 macOS VideoToolbox 硬件编码加速
    },
    "llm": {
        "label": "文本大模型（结构解析 / 双轨转写 / 分镜与叠加卡规划）",
        "provider": "openai_compatible",
        # 出厂留空：首次安装由用户在面板里填写自己的 OpenAI 兼容网关与 Key。
        "base_url": "",
        "api_key": "",
        "model": "",
        "fallback_base_url": "",
        "fallback_api_key": "",
        "fallback_model": "",
        "max_concurrency": 3,
        "cooldown_sec": 0.2,
        "enabled": True,
    },
    "image": {
        "label": "图片生成模型（9:16 竖屏分镜主画面）",
        "provider": "openai_compatible",
        "base_url": "",
        "api_key": "",
        "model": "",
        "fallback_base_url": "",
        "fallback_api_key": "",
        "fallback_model": "",
        "size": "864x1536",
        "max_concurrency": 4,
        "cooldown_sec": 0.3,
        "enabled": True,
    },
    "tts": {
        "label": "语音合成服务（口播配音 · 兼容 MiniMax t2a_v2 与 OpenAI /audio/speech 双协议）",
        "provider": "auto",          # auto | tokendance_minimax | openai_compatible | local_macos
        "base_url": "",
        "endpoint": "",
        "api_key": "",
        "model": "",
        "voice": "male-qn-qingse",
        "speed": 1.15,
        "max_concurrency": 3,
        "cooldown_sec": 0.2,
        "enabled": True,
    },
    "asr": {
        "label": "语音识别服务（可选读音复核）",
        "provider": "openai_compatible",
        "base_url": "",
        "api_key": "",
        "model": "whisper-1",
        "auto_check": False,
        "max_concurrency": 1,
        "cooldown_sec": 0.5,
        "enabled": True,
    },
}


def _now_iso() -> str:
    return time.strftime("%Y-%m-%d %H:%M:%S")


def get_conn() -> sqlite3.Connection:
    ensure_dirs()
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False, timeout=30.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


def init_db() -> None:
    with _DB_LOCK:
        conn = get_conn()
        try:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS lexicons (
                    id TEXT PRIMARY KEY,
                    brand_name TEXT NOT NULL,
                    version TEXT NOT NULL DEFAULT '1.0.0',
                    terms_json TEXT NOT NULL,
                    source_path TEXT DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS jobs (
                    id TEXT PRIMARY KEY,
                    seq_no INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    lexicon_id TEXT NOT NULL,
                    raw_script TEXT NOT NULL,
                    run_mode TEXT NOT NULL DEFAULT 'auto_to_review',
                    target_step TEXT NOT NULL DEFAULT 'broll',
                    target_shot_count INTEGER NOT NULL DEFAULT 18,
                    status TEXT NOT NULL DEFAULT 'queued',
                    priority INTEGER NOT NULL DEFAULT 0,
                    current_step TEXT NOT NULL DEFAULT 'parse',
                    steps_json TEXT NOT NULL,
                    progress_text TEXT NOT NULL DEFAULT '等待并行池调度',
                    anomaly_count INTEGER NOT NULL DEFAULT 0,
                    anomaly_summary TEXT NOT NULL DEFAULT '',
                    parsed_doc_json TEXT DEFAULT '{}',
                    dual_track_json TEXT DEFAULT '{}',
                    storyboard_json TEXT DEFAULT '[]',
                    broll_json TEXT DEFAULT '[]',
                    style_json TEXT NOT NULL,
                    output_video_path TEXT DEFAULT '',
                    duration_sec REAL NOT NULL DEFAULT 0,
                    timeline_dirty INTEGER NOT NULL DEFAULT 0,
                    error_message TEXT DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS kv_store (
                    key TEXT PRIMARY KEY,
                    value_json TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                """
            )
            # 平滑迁移已有旧表列
            existing_cols = {
                r["name"] for r in conn.execute("PRAGMA table_info(jobs)").fetchall()
            }
            migrations = [
                ("run_mode", "TEXT NOT NULL DEFAULT 'auto_to_review'"),
                ("target_step", "TEXT NOT NULL DEFAULT 'broll'"),
                ("target_shot_count", "INTEGER NOT NULL DEFAULT 18"),
                ("parsed_doc_json", "TEXT DEFAULT '{}'"),
                ("broll_json", "TEXT DEFAULT '[]'"),
                ("timeline_dirty", "INTEGER NOT NULL DEFAULT 0"),
            ]
            for col_name, col_def in migrations:
                if col_name not in existing_cols:
                    conn.execute(f"ALTER TABLE jobs ADD COLUMN {col_name} {col_def}")
            conn.commit()
        finally:
            conn.close()

        _seed_default_kv()
        _sync_local_studio_credentials()
        _seed_workspace_lexicons()
        _relocate_media_paths()


def _resolve_local_data_path(raw_path: str) -> str:
    """将分享包中的相对路径或异机绝对路径自动映射到本机 DATA_DIR。"""
    p = (raw_path or "").strip()
    if not p:
        return ""
    if Path(p).exists():
        return p
    norm = p.replace("\\", "/")
    marker = "data/jobs/"
    idx = norm.find(marker)
    if idx >= 0:
        rel = norm[idx + len("data/") :]
        cand = DATA_DIR / rel
        if cand.exists():
            return str(cand)
    return p


def _relocate_media_paths() -> None:
    """启动时自动修正数据库中的成片与分镜音视频路径，确保项目拷贝到其他机器后可直接使用。"""
    with _DB_LOCK:
        conn = get_conn()
        try:
            rows = conn.execute(
                "SELECT id, output_video_path, storyboard_json FROM jobs"
            ).fetchall()
            for r in rows:
                changed = False
                new_vp = _resolve_local_data_path(r["output_video_path"] or "")
                if new_vp != (r["output_video_path"] or ""):
                    changed = True
                shots = json.loads(r["storyboard_json"] or "[]")
                for s in shots:
                    for key in ("image_path", "audio_path"):
                        old_v = s.get(key) or ""
                        new_v = _resolve_local_data_path(old_v)
                        if new_v != old_v:
                            s[key] = new_v
                            changed = True
                if changed:
                    conn.execute(
                        "UPDATE jobs SET output_video_path = ?, storyboard_json = ? WHERE id = ?",
                        (new_vp, json.dumps(shots, ensure_ascii=False), r["id"]),
                    )
            conn.commit()
        finally:
            conn.close()


def _seed_default_kv() -> None:
    if get_kv("settings") is None:
        set_kv("settings", DEFAULT_SETTINGS)
    if get_kv("queue_state") is None:
        set_kv(
            "queue_state",
            {
                "paused": False,
                "active_prep_ids": [],
                "active_render_ids": [],
                "last_tick": _now_iso(),
            },
        )


def _sync_local_studio_credentials() -> None:
    """（可选）从相邻的 video-agent-studio 本机配置库导入已配好的密钥与备用网关。

    默认关闭：插件发布给他人安装时不应读取用户机器上的其它应用数据。
    需要时显式设置环境变量 ``BVWB_IMPORT_LOCAL_STUDIO=1`` 开启。
    """
    if os.environ.get("BVWB_IMPORT_LOCAL_STUDIO") != "1":
        return
    studio_db = STUDIO_DATA_DIR / "studio.db"
    master_key_file = STUDIO_DATA_DIR / ".master_key"
    if not studio_db.exists() or not master_key_file.exists():
        return

    try:
        from cryptography.fernet import Fernet

        fernet = Fernet(master_key_file.read_bytes().strip())
        s_conn = sqlite3.connect(str(studio_db), timeout=5.0)
        rows = s_conn.execute(
            "SELECT provider_type, config_json, encrypted_secret FROM provider_settings"
        ).fetchall()
        s_conn.close()

        studio_map: Dict[str, Dict[str, Any]] = {}
        for ptype, cfg_raw, enc_sec in rows:
            cfg = json.loads(cfg_raw or "{}")
            sec = fernet.decrypt(enc_sec.encode("ascii")).decode("utf-8") if enc_sec else ""
            cfg["api_key"] = sec
            studio_map[ptype] = cfg
    except Exception:
        return

    settings = get_settings()
    changed = False

    # 1. 自动注入 Tokendance TTS 配置（仅当当前未填语音密钥时）
    st_tts = studio_map.get("tts") or {}
    if st_tts.get("api_key") and not (settings["tts"].get("api_key") or "").strip():
        extra = st_tts.get("extra") or {}
        settings["tts"]["provider"] = "auto"
        settings["tts"]["endpoint"] = st_tts.get("endpoint") or ""
        settings["tts"]["base_url"] = st_tts.get("base_url") or ""
        settings["tts"]["api_key"] = st_tts["api_key"]
        settings["tts"]["model"] = st_tts.get("model") or "minimax-speech-2.8-hd"
        settings["tts"]["voice"] = extra.get("voice") or "male-qn-qingse"
        # 适中偏干脆的专业科普语速
        raw_spd = float(extra.get("speed") or 1.15)
        settings["tts"]["speed"] = min(1.35, max(0.95, raw_spd if raw_spd <= 1.3 else 1.18))
        changed = True

    # 2. 自动注入 LLM 备用公网网关（当内网网关不可达时无感回落）
    st_llm = studio_map.get("llm") or {}
    if st_llm.get("api_key") and not (settings["llm"].get("fallback_api_key") or "").strip():
        settings["llm"]["fallback_base_url"] = st_llm.get("base_url") or ""
        settings["llm"]["fallback_api_key"] = st_llm["api_key"]
        settings["llm"]["fallback_model"] = st_llm.get("model") or ""
        changed = True

    # 3. 自动注入 Image 备用公网网关
    st_img = studio_map.get("image") or {}
    if st_img.get("api_key") and not (settings["image"].get("fallback_api_key") or "").strip():
        settings["image"]["fallback_base_url"] = st_img.get("base_url") or ""
        settings["image"]["fallback_api_key"] = st_img["api_key"]
        settings["image"]["fallback_model"] = st_img.get("model") or ""
        changed = True

    if changed:
        set_kv("settings", settings)


def _seed_workspace_lexicons() -> None:
    if list_lexicons():
        return

    # 工作区 brand-lexicons 只在开发者本机布局下导入；发布版默认不扫描用户目录。
    if os.environ.get("BVWB_IMPORT_WORKSPACE") != "1":
        WORKSPACE_BRAND_LEXICONS_DIR = None

    if WORKSPACE_BRAND_LEXICONS_DIR is not None and WORKSPACE_BRAND_LEXICONS_DIR.exists():
        for lex_file in sorted(WORKSPACE_BRAND_LEXICONS_DIR.glob("*/lexicon/lexicon.json")):
            try:
                raw = json.loads(lex_file.read_text(encoding="utf-8"))
                create_lexicon(
                    brand_name=raw.get("brand_name", lex_file.parent.parent.name),
                    version=raw.get("version", "1.0.0"),
                    terms=raw.get("terms", []),
                    source_path=str(lex_file),
                )
            except Exception:
                pass

    if SAMPLE_LEXICON_PATH.exists():
        try:
            raw = json.loads(SAMPLE_LEXICON_PATH.read_text(encoding="utf-8"))
            create_lexicon(
                brand_name=raw.get("brand_name", "通用演示词典"),
                version=raw.get("version", "1.0.0"),
                terms=raw.get("terms", []),
                source_path=str(SAMPLE_LEXICON_PATH),
            )
        except Exception:
            pass


# ---------------- KV Store ----------------

def get_kv(key: str, default: Any = None) -> Any:
    with _DB_LOCK:
        conn = get_conn()
        try:
            row = conn.execute("SELECT value_json FROM kv_store WHERE key = ?", (key,)).fetchone()
            if not row:
                return default
            return json.loads(row["value_json"])
        finally:
            conn.close()


def set_kv(key: str, value: Any) -> None:
    with _DB_LOCK:
        conn = get_conn()
        try:
            now = _now_iso()
            conn.execute(
                """
                INSERT INTO kv_store (key, value_json, updated_at)
                VALUES (?, ?, ?)
                ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
                """,
                (key, json.dumps(value, ensure_ascii=False), now),
            )
            conn.commit()
        finally:
            conn.close()


def get_settings() -> Dict[str, Any]:
    saved = get_kv("settings", {}) or {}
    merged: Dict[str, Any] = {}
    for k, v in DEFAULT_SETTINGS.items():
        merged[k] = {**v, **(saved.get(k) or {})}
    return merged


def save_settings(payload: Dict[str, Any]) -> Dict[str, Any]:
    current = get_settings()
    for k in DEFAULT_SETTINGS:
        if k in payload and isinstance(payload[k], dict):
            current[k] = {**current[k], **payload[k]}
    set_kv("settings", current)
    return current


def get_queue_state() -> Dict[str, Any]:
    default_q = {
        "paused": False,
        "active_prep_ids": [],
        "active_render_ids": [],
        "last_tick": _now_iso(),
    }
    saved = get_kv("queue_state", default_q) or {}
    return {**default_q, **saved}


def set_queue_state(**updates: Any) -> Dict[str, Any]:
    with _DB_LOCK:
        state = get_queue_state()
        state.update(updates)
        state["last_tick"] = _now_iso()
        set_kv("queue_state", state)
        return state


# ---------------- Lexicons ----------------

def _row_to_lexicon(row: sqlite3.Row) -> Dict[str, Any]:
    terms = json.loads(row["terms_json"])
    return {
        "id": row["id"],
        "brand_name": row["brand_name"],
        "version": row["version"],
        "terms": terms,
        "total_terms": len(terms),
        "pending_count": sum(1 for t in terms if t.get("needs_confirm")),
        "source_path": row["source_path"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def list_lexicons() -> List[Dict[str, Any]]:
    with _DB_LOCK:
        conn = get_conn()
        try:
            rows = conn.execute("SELECT * FROM lexicons ORDER BY created_at ASC").fetchall()
            items = [_row_to_lexicon(r) for r in rows]
            # 让真实业务词典（如含“国试”或非示例词典）优先排在前面，提升默认体验
            items.sort(key=lambda x: (0 if ("示例" not in x["brand_name"] and "演示" not in x["brand_name"]) else 1, x["created_at"]))
            return items
        finally:
            conn.close()


def get_lexicon(lexicon_id: str) -> Optional[Dict[str, Any]]:
    with _DB_LOCK:
        conn = get_conn()
        try:
            row = conn.execute("SELECT * FROM lexicons WHERE id = ?", (lexicon_id,)).fetchone()
            return _row_to_lexicon(row) if row else None
        finally:
            conn.close()


def create_lexicon(
    brand_name: str,
    version: str = "1.0.0",
    terms: Optional[List[Dict[str, Any]]] = None,
    source_path: str = "",
) -> Dict[str, Any]:
    lex_id = "lex_" + uuid.uuid4().hex[:10]
    now = _now_iso()
    clean_terms = terms or []
    with _DB_LOCK:
        conn = get_conn()
        try:
            conn.execute(
                """
                INSERT INTO lexicons (id, brand_name, version, terms_json, source_path, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (lex_id, brand_name.strip() or "未命名词典", version, json.dumps(clean_terms, ensure_ascii=False), source_path, now, now),
            )
            conn.commit()
        finally:
            conn.close()
    return get_lexicon(lex_id)  # type: ignore


def update_lexicon_terms(
    lexicon_id: str,
    terms: List[Dict[str, Any]],
    brand_name: Optional[str] = None,
    version: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    existing = get_lexicon(lexicon_id)
    if not existing:
        return None
    now = _now_iso()
    with _DB_LOCK:
        conn = get_conn()
        try:
            conn.execute(
                """
                UPDATE lexicons
                SET brand_name = ?, version = ?, terms_json = ?, updated_at = ?
                WHERE id = ?
                """,
                (
                    brand_name if brand_name is not None else existing["brand_name"],
                    version if version is not None else existing["version"],
                    json.dumps(terms, ensure_ascii=False),
                    now,
                    lexicon_id,
                ),
            )
            conn.commit()
        finally:
            conn.close()
    return get_lexicon(lexicon_id)


def upsert_lexicon_term(lexicon_id: str, term: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    lex = get_lexicon(lexicon_id)
    if not lex:
        return None
    disp = str(term.get("display_term", "")).strip()
    if not disp:
        return lex
    terms = list(lex["terms"])
    normalized = {
        "display_term": disp,
        "spoken_term": str(term.get("spoken_term", "")).strip() or disp,
        "subtitle_policy": term.get("subtitle_policy", "no_split"),
        "category": term.get("category", "人工沉淀"),
        "aliases": term.get("aliases", []),
        "needs_confirm": bool(term.get("needs_confirm", False)),
        "notes": str(term.get("notes", "")).strip(),
    }
    replaced = False
    for idx, item in enumerate(terms):
        if item.get("display_term") == disp:
            terms[idx] = {**item, **normalized}
            replaced = True
            break
    if not replaced:
        terms.insert(0, normalized)
    return update_lexicon_terms(lexicon_id, terms)


def merge_lexicon_terms(lexicon_id: str, incoming_terms: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """将新解析出的词条批量合并追加到已有词典中，按标准展示词去重并保持最长优先排序。"""
    lex = get_lexicon(lexicon_id)
    if not lex:
        return None
    by_disp: Dict[str, Dict[str, Any]] = {}
    for item in lex.get("terms") or []:
        d = str(item.get("display_term") or "").strip()
        if d:
            by_disp[d] = dict(item)
    for item in incoming_terms or []:
        d = str(item.get("display_term") or "").strip()
        if not d:
            continue
        norm = {
            "display_term": d,
            "spoken_term": str(item.get("spoken_term") or "").strip() or d,
            "subtitle_policy": str(item.get("subtitle_policy") or "no_split"),
            "subtitle_policy_label": str(item.get("subtitle_policy_label") or ""),
            "category": str(item.get("category") or "专业词条"),
            "aliases": list(item.get("aliases") or []),
            "needs_confirm": bool(item.get("needs_confirm", False)),
            "notes": str(item.get("notes") or "").strip(),
        }
        if d in by_disp:
            merged_aliases = list(dict.fromkeys((by_disp[d].get("aliases") or []) + norm["aliases"]))
            by_disp[d] = {**by_disp[d], **norm, "aliases": merged_aliases}
        else:
            by_disp[d] = norm
    sorted_terms = sorted(by_disp.values(), key=lambda x: (-len(x["display_term"]), x["display_term"]))
    return update_lexicon_terms(lexicon_id, sorted_terms)


def delete_lexicon(lexicon_id: str) -> Tuple[bool, str]:
    """删除指定品牌词典（至少保留 1 个词典，且阻止误删仍被任务绑定的词典）。"""
    with _DB_LOCK:
        conn = get_conn()
        try:
            row = conn.execute("SELECT id, brand_name FROM lexicons WHERE id = ?", (lexicon_id,)).fetchone()
            if not row:
                return False, "词典不存在"
            total_cnt = conn.execute("SELECT COUNT(*) AS c FROM lexicons").fetchone()["c"]
            if total_cnt <= 1:
                return False, "工作台至少需要保留一套品牌词典，无法删除最后一套"
            ref_cnt = conn.execute("SELECT COUNT(*) AS c FROM jobs WHERE lexicon_id = ?", (lexicon_id,)).fetchone()["c"]
            if ref_cnt > 0:
                return False, f"仍有 {ref_cnt} 个视频任务正在使用「{row['brand_name']}」，请先删除相关任务后再移除此词典"
            conn.execute("DELETE FROM lexicons WHERE id = ?", (lexicon_id,))
            conn.commit()
            return True, "已删除品牌词典"
        finally:
            conn.close()


# ---------------- Jobs ----------------

def default_steps() -> Dict[str, str]:
    return {
        "parse": "pending",
        "dual_track": "pending",
        "storyboard": "pending",
        "tts": "pending",
        "broll": "pending",
        "render": "pending",
    }


def default_style() -> Dict[str, Any]:
    return {
        "aspect_ratio": "9:16",
        "subtitle_theme": "black_outline",   # black_outline | dark_box | warm_gold
        "broll_theme": "tech_blue",          # tech_blue | dark_glass | warm_amber
        "default_motion": "zoom_in",         # zoom_in | pan_right | zoom_out | static
        "show_chapter_bar": True,
        "show_info_cards": True,
        "max_subtitle_width": 15,
    }


def _normalize_steps(raw_steps: Dict[str, Any]) -> Dict[str, str]:
    base = default_steps()
    for k in base:
        if k in raw_steps:
            base[k] = raw_steps[k]
    # 兼容旧版任务：若旧任务已完成 dual_track 但无 parse，视为 done
    if "parse" not in raw_steps and raw_steps.get("dual_track") == "done":
        base["parse"] = "done"
    if "broll" not in raw_steps and raw_steps.get("tts") == "done":
        base["broll"] = "done"
    return base


def _row_to_job(row: sqlite3.Row, include_detail: bool = False) -> Dict[str, Any]:
    keys = row.keys()
    raw_steps = json.loads(row["steps_json"] or "{}")
    steps = _normalize_steps(raw_steps)
    out_vp = row["output_video_path"] or ""
    has_video = bool(out_vp and Path(out_vp).exists())

    shots_brief = json.loads(row["storyboard_json"] or "[]")
    brolls_brief = json.loads(row["broll_json"] or "[]") if "broll_json" in keys else []

    base: Dict[str, Any] = {
        "id": row["id"],
        "seq_no": row["seq_no"],
        "title": row["title"],
        "lexicon_id": row["lexicon_id"],
        "run_mode": row["run_mode"] if "run_mode" in keys else "auto_to_review",
        "target_step": row["target_step"] if "target_step" in keys else "broll",
        "target_shot_count": int(row["target_shot_count"]) if "target_shot_count" in keys else 18,
        "status": row["status"],
        "priority": row["priority"],
        "current_step": row["current_step"],
        "steps": steps,
        "progress_text": row["progress_text"],
        "anomaly_count": row["anomaly_count"],
        "anomaly_summary": row["anomaly_summary"],
        "shot_count": len(shots_brief),
        "broll_count": len(brolls_brief),
        "output_video_path": out_vp,
        "has_video": has_video,
        "duration_sec": float(row["duration_sec"] or 0),
        "timeline_dirty": bool(row["timeline_dirty"]) if "timeline_dirty" in keys else False,
        "error_message": row["error_message"] or "",
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }
    if include_detail:
        base["raw_script"] = row["raw_script"]
        base["parsed_doc"] = json.loads(row["parsed_doc_json"] or "{}") if "parsed_doc_json" in keys else {}
        base["dual_track"] = json.loads(row["dual_track_json"] or "{}")
        base["storyboard"] = shots_brief
        base["broll"] = brolls_brief
        base["style"] = {**default_style(), **json.loads(row["style_json"] or "{}")}
    return base


def _next_seq_no(conn: sqlite3.Connection) -> int:
    row = conn.execute("SELECT COALESCE(MAX(seq_no), 0) AS mx FROM jobs").fetchone()
    return int(row["mx"]) + 1


def extract_quick_title(raw_script: str, fallback: str) -> str:
    """从原始文稿快速提取合适标题（优先取主意图或第一个标题行）。"""
    import re

    for line in raw_script.splitlines():
        s = line.strip()
        if not s:
            continue
        m_intent = re.match(r"^(?:主意图|主题|项目名称)[：:]\s*(.+)$", s)
        if m_intent and m_intent.group(1).strip():
            return m_intent.group(1).strip()[:42]
    for line in raw_script.splitlines():
        s = line.strip()
        if not s:
            continue
        m_h1 = re.match(r"^#\s+(.+)$", s)
        if m_h1 and m_h1.group(1).strip():
            return m_h1.group(1).strip()[:42]
        m_t = re.match(r"^(?:视频标题|标题)[：:]\s*(.+)$", s)
        if m_t and m_t.group(1).strip():
            return m_t.group(1).strip()[:42]
    return fallback


def create_jobs_batch(
    items: List[Dict[str, Any]],
    lexicon_id: str,
    run_mode: str = "auto_to_review",
    target_shot_count: int = 18,
) -> List[Dict[str, Any]]:
    created_ids: List[str] = []
    now = _now_iso()
    mode = run_mode if run_mode in ("auto_to_review", "step_by_step") else "auto_to_review"
    target_step = "parse" if mode == "step_by_step" else "broll"
    shot_cnt = max(8, min(28, int(target_shot_count or 18)))

    with _DB_LOCK:
        conn = get_conn()
        try:
            seq = _next_seq_no(conn)
            for item in items:
                raw_script = str(item.get("raw_script") or "").strip()
                if not raw_script:
                    continue
                explicit_title = str(item.get("title") or "").strip()
                title = explicit_title or extract_quick_title(raw_script, f"口播视频任务 #{seq:03d}")
                job_id = "job_" + uuid.uuid4().hex[:10]
                conn.execute(
                    """
                    INSERT INTO jobs (
                        id, seq_no, title, lexicon_id, raw_script, run_mode, target_step, target_shot_count,
                        status, priority, current_step, steps_json, progress_text, style_json, created_at, updated_at
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'queued', 0, 'parse', ?, '已入池 · 等待解析脚本结构', ?, ?, ?)
                    """,
                    (
                        job_id,
                        seq,
                        title,
                        lexicon_id,
                        raw_script,
                        mode,
                        target_step,
                        shot_cnt,
                        json.dumps(default_steps(), ensure_ascii=False),
                        json.dumps(default_style(), ensure_ascii=False),
                        now,
                        now,
                    ),
                )
                created_ids.append(job_id)
                seq += 1
            conn.commit()
        finally:
            conn.close()
    return [j for jid in created_ids if (j := get_job(jid, include_detail=True)) is not None]


def list_jobs(
    status: Optional[str] = None,
    lexicon_id: Optional[str] = None,
    search: Optional[str] = None,
) -> List[Dict[str, Any]]:
    with _DB_LOCK:
        conn = get_conn()
        try:
            rows = conn.execute(
                """
                SELECT * FROM jobs
                ORDER BY
                    priority DESC,
                    seq_no DESC
                """
            ).fetchall()
            lex_map = {lx["id"]: f"{lx['brand_name']} v{lx['version']}" for lx in list_lexicons()}
            result = []
            for r in rows:
                item = _row_to_job(r, include_detail=False)
                item["lexicon_name"] = lex_map.get(item["lexicon_id"], "未知词典")
                if status and status != "all":
                    if status == "preparing" and item["status"] not in ("queued", "running", "paused_step"):
                        continue
                    elif status == "review" and item["status"] not in ("ready_to_review", "needs_review"):
                        continue
                    elif status == "rendering" and item["status"] not in ("render_queued", "rendering"):
                        continue
                    elif status == "completed" and item["status"] != "completed":
                        continue
                    elif status == "failed" and item["status"] != "failed":
                        continue
                if lexicon_id and lexicon_id != "all" and item["lexicon_id"] != lexicon_id:
                    continue
                if search:
                    q = search.strip().lower()
                    if q not in item["title"].lower() and q not in f"#{item['seq_no']:03d}":
                        continue
                result.append(item)
            return result
        finally:
            conn.close()


def get_job(job_id: str, include_detail: bool = True) -> Optional[Dict[str, Any]]:
    with _DB_LOCK:
        conn = get_conn()
        try:
            row = conn.execute("SELECT * FROM jobs WHERE id = ?", (job_id,)).fetchone()
            if not row:
                return None
            item = _row_to_job(row, include_detail=include_detail)
            lex = get_lexicon(item["lexicon_id"])
            item["lexicon_name"] = f"{lex['brand_name']} v{lex['version']}" if lex else "未知词典"
            return item
        finally:
            conn.close()


def update_job(job_id: str, **fields: Any) -> Optional[Dict[str, Any]]:
    json_map = {
        "steps": "steps_json",
        "parsed_doc": "parsed_doc_json",
        "dual_track": "dual_track_json",
        "storyboard": "storyboard_json",
        "broll": "broll_json",
        "style": "style_json",
    }
    sets: List[str] = []
    values: List[Any] = []
    for k, v in fields.items():
        col = json_map.get(k, k)
        if k in json_map:
            v = json.dumps(v, ensure_ascii=False)
        elif k == "timeline_dirty":
            v = 1 if v else 0
        sets.append(f"{col} = ?")
        values.append(v)
    if not sets:
        return get_job(job_id)
    sets.append("updated_at = ?")
    values.append(_now_iso())
    values.append(job_id)
    with _DB_LOCK:
        conn = get_conn()
        try:
            conn.execute(f"UPDATE jobs SET {', '.join(sets)} WHERE id = ?", values)
            conn.commit()
        finally:
            conn.close()
    return get_job(job_id)


def delete_job(job_id: str) -> bool:
    with _DB_LOCK:
        conn = get_conn()
        try:
            cur = conn.execute("DELETE FROM jobs WHERE id = ?", (job_id,))
            conn.commit()
            return cur.rowcount > 0
        finally:
            conn.close()


def pop_next_prep_job(exclude_ids: Optional[Set[str]] = None) -> Optional[Dict[str, Any]]:
    """原子弹出一条等待云端准备的任务并置为 running，支持多线程并发领取。"""
    excl = exclude_ids or set()
    with _DB_LOCK:
        conn = get_conn()
        try:
            rows = conn.execute(
                """
                SELECT id FROM jobs
                WHERE status = 'queued'
                ORDER BY priority DESC, seq_no ASC
                """
            ).fetchall()
            picked_id = None
            for r in rows:
                if r["id"] not in excl:
                    picked_id = r["id"]
                    break
            if not picked_id:
                return None
            conn.execute(
                "UPDATE jobs SET status = 'running', updated_at = ? WHERE id = ?",
                (_now_iso(), picked_id),
            )
            conn.commit()
        finally:
            conn.close()
        return get_job(picked_id, include_detail=True)


def pop_next_render_job(exclude_ids: Optional[Set[str]] = None) -> Optional[Dict[str, Any]]:
    """原子弹出一条等待本地 FFmpeg 导出的任务并置为 rendering。"""
    excl = exclude_ids or set()
    with _DB_LOCK:
        conn = get_conn()
        try:
            rows = conn.execute(
                """
                SELECT id FROM jobs
                WHERE status = 'render_queued'
                ORDER BY priority DESC, seq_no ASC
                """
            ).fetchall()
            picked_id = None
            for r in rows:
                if r["id"] not in excl:
                    picked_id = r["id"]
                    break
            if not picked_id:
                return None
            conn.execute(
                "UPDATE jobs SET status = 'rendering', current_step = 'render', updated_at = ? WHERE id = ?",
                (_now_iso(), picked_id),
            )
            conn.commit()
        finally:
            conn.close()
        return get_job(picked_id, include_detail=True)


def prioritize_job(job_id: str) -> Optional[Dict[str, Any]]:
    with _DB_LOCK:
        conn = get_conn()
        try:
            row = conn.execute("SELECT COALESCE(MAX(priority), 0) AS mx FROM jobs").fetchone()
            next_pri = int(row["mx"]) + 1
            conn.execute(
                "UPDATE jobs SET priority = ?, updated_at = ? WHERE id = ?",
                (next_pri, _now_iso(), job_id),
            )
            conn.commit()
        finally:
            conn.close()
    return get_job(job_id, include_detail=False)


def reset_stale_running_jobs() -> None:
    """服务重启时恢复上次中断的准备中/渲染中任务。"""
    with _DB_LOCK:
        conn = get_conn()
        try:
            now = _now_iso()
            conn.execute(
                "UPDATE jobs SET status = 'queued', progress_text = '服务重启 · 恢复云端准备', updated_at = ? WHERE status = 'running'",
                (now,),
            )
            conn.execute(
                "UPDATE jobs SET status = 'render_queued', progress_text = '服务重启 · 恢复成片渲染', updated_at = ? WHERE status = 'rendering'",
                (now,),
            )
            conn.commit()
        finally:
            conn.close()
        set_queue_state(active_prep_ids=[], active_render_ids=[])
