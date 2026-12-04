"""视频智造工作台后端主服务（Python 标准库多线程 HTTP 服务）：
完整承载五步工作流、双池并发监控、多轨编辑、单镜改图/重配语音与硬件加速成片导出。
"""

from __future__ import annotations

import base64
import json
import mimetypes
import os
import re
import time
import urllib.parse
import zipfile
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from . import db
from .config import DEFAULT_PORT, EXPORTS_DATA_DIR, FRONTEND_DIST_DIR, JOBS_DATA_DIR, ensure_dirs
from .dual_track_bridge import export_lexicon_bundle
from .lexicon_parser import normalize_and_validate_terms, parse_knowledge_request_payload
from .providers import (
    generate_shot_image,
    rewrite_visual_prompt_with_instruction,
    synthesize_shot_audio,
    test_provider_connection,
)
from .script_pipeline import (
    SHOT_GAP_SEC,
    parse_script_document,
    plan_broll_track,
    recompute_timeline,
    split_display_into_subtitle_frames,
)
from .worker import PREP_STEPS, WORKER


def _parse_range_header(range_header: str, file_size: int) -> Optional[Tuple[int, int]]:
    m = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
    if not m:
        return None
    start_s, end_s = m.group(1), m.group(2)
    if start_s == "" and end_s == "":
        return None
    if start_s == "":
        length = int(end_s)
        start = max(0, file_size - length)
        end = file_size - 1
    else:
        start = int(start_s)
        end = int(end_s) if end_s else file_size - 1
    if start >= file_size or start > end:
        return None
    end = min(end, file_size - 1)
    return start, end


# 作为 DSH 插件运行在反向代理前缀下时，媒体地址也要带上此前缀，
# 否则浏览器会把 /api/media/... 请求打到 DSH 自己的服务上。
PUBLIC_BASE = (os.environ.get("BVWB_PUBLIC_BASE") or "").rstrip("/")


def _public_url(path: str) -> str:
    return f"{PUBLIC_BASE}{path}" if PUBLIC_BASE else path


def _enrich_job_media_urls(job: Dict[str, Any]) -> Dict[str, Any]:
    job_id = job["id"]
    ts = int(time.time())
    shots = job.get("storyboard") or []
    brolls = job.get("broll") or []
    if shots:
        recompute_timeline(shots, brolls, shot_gap=SHOT_GAP_SEC)

    for s in shots:
        img_p = Path(s.get("image_path") or "")
        aud_p = Path(s.get("audio_path") or "")
        s["image_url"] = (
            _public_url(f"/api/media/jobs/{job_id}/images/{img_p.name}?v={int(img_p.stat().st_mtime_ns // 1_000_000) if img_p.exists() else ts}")
            if s.get("image_path") and img_p.exists()
            else ""
        )
        s["audio_url"] = (
            _public_url(f"/api/media/jobs/{job_id}/audio/{aud_p.name}?v={int(aud_p.stat().st_mtime_ns // 1_000_000) if aud_p.exists() else ts}")
            if s.get("audio_path") and aud_p.exists()
            else ""
        )
    if job.get("has_video"):
        vp = Path(job["output_video_path"])
        v_mtime = int(vp.stat().st_mtime_ns // 1_000_000)
        job["video_url"] = _public_url(f"/api/media/jobs/{job_id}/{vp.name}?v={v_mtime}")
        job["download_url"] = _public_url(f"/api/media/jobs/{job_id}/{vp.name}?download=1")
    else:
        job["video_url"] = ""
        job["download_url"] = ""
    return job


class WorkbenchHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        pass

    def _send_cors_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Range")

    def _send_json(self, payload: Any, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_error_json(self, message: str, status: int = 400) -> None:
        self._send_json({"ok": False, "error": message}, status=status)

    def _read_json_body(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def _serve_file(self, file_path: Path, download_name: Optional[str] = None) -> None:
        if not file_path.exists() or not file_path.is_file():
            self._send_error_json("文件不存在", 404)
            return

        file_size = file_path.stat().st_size
        ctype, _ = mimetypes.guess_type(str(file_path))
        if not ctype:
            ctype = "application/octet-stream"

        range_header = self.headers.get("Range")
        if range_header and not download_name:
            byte_range = _parse_range_header(range_header, file_size)
            if byte_range:
                start, end = byte_range
                chunk_len = end - start + 1
                self.send_response(HTTPStatus.PARTIAL_CONTENT)
                self._send_cors_headers()
                self.send_header("Content-Type", ctype)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
                self.send_header("Content-Length", str(chunk_len))
                self.end_headers()
                with file_path.open("rb") as f:
                    f.seek(start)
                    remaining = chunk_len
                    while remaining > 0:
                        data = f.read(min(65536, remaining))
                        if not data:
                            break
                        self.wfile.write(data)
                        remaining -= len(data)
                return

        self.send_response(HTTPStatus.OK)
        self._send_cors_headers()
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(file_size))
        self.send_header("Cache-Control", "no-cache")
        if download_name:
            encoded = urllib.parse.quote(download_name)
            self.send_header("Content-Disposition", f"attachment; filename*=UTF-8''{encoded}")
        self.end_headers()
        with file_path.open("rb") as f:
            while True:
                data = f.read(65536)
                if not data:
                    break
                self.wfile.write(data)

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self._send_cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        try:
            if path == "/api/health":
                # public_base 让宿主半区能识别“同源的插件实例”，避免误连独立运行的工作台。
                return self._send_json(
                    {"ok": True, "service": "batch-video-workbench-v2", "public_base": PUBLIC_BASE}
                )

            if path == "/api/overview":
                all_jobs = db.list_jobs()
                settings = db.get_settings()
                pipe_cfg = settings.get("pipeline") or {}
                q_state = db.get_queue_state()

                preparing = [j for j in all_jobs if j["status"] in ("queued", "running", "paused_step")]
                ready_review = [j for j in all_jobs if j["status"] in ("ready_to_review", "needs_review")]
                rendering = [j for j in all_jobs if j["status"] in ("render_queued", "rendering")]
                completed = [j for j in all_jobs if j["status"] == "completed"]
                failed = [j for j in all_jobs if j["status"] == "failed"]

                return self._send_json(
                    {
                        "ok": True,
                        "stats": {
                            "total": len(all_jobs),
                            "preparing": len(preparing),
                            "review": len(ready_review),
                            "rendering": len(rendering),
                            "completed": len(completed),
                            "failed": len(failed),
                        },
                        "queue": {
                            "paused": bool(q_state.get("paused")),
                            "active_prep_ids": q_state.get("active_prep_ids") or [],
                            "active_render_ids": q_state.get("active_render_ids") or [],
                            "prep_concurrency": int(pipe_cfg.get("prep_concurrency") or 3),
                            "render_concurrency": int(pipe_cfg.get("render_concurrency") or 1),
                            "default_target_shots": int(pipe_cfg.get("default_target_shots") or 18),
                            "hw_accel": bool(pipe_cfg.get("hw_accel", True)),
                        },
                        "lexicons": db.list_lexicons(),
                    }
                )

            if path == "/api/jobs":
                status = (query.get("status") or ["all"])[0]
                lex_id = (query.get("lexicon_id") or ["all"])[0]
                search = (query.get("search") or [""])[0]
                jobs = db.list_jobs(status=status, lexicon_id=lex_id, search=search)
                return self._send_json({"ok": True, "jobs": jobs})

            m = re.match(r"^/api/jobs/([^/]+)$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(job)})

            if path == "/api/lexicons":
                return self._send_json({"ok": True, "lexicons": db.list_lexicons()})

            m = re.match(r"^/api/lexicons/([^/]+)/export$", path)
            if m:
                lex = db.get_lexicon(m.group(1))
                if not lex:
                    return self._send_error_json("词典不存在", 404)
                zip_path, _ = export_lexicon_bundle(lex)
                return self._serve_file(zip_path, download_name=f"{lex['brand_name']}_三列词典三件套.zip")

            if path == "/api/settings":
                return self._send_json({"ok": True, "settings": db.get_settings()})

            m = re.match(r"^/api/media/jobs/([^/]+)/(.+)$", path)
            if m:
                job_id, rel = m.group(1), urllib.parse.unquote(m.group(2))
                base_dir = (JOBS_DATA_DIR / job_id).resolve()
                target = (base_dir / rel).resolve()
                if not str(target).startswith(str(base_dir)):
                    return self._send_error_json("非法路径", 403)
                is_download = (query.get("download") or ["0"])[0] == "1"
                dl_name = None
                if is_download:
                    job = db.get_job(job_id, include_detail=False)
                    safe_title = re.sub(r"[\\/:*?\"<>|]", "_", job["title"]) if job else job_id
                    dl_name = f"#{job['seq_no']:03d}_{safe_title}{target.suffix}" if job else target.name
                return self._serve_file(target, download_name=dl_name)

            return self._serve_frontend(path)
        except Exception as exc:
            self._send_error_json(str(exc), 500)

    def _serve_frontend(self, req_path: str) -> None:
        if not FRONTEND_DIST_DIR.exists():
            return self._send_error_json("前端尚未构建，请运行构建脚本", 404)
        clean = req_path.lstrip("/")
        candidate = (FRONTEND_DIST_DIR / clean).resolve()
        if clean and str(candidate).startswith(str(FRONTEND_DIST_DIR.resolve())) and candidate.is_file():
            return self._serve_file(candidate)
        index_html = FRONTEND_DIST_DIR / "index.html"
        if index_html.exists():
            return self._serve_file(index_html)
        self._send_error_json("页面不存在", 404)

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        try:
            body = self._read_json_body()

            if path == "/api/queue/toggle":
                state = db.get_queue_state()
                paused = body.get("paused")
                next_paused = (not state.get("paused")) if paused is None else bool(paused)
                updated = db.set_queue_state(paused=next_paused)
                return self._send_json({"ok": True, "queue": updated})

            if path == "/api/jobs/batch":
                lexicon_id = str(body.get("lexicon_id") or "").strip()
                if not lexicon_id:
                    all_lex = db.list_lexicons()
                    if all_lex:
                        lexicon_id = all_lex[0]["id"]
                if not lexicon_id or not db.get_lexicon(lexicon_id):
                    return self._send_error_json("请先选择有效的品牌词典", 400)

                items = body.get("items") or []
                if not isinstance(items, list) or not items:
                    return self._send_error_json("请至少导入一条口播脚本", 400)

                run_mode = str(body.get("run_mode") or "auto_to_review")
                target_shots = int(
                    body.get("target_shot_count")
                    or (db.get_settings().get("pipeline") or {}).get("default_target_shots")
                    or 18
                )
                created = db.create_jobs_batch(
                    items,
                    lexicon_id=lexicon_id,
                    run_mode=run_mode,
                    target_shot_count=target_shots,
                )
                return self._send_json({"ok": True, "created": created, "count": len(created)})

            if path == "/api/jobs/download-zip":
                job_ids = body.get("job_ids") or []
                completed_jobs = db.list_jobs(status="completed")
                targets = [j for j in completed_jobs if (not job_ids or j["id"] in job_ids) and j.get("has_video")]
                if not targets:
                    return self._send_error_json("暂无可打包下载的已导出成片", 400)
                zip_path = EXPORTS_DATA_DIR / f"batch_videos_{int(time.time())}.zip"
                with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
                    for j in targets:
                        vp = Path(j["output_video_path"])
                        if vp.exists():
                            safe_title = re.sub(r"[\\/:*?\"<>|]", "_", j["title"])
                            zf.write(vp, arcname=f"#{j['seq_no']:03d}_{safe_title}.mp4")
                return self._serve_file(zip_path, download_name="视频成片打包导出.zip")

            m = re.match(r"^/api/jobs/([^/]+)/prioritize$", path)
            if m:
                job = db.prioritize_job(m.group(1))
                if not job:
                    return self._send_error_json("任务不存在", 404)
                return self._send_json({"ok": True, "job": job})

            # ---- 推进或重跑指定阶段（支持单步下一步 / 从某步起重新生成） ----
            m = re.match(r"^/api/jobs/([^/]+)/advance$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)

                from_step = str(body.get("from_step") or "").strip()
                target_step = str(body.get("target_step") or "broll").strip()
                if target_step not in PREP_STEPS and target_step != "render":
                    target_step = "broll"

                steps = dict(job["steps"])
                updates: Dict[str, Any] = {
                    "target_step": target_step,
                    "error_message": "",
                    "anomaly_count": 0,
                    "anomaly_summary": "",
                }
                if "target_shot_count" in body and body["target_shot_count"]:
                    updates["target_shot_count"] = max(8, min(28, int(body["target_shot_count"])))
                if "raw_script" in body and isinstance(body["raw_script"], str) and body["raw_script"].strip():
                    updates["raw_script"] = body["raw_script"].strip()

                all_order = PREP_STEPS + ["render"]
                if from_step in PREP_STEPS:
                    start_i = all_order.index(from_step)
                    for st in all_order[start_i:]:
                        steps[st] = "pending"
                    # 若重新拆镜或重新生成双轨，清空旧分镜与旧 B-Roll 以便重新生成
                    if start_i <= all_order.index("storyboard"):
                        updates["storyboard"] = []
                        updates["broll"] = []
                    elif from_step == "broll":
                        updates["broll"] = []
                    updates["current_step"] = from_step
                else:
                    # 自动从第一个未完成的准备步继续
                    next_st = next((st for st in PREP_STEPS if steps.get(st) != "done"), "broll")
                    updates["current_step"] = next_st

                updates["steps"] = steps
                updates["status"] = "queued"
                updates["progress_text"] = "已进入并行准备池 · 正在执行..."
                updated = db.update_job(job_id, **updates)
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 兼容旧版 retry 接口 ----
            m = re.match(r"^/api/jobs/([^/]+)/retry$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                from_step = str(body.get("from_step") or "parse")
                if from_step not in PREP_STEPS:
                    from_step = "parse"
                steps = dict(job["steps"])
                idx_s = PREP_STEPS.index(from_step)
                for st in PREP_STEPS[idx_s:] + ["render"]:
                    steps[st] = "pending"
                updated = db.update_job(
                    job_id,
                    status="queued",
                    current_step=from_step,
                    target_step="broll",
                    steps=steps,
                    storyboard=[] if idx_s <= 2 else job.get("storyboard", []),
                    broll=[] if idx_s <= 4 else job.get("broll", []),
                    error_message="",
                    progress_text="已重新提交准备池...",
                )
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 一键重新用大模型规划 B-Roll 叠加轨道 ----
            m = re.match(r"^/api/jobs/([^/]+)/replan-broll$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                shots = list(job.get("storyboard") or [])
                if not shots:
                    return self._send_error_json("尚未生成分镜，无法规划叠加层", 400)
                settings = db.get_settings()
                brolls, mode = plan_broll_track(job.get("parsed_doc") or {}, shots, settings["llm"])
                tot = recompute_timeline(shots, brolls, shot_gap=SHOT_GAP_SEC)
                updated = db.update_job(
                    job_id,
                    storyboard=shots,
                    broll=brolls,
                    duration_sec=tot,
                    timeline_dirty=bool(job.get("has_video")),
                )
                return self._send_json({"ok": True, "mode": mode, "job": _enrich_job_media_urls(updated)})

            # ---- 确认无误 · 提交本地硬件加速导出成片 ----
            m = re.match(r"^/api/jobs/([^/]+)/render$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                steps = dict(job["steps"])
                shots = job.get("storyboard") or []
                all_img = bool(shots) and all(s.get("image_path") and Path(s["image_path"]).exists() for s in shots)
                all_aud = bool(shots) and all(s.get("audio_path") and Path(s["audio_path"]).exists() for s in shots)

                steps["render"] = "pending"
                db.prioritize_job(job_id)

                if all_img and all_aud:
                    for st in PREP_STEPS:
                        steps[st] = "done"
                    updated = db.update_job(
                        job_id,
                        status="render_queued",
                        current_step="render",
                        target_step="render",
                        steps=steps,
                        error_message="",
                        progress_text="已提交至硬件加速渲染队列，正在导出高清 MP4...",
                    )
                else:
                    if not all_img:
                        steps["storyboard"] = "pending"
                    if not all_aud:
                        steps["tts"] = "pending"
                    updated = db.update_job(
                        job_id,
                        status="queued",
                        current_step="storyboard" if not all_img else "tts",
                        target_step="render",
                        steps=steps,
                        error_message="",
                        progress_text="正在补齐缺失的画面或语音，随后自动导出成片...",
                    )
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 单镜重新生成图片 / 一句话微调改图 ----
            m = re.match(r"^/api/jobs/([^/]+)/shots/([^/]+)/regenerate-image$", path)
            if m:
                job_id, shot_id = m.group(1), m.group(2)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                shots = list(job.get("storyboard") or [])
                target = next((s for s in shots if s["shot_id"] == shot_id), None)
                if not target:
                    return self._send_error_json("未找到对应分镜", 404)

                settings = db.get_settings()
                instruction = str(body.get("instruction") or "").strip()
                if instruction:
                    target["visual_prompt"] = rewrite_visual_prompt_with_instruction(
                        target.get("visual_prompt", ""),
                        instruction,
                        settings["llm"],
                    )
                elif body.get("visual_prompt"):
                    target["visual_prompt"] = str(body["visual_prompt"]).strip()

                out_img = JOBS_DATA_DIR / job_id / "images" / f"{shot_id}.png"
                saved_img, mode = generate_shot_image(
                    out_path=out_img,
                    shot_index=target["index"],
                    title=job["title"],
                    display_text=target["display_text"],
                    visual_prompt=target["visual_prompt"],
                    protected_terms=target.get("matched_protected_terms", []),
                    image_cfg=settings["image"],
                    seed_salt=str(time.time_ns()),
                )
                target["image_path"] = str(saved_img)
                target["image_mode"] = mode
                updated = db.update_job(
                    job_id,
                    storyboard=shots,
                    timeline_dirty=bool(job.get("has_video")),
                )
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 单镜上传替换本地图片 ----
            m = re.match(r"^/api/jobs/([^/]+)/shots/([^/]+)/upload-image$", path)
            if m:
                job_id, shot_id = m.group(1), m.group(2)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                shots = list(job.get("storyboard") or [])
                target = next((s for s in shots if s["shot_id"] == shot_id), None)
                if not target:
                    return self._send_error_json("未找到对应分镜", 404)

                data_url = str(body.get("data_url") or "")
                b64_part = data_url.split(",", 1)[1] if "," in data_url else data_url
                if not b64_part:
                    return self._send_error_json("缺少图片内容", 400)
                out_img = JOBS_DATA_DIR / job_id / "images" / f"{shot_id}.png"
                out_img.parent.mkdir(parents=True, exist_ok=True)
                out_img.write_bytes(base64.b64decode(b64_part))
                target["image_path"] = str(out_img)
                target["image_mode"] = "user_upload"
                updated = db.update_job(
                    job_id,
                    storyboard=shots,
                    timeline_dirty=bool(job.get("has_video")),
                )
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 单段语音重新生成（自动同步更新全片时间轴！） ----
            m = re.match(r"^/api/jobs/([^/]+)/shots/([^/]+)/regenerate-audio$", path)
            if m:
                job_id, shot_id = m.group(1), m.group(2)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                shots = list(job.get("storyboard") or [])
                brolls = list(job.get("broll") or [])
                target = next((s for s in shots if s["shot_id"] == shot_id), None)
                if not target:
                    return self._send_error_json("未找到对应分镜", 404)

                spoken_text = str(body.get("spoken_text") or target.get("spoken_text") or "").strip()
                if not spoken_text:
                    return self._send_error_json("配音朗读文本不能为空", 400)
                if "display_text" in body and body["display_text"] is not None:
                    disp_new = str(body["display_text"]).strip()
                    if disp_new:
                        target["display_text"] = disp_new
                        lex = db.get_lexicon(job["lexicon_id"]) or {"terms": []}
                        max_w = float((job.get("style") or {}).get("max_subtitle_width") or 15)
                        target["subtitle_frames"] = split_display_into_subtitle_frames(
                            disp_new, lex.get("terms") or [], max_width=max_w
                        )

                target["spoken_text"] = spoken_text
                settings = db.get_settings()
                out_wav = JOBS_DATA_DIR / job_id / "audio" / f"{shot_id}.wav"
                saved_wav, dur, mode = synthesize_shot_audio(
                    out_wav,
                    spoken_text,
                    settings["tts"],
                    force_refresh=True,
                )
                target["audio_path"] = str(saved_wav)
                target["duration_sec"] = dur
                target["audio_mode"] = mode

                total_dur = recompute_timeline(shots, brolls, shot_gap=SHOT_GAP_SEC)
                updated = db.update_job(
                    job_id,
                    storyboard=shots,
                    broll=brolls,
                    duration_sec=total_dur,
                    timeline_dirty=bool(job.get("has_video")),
                )
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 一键沉淀专词至品牌词典 ----
            m = re.match(r"^/api/jobs/([^/]+)/add-term$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=False)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                display_term = str(body.get("display_term") or "").strip()
                spoken_term = str(body.get("spoken_term") or "").strip()
                if not display_term or not spoken_term:
                    return self._send_error_json("展示词与配音读法不能为空", 400)
                updated_lex = db.upsert_lexicon_term(
                    job["lexicon_id"],
                    {
                        "display_term": display_term,
                        "spoken_term": spoken_term,
                        "subtitle_policy": body.get("subtitle_policy") or "no_split",
                        "category": body.get("category") or "工作台沉淀",
                        "needs_confirm": False,
                        "notes": body.get("notes") or f"由任务 #{job['seq_no']:03d} 沉淀",
                    },
                )
                return self._send_json({"ok": True, "lexicon": updated_lex})

            # ---- 词典管理：品牌知识库解析（遵循 digital-human-script-normalizer 规范） ----
            if path == "/api/lexicons/parse-knowledge":
                settings = db.get_settings()
                parsed_res = parse_knowledge_request_payload(body, settings["llm"])
                terms = parsed_res.get("terms") or []
                return self._send_json(
                    {
                        "ok": True,
                        **parsed_res,
                        "stats": {
                            "total": len(terms),
                            "pending": sum(1 for t in terms if t.get("needs_confirm")),
                            "lock_frame": sum(1 for t in terms if t.get("subtitle_policy") == "lock_frame"),
                            "no_split": sum(1 for t in terms if t.get("subtitle_policy") == "no_split"),
                        },
                    }
                )

            if path == "/api/lexicons":
                brand_name = str(body.get("brand_name") or "").strip()
                if not brand_name:
                    return self._send_error_json("请输入品牌词典名称", 400)
                raw_terms = body.get("terms") or []
                norm_terms, warnings = normalize_and_validate_terms(raw_terms) if raw_terms else ([], [])
                lex = db.create_lexicon(
                    brand_name=brand_name,
                    version=str(body.get("version") or "1.0.0"),
                    terms=norm_terms,
                )
                return self._send_json({"ok": True, "lexicon": lex, "warnings": warnings})

            m = re.match(r"^/api/lexicons/([^/]+)/merge-terms$", path)
            if m:
                raw_terms = body.get("terms") or []
                norm_terms, warnings = normalize_and_validate_terms(raw_terms)
                if not norm_terms:
                    return self._send_error_json("没有可合并的有效词条", 400)
                lex = db.merge_lexicon_terms(m.group(1), norm_terms)
                if not lex:
                    return self._send_error_json("目标词典不存在", 404)
                return self._send_json({"ok": True, "lexicon": lex, "added_or_updated": len(norm_terms), "warnings": warnings})

            m = re.match(r"^/api/lexicons/([^/]+)/terms$", path)
            if m:
                lex = db.upsert_lexicon_term(m.group(1), body)
                if not lex:
                    return self._send_error_json("词典不存在", 404)
                return self._send_json({"ok": True, "lexicon": lex})

            if path == "/api/settings/test":
                module = str(body.get("module") or "")
                cfg = body.get("config") or db.get_settings().get(module, {})
                res = test_provider_connection(module, cfg)
                return self._send_json({"ok": True, "result": res})

            return self._send_error_json("未知接口路径", 404)
        except Exception as exc:
            self._send_error_json(str(exc), 500)

    def do_PUT(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        try:
            body = self._read_json_body()

            if path == "/api/settings":
                saved = db.save_settings(body)
                return self._send_json({"ok": True, "settings": saved})

            m = re.match(r"^/api/lexicons/([^/]+)$", path)
            if m:
                lex = db.update_lexicon_terms(
                    m.group(1),
                    terms=body.get("terms", []),
                    brand_name=body.get("brand_name"),
                    version=body.get("version"),
                )
                if not lex:
                    return self._send_error_json("词典不存在", 404)
                return self._send_json({"ok": True, "lexicon": lex})

            # ---- 更新第 1 步解析文档结构（或触发强制大模型重解析） ----
            m = re.match(r"^/api/jobs/([^/]+)/parsed-doc$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)

                updates: Dict[str, Any] = {}
                if "title" in body and str(body["title"]).strip():
                    updates["title"] = str(body["title"]).strip()
                if "raw_script" in body and isinstance(body["raw_script"], str):
                    updates["raw_script"] = body["raw_script"].strip()
                if "target_shot_count" in body and body["target_shot_count"]:
                    updates["target_shot_count"] = max(8, min(28, int(body["target_shot_count"])))

                if body.get("reparse_with_llm"):
                    raw_src = updates.get("raw_script") or job["raw_script"]
                    settings = db.get_settings()
                    p_doc = parse_script_document(raw_src, settings["llm"], force_llm=True)
                    updates["parsed_doc"] = p_doc
                elif "parsed_doc" in body and isinstance(body["parsed_doc"], dict):
                    p_in = body["parsed_doc"]
                    secs = []
                    for idx, s in enumerate(p_in.get("sections") or [], start=1):
                        nar = str(s.get("narration") or "").strip()
                        if not nar:
                            continue
                        secs.append(
                            {
                                "section_id": s.get("section_id") or f"sec_{idx:02d}",
                                "index": idx,
                                "heading": str(s.get("heading") or f"核心要点 {idx:02d}").strip(),
                                "narration": nar,
                            }
                        )
                    p_in["sections"] = secs
                    p_in["total_narration_chars"] = sum(len(x["narration"]) for x in secs)
                    updates["parsed_doc"] = p_in

                updated = db.update_job(job_id, **updates)
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 更新第 2 步双轨脚本 ----
            m = re.match(r"^/api/jobs/([^/]+)/dual-track$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                dt = body.get("dual_track")
                if not isinstance(dt, dict):
                    return self._send_error_json("双轨数据格式错误", 400)
                updated = db.update_job(job_id, dual_track=dt)
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 更新第 4 步 B-Roll 轨道列表 ----
            m = re.match(r"^/api/jobs/([^/]+)/brolls$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                brolls = body.get("broll")
                if not isinstance(brolls, list):
                    return self._send_error_json("叠加轨数据格式错误", 400)
                shots = list(job.get("storyboard") or [])
                tot = recompute_timeline(shots, brolls, shot_gap=SHOT_GAP_SEC)
                updated = db.update_job(
                    job_id,
                    storyboard=shots,
                    broll=brolls,
                    duration_sec=tot,
                    timeline_dirty=bool(job.get("has_video")),
                )
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 更新全局视觉样式（当修改单屏字宽或显式请求重切时，自动按词边界重切全片字幕） ----
            m = re.match(r"^/api/jobs/([^/]+)/style$", path)
            if m:
                job_id = m.group(1)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                prev_style = job.get("style") or {}
                resplit_flag = bool(body.get("resplit_subtitles"))
                style_patch = {k: v for k, v in body.items() if k != "resplit_subtitles"}
                merged_style = {**prev_style, **style_patch}

                updates: Dict[str, Any] = {
                    "style": merged_style,
                    "timeline_dirty": bool(job.get("has_video")),
                }

                width_changed = (
                    "max_subtitle_width" in style_patch
                    and float(style_patch["max_subtitle_width"] or 15) != float(prev_style.get("max_subtitle_width") or 15)
                )
                if width_changed or resplit_flag:
                    shots = list(job.get("storyboard") or [])
                    brolls = list(job.get("broll") or [])
                    if shots:
                        lex = db.get_lexicon(job["lexicon_id"]) or {"terms": []}
                        lex_terms = lex.get("terms") or []
                        max_w = float(merged_style.get("max_subtitle_width") or 15)
                        for s in shots:
                            disp = str(s.get("display_text") or "").strip()
                            if disp:
                                s["subtitle_frames"] = split_display_into_subtitle_frames(
                                    disp, lex_terms, max_width=max_w
                                )
                        tot = recompute_timeline(shots, brolls, shot_gap=SHOT_GAP_SEC)
                        updates["storyboard"] = shots
                        updates["broll"] = brolls
                        updates["duration_sec"] = tot

                updated = db.update_job(job_id, **updates)
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated)})

            # ---- 更新单个分镜文本、提示词或运镜 ----
            m = re.match(r"^/api/jobs/([^/]+)/shots/([^/]+)$", path)
            if m:
                job_id, shot_id = m.group(1), m.group(2)
                job = db.get_job(job_id, include_detail=True)
                if not job:
                    return self._send_error_json("任务不存在", 404)
                shots = list(job.get("storyboard") or [])
                brolls = list(job.get("broll") or [])
                target = next((s for s in shots if s["shot_id"] == shot_id), None)
                if not target:
                    return self._send_error_json("未找到对应分镜", 404)

                for field in ("display_text", "spoken_text", "motion", "visual_prompt", "section_heading"):
                    if field in body and body[field] is not None:
                        target[field] = str(body[field]).strip()

                if "display_text" in body and body["display_text"]:
                    lex = db.get_lexicon(job["lexicon_id"]) or {"terms": []}
                    max_w = float((job.get("style") or {}).get("max_subtitle_width") or 15)
                    target["subtitle_frames"] = split_display_into_subtitle_frames(
                        target["display_text"],
                        lex.get("terms") or [],
                        max_width=max_w,
                    )

                tot = recompute_timeline(shots, brolls, shot_gap=SHOT_GAP_SEC)
                updated = db.update_job(
                    job_id,
                    storyboard=shots,
                    broll=brolls,
                    duration_sec=tot,
                    timeline_dirty=bool(job.get("has_video")),
                )
                return self._send_json({"ok": True, "job": _enrich_job_media_urls(updated), "shot": target})

            return self._send_error_json("未知接口路径", 404)
        except Exception as exc:
            self._send_error_json(str(exc), 500)

    def do_DELETE(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        m = re.match(r"^/api/jobs/([^/]+)$", parsed.path)
        if m:
            ok = db.delete_job(m.group(1))
            return self._send_json({"ok": ok})
        m_lex = re.match(r"^/api/lexicons/([^/]+)$", parsed.path)
        if m_lex:
            ok, msg = db.delete_lexicon(m_lex.group(1))
            if not ok:
                return self._send_error_json(msg, 400)
            return self._send_json({"ok": True, "message": msg})
        self._send_error_json("未知接口路径", 404)


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True


def run_server(host: str = "127.0.0.1", port: int = DEFAULT_PORT) -> None:
    ensure_dirs()
    db.init_db()
    WORKER.start()
    server = ReusableThreadingHTTPServer((host, port), WorkbenchHandler)
    print(f"[视频智造工作台] 服务已启动：http://{host}:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        WORKER.stop()
        server.server_close()


if __name__ == "__main__":
    run_server()
