"""双池并发后台引擎：
1. 云端准备池（PrepPool，默认同时并行处理 3~4 个任务）：
   自动推进「脚本解析 -> 双轨生成 -> 15~20分镜拆解与生图 -> 逐段配音测时 -> B-Roll 轨道组装」，
   完成后自动驻留在 `ready_to_review`（待检查组装）状态，绝不盲目占满本机算力渲染；同时支持单步确认模式。
2. 本地导出渲染池（RenderPool，默认 1 路独立硬件编码队列）：
   仅当用户在多轨工作台确认无误点击「导出视频」后，使用 Apple VideoToolbox 硬件加速合成 1080x1920 高清 MP4。
"""

from __future__ import annotations

import threading
import time
import traceback
from concurrent.futures import Future, ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any, Dict, List, Set

from . import db
from .config import JOBS_DATA_DIR
from .providers import generate_shot_image, synthesize_shot_audio
from .renderer import render_job_video
from .script_pipeline import (
    SHOT_GAP_SEC,
    build_dual_track_sections,
    parse_script_document,
    plan_broll_track,
    recompute_timeline,
    split_sections_to_storyboard,
)

PREP_STEPS = ["parse", "dual_track", "storyboard", "tts", "broll"]


class DualPoolWorker:
    def __init__(self) -> None:
        self._stop_event = threading.Event()
        self._lock = threading.Lock()
        self._active_prep: Dict[str, Future] = {}
        self._active_render: Dict[str, Future] = {}
        self._prep_executor = ThreadPoolExecutor(max_workers=5, thread_name_prefix="prep-job")
        self._render_executor = ThreadPoolExecutor(max_workers=2, thread_name_prefix="render-job")
        self._scheduler_thread = threading.Thread(
            target=self._scheduler_loop, daemon=True, name="dual-pool-scheduler"
        )

    def start(self) -> None:
        db.reset_stale_running_jobs()
        if not self._scheduler_thread.is_alive():
            self._scheduler_thread.start()

    def stop(self) -> None:
        self._stop_event.set()

    def _sync_queue_snapshot(self) -> None:
        with self._lock:
            prep_ids = list(self._active_prep.keys())
            ren_ids = list(self._active_render.keys())
        db.set_queue_state(active_prep_ids=prep_ids, active_render_ids=ren_ids)

    def _scheduler_loop(self) -> None:
        while not self._stop_event.is_set():
            try:
                # 清理已结束的 Future
                changed = False
                with self._lock:
                    for jid in [k for k, f in self._active_prep.items() if f.done()]:
                        self._active_prep.pop(jid, None)
                        changed = True
                    for jid in [k for k, f in self._active_render.items() if f.done()]:
                        self._active_render.pop(jid, None)
                        changed = True
                if changed:
                    self._sync_queue_snapshot()

                q_state = db.get_queue_state()
                if q_state.get("paused"):
                    time.sleep(0.7)
                    continue

                settings = db.get_settings()
                pipe_cfg = settings.get("pipeline") or {}
                max_prep = max(1, min(5, int(pipe_cfg.get("prep_concurrency") or 3)))
                max_render = max(1, min(2, int(pipe_cfg.get("render_concurrency") or 1)))

                # 1. 调度云端准备池（支持 3~4 个任务同时并行准备）
                while True:
                    with self._lock:
                        if len(self._active_prep) >= max_prep:
                            break
                        excl: Set[str] = set(self._active_prep.keys())
                    next_job = db.pop_next_prep_job(exclude_ids=excl)
                    if not next_job:
                        break
                    jid = next_job["id"]
                    with self._lock:
                        self._active_prep[jid] = self._prep_executor.submit(self._run_prep_job, next_job)
                    self._sync_queue_snapshot()

                # 2. 调度本地导出渲染池（确认无误后的独立 FFmpeg 合成通道）
                while True:
                    with self._lock:
                        if len(self._active_render) >= max_render:
                            break
                        r_excl: Set[str] = set(self._active_render.keys())
                    r_job = db.pop_next_render_job(exclude_ids=r_excl)
                    if not r_job:
                        break
                    r_id = r_job["id"]
                    with self._lock:
                        self._active_render[r_id] = self._render_executor.submit(self._run_render_job, r_job)
                    self._sync_queue_snapshot()

                time.sleep(0.6)
            except Exception:
                traceback.print_exc()
                time.sleep(1.2)

    # ==================== 云端准备五步流水线 ====================

    def _should_stop_at(self, current_done_step: str, target_step: str) -> bool:
        if target_step not in PREP_STEPS:
            return False
        return PREP_STEPS.index(current_done_step) >= PREP_STEPS.index(target_step)

    def _pause_or_finish_prep(self, job_id: str, done_step: str, target_step: str, shots: List[Dict[str, Any]], total_dur: float) -> None:
        if done_step == "broll" or target_step == "broll" and done_step == "broll":
            db.update_job(
                job_id,
                status="ready_to_review",
                current_step="broll",
                duration_sec=total_dur,
                progress_text=f"轨道组装就绪（{len(shots)} 镜 · 约 {total_dur:.0f}秒）· 待检查导出",
            )
        else:
            step_labels = {
                "parse": "① 脚本结构解析已完成 · 待确认",
                "dual_track": "② 双轨脚本已生成 · 待确认",
                "storyboard": f"③ 分镜画面已生成（{len(shots)} 镜）· 待确认",
                "tts": "④ 口播配音已合成 · 待确认",
            }
            db.update_job(
                job_id,
                status="paused_step",
                current_step=done_step,
                duration_sec=total_dur,
                progress_text=step_labels.get(done_step, "当前步骤已完成 · 待确认下一步"),
            )

    def _run_prep_job(self, initial_job: Dict[str, Any]) -> None:
        job_id = initial_job["id"]
        job = db.get_job(job_id, include_detail=True) or initial_job
        steps = dict(job["steps"])
        settings = db.get_settings()
        lexicon = db.get_lexicon(job["lexicon_id"])
        if not lexicon:
            lexicons = db.list_lexicons()
            lexicon = lexicons[0] if lexicons else {"id": "default", "brand_name": "默认词典", "version": "1.0.0", "terms": []}

        job_dir = JOBS_DATA_DIR / job_id
        images_dir = job_dir / "images"
        audio_dir = job_dir / "audio"
        images_dir.mkdir(parents=True, exist_ok=True)
        audio_dir.mkdir(parents=True, exist_ok=True)

        try:
            # ---------- 步骤 1：脚本结构解析（分离元数据 / 章节小标题 / 纯口播） ----------
            if steps.get("parse") != "done":
                steps["parse"] = "running"
                db.update_job(
                    job_id,
                    status="running",
                    current_step="parse",
                    steps=steps,
                    error_message="",
                    progress_text="步骤 1/5：正在解析文稿结构（分离标题与口播）...",
                )
                parsed_doc = parse_script_document(job["raw_script"], settings["llm"])
                # 若解析出了明确主意图且原任务名是默认占位名，同步美化任务名
                intent_title = (parsed_doc.get("meta") or {}).get("intent") or ""
                new_title = job["title"]
                if intent_title and (new_title.startswith("口播视频任务") or new_title.startswith("批量脚本")):
                    new_title = intent_title[:42]

                steps["parse"] = "done"
                db.update_job(
                    job_id,
                    title=new_title,
                    steps=steps,
                    parsed_doc=parsed_doc,
                    progress_text=f"结构解析完成（{len(parsed_doc.get('sections') or [])} 个章节 · 口播 {parsed_doc.get('total_narration_chars', 0)} 字）",
                )
                job = db.get_job(job_id, include_detail=True) or job
                if self._should_stop_at("parse", job.get("target_step", "broll")):
                    self._pause_or_finish_prep(job_id, "parse", job["target_step"], [], 0.0)
                    return

            # ---------- 步骤 2：生成双轨脚本（字幕展示稿 vs AI配音读法稿） ----------
            if steps.get("dual_track") != "done":
                steps["dual_track"] = "running"
                db.update_job(
                    job_id,
                    status="running",
                    current_step="dual_track",
                    steps=steps,
                    progress_text="步骤 2/5：正在结合品牌词典与大模型生成配音/字幕双轨稿...",
                )
                parsed_doc = job.get("parsed_doc") or parse_script_document(job["raw_script"], settings["llm"])
                dual_track = build_dual_track_sections(parsed_doc, lexicon, settings["llm"])
                steps["dual_track"] = "done"
                db.update_job(
                    job_id,
                    steps=steps,
                    parsed_doc=parsed_doc,
                    dual_track=dual_track,
                    progress_text="双轨脚本生成完毕（配音读法与画面字幕已对齐）",
                )
                job = db.get_job(job_id, include_detail=True) or job
                if self._should_stop_at("dual_track", job.get("target_step", "broll")):
                    self._pause_or_finish_prep(job_id, "dual_track", job["target_step"], [], 0.0)
                    return

            # ---------- 步骤 3：拆解 15~20 个分镜并并发生成分镜主画面 ----------
            shots: List[Dict[str, Any]] = list(job.get("storyboard") or [])
            if steps.get("storyboard") != "done" or not shots:
                steps["storyboard"] = "running"
                target_cnt = int(job.get("target_shot_count") or settings.get("pipeline", {}).get("default_target_shots") or 18)
                db.update_job(
                    job_id,
                    status="running",
                    current_step="storyboard",
                    steps=steps,
                    progress_text=f"步骤 3/5：正在拆解 {target_cnt} 个分镜并规划画面提示词...",
                )
                style_cfg = job.get("style") or db.default_style()
                if not shots:
                    shots, _ = split_sections_to_storyboard(
                        parsed_doc=job.get("parsed_doc") or {},
                        dual_track=job.get("dual_track") or {},
                        lexicon=lexicon,
                        llm_cfg=settings["llm"],
                        target_shots=target_cnt,
                        max_subtitle_width=float(style_cfg.get("max_subtitle_width") or 15),
                        default_motion=style_cfg.get("default_motion", "zoom_in"),
                    )
                    db.update_job(
                        job_id,
                        storyboard=shots,
                        progress_text=f"已拆解为 {len(shots)} 个分镜，开始并发生成竖屏画面（0/{len(shots)}）...",
                    )

                img_cfg = settings["image"]
                pending_imgs = [
                    s for s in shots if not ((s.get("image_path") or "").strip() and Path(s["image_path"]).is_file())
                ]
                img_workers = max(1, min(int(img_cfg.get("max_concurrency") or 4), len(pending_imgs) or 1))
                done_imgs = len(shots) - len(pending_imgs)

                def _gen_one_img(shot_obj: Dict[str, Any]):
                    out_p = images_dir / f"{shot_obj['shot_id']}.png"
                    return generate_shot_image(
                        out_path=out_p,
                        shot_index=shot_obj["index"],
                        title=job["title"],
                        display_text=shot_obj["display_text"],
                        visual_prompt=shot_obj["visual_prompt"],
                        protected_terms=shot_obj.get("matched_protected_terms", []),
                        image_cfg=img_cfg,
                    )

                if pending_imgs:
                    with ThreadPoolExecutor(max_workers=img_workers, thread_name_prefix="shot-img") as pool:
                        futs = {pool.submit(_gen_one_img, s): s for s in pending_imgs}
                        for fut in as_completed(futs):
                            s_ref = futs[fut]
                            try:
                                saved_p, mode = fut.result()
                                s_ref["image_path"] = str(saved_p)
                                s_ref["image_mode"] = mode
                            except Exception as exc:
                                s_ref["image_mode"] = f"error:{type(exc).__name__}"
                            done_imgs += 1
                            db.update_job(
                                job_id,
                                storyboard=shots,
                                progress_text=f"步骤 3/5：分镜画面生成中（{done_imgs}/{len(shots)} 镜）",
                            )

                steps["storyboard"] = "done"
                tot_est = recompute_timeline(shots, job.get("broll") or [])
                db.update_job(
                    job_id,
                    steps=steps,
                    storyboard=shots,
                    duration_sec=tot_est,
                    progress_text=f"分镜拆解与画面已就绪（共 {len(shots)} 镜）",
                )
                job = db.get_job(job_id, include_detail=True) or job
                if self._should_stop_at("storyboard", job.get("target_step", "broll")):
                    self._pause_or_finish_prep(job_id, "storyboard", job["target_step"], shots, tot_est)
                    return

            # ---------- 步骤 4：逐镜口播语音合成与真实时长锚定 ----------
            shots = list(job.get("storyboard") or [])
            if steps.get("tts") != "done":
                steps["tts"] = "running"
                db.update_job(
                    job_id,
                    status="running",
                    current_step="tts",
                    steps=steps,
                    progress_text=f"步骤 4/5：正在合成口播语音（0/{len(shots)} 段）...",
                )
                tts_cfg = settings["tts"]
                pending_auds = [
                    s for s in shots if not ((s.get("audio_path") or "").strip() and Path(s["audio_path"]).is_file())
                ]
                tts_workers = max(1, min(int(tts_cfg.get("max_concurrency") or 3), len(pending_auds) or 1))
                done_auds = len(shots) - len(pending_auds)

                def _gen_one_tts(shot_obj: Dict[str, Any]):
                    out_wav = audio_dir / f"{shot_obj['shot_id']}.wav"
                    return synthesize_shot_audio(out_wav, shot_obj["spoken_text"], tts_cfg)

                if pending_auds:
                    with ThreadPoolExecutor(max_workers=tts_workers, thread_name_prefix="shot-tts") as pool:
                        futs = {pool.submit(_gen_one_tts, s): s for s in pending_auds}
                        for fut in as_completed(futs):
                            s_ref = futs[fut]
                            saved_wav, dur, mode = fut.result()
                            s_ref["audio_path"] = str(saved_wav)
                            s_ref["duration_sec"] = dur
                            s_ref["audio_mode"] = mode
                            done_auds += 1
                            cur_tot = recompute_timeline(shots, job.get("broll") or [])
                            db.update_job(
                                job_id,
                                storyboard=shots,
                                duration_sec=cur_tot,
                                progress_text=f"步骤 4/5：口播配音合成中（{done_auds}/{len(shots)} 段 · 累计 {cur_tot:.0f}秒）",
                            )

                tot_dur = recompute_timeline(shots, job.get("broll") or [])
                steps["tts"] = "done"
                db.update_job(
                    job_id,
                    steps=steps,
                    storyboard=shots,
                    duration_sec=tot_dur,
                    progress_text=f"口播配音全部完成（共 {len(shots)} 段 · 总时长 {tot_dur:.1f}秒）",
                )
                job = db.get_job(job_id, include_detail=True) or job
                if self._should_stop_at("tts", job.get("target_step", "broll")):
                    self._pause_or_finish_prep(job_id, "tts", job["target_step"], shots, tot_dur)
                    return

            # ---------- 步骤 5：基于小标题添加 B-Roll 叠加轨并完成视频组装 ----------
            shots = list(job.get("storyboard") or [])
            brolls = list(job.get("broll") or [])
            if steps.get("broll") != "done" or not brolls:
                steps["broll"] = "running"
                db.update_job(
                    job_id,
                    status="running",
                    current_step="broll",
                    steps=steps,
                    progress_text="步骤 5/5：正在根据章节小标题规划画面叠加卡并对齐四轨时间轴...",
                )
                brolls, _ = plan_broll_track(
                    parsed_doc=job.get("parsed_doc") or {},
                    shots=shots,
                    llm_cfg=settings["llm"],
                )
                tot_dur = recompute_timeline(shots, brolls, shot_gap=SHOT_GAP_SEC)
                steps["broll"] = "done"
                db.update_job(
                    job_id,
                    steps=steps,
                    storyboard=shots,
                    broll=brolls,
                    duration_sec=tot_dur,
                )
            else:
                tot_dur = recompute_timeline(shots, brolls, shot_gap=SHOT_GAP_SEC)
                steps["broll"] = "done"
                db.update_job(job_id, steps=steps, storyboard=shots, broll=brolls, duration_sec=tot_dur)

            job = db.get_job(job_id, include_detail=True) or job
            # 如果用户直接点了导出（target_step == 'render'），无缝转入本地渲染队列；否则停在 ready_to_review 等待人工检查！
            if job.get("target_step") == "render":
                db.update_job(
                    job_id,
                    status="render_queued",
                    current_step="render",
                    progress_text="准备完毕 · 已进入硬件加速导出队列...",
                )
            else:
                self._pause_or_finish_prep(job_id, "broll", "broll", shots, tot_dur)

        except Exception as exc:
            traceback.print_exc()
            cur = db.get_job(job_id, include_detail=False)
            cur_step = cur["current_step"] if cur else "parse"
            steps[cur_step] = "error"
            db.update_job(
                job_id,
                status="failed",
                steps=steps,
                error_message=str(exc),
                anomaly_count=1,
                anomaly_summary=f"准备异常：{str(exc)[:42]}",
                progress_text=f"执行失败：{str(exc)[:42]}",
            )

    # ==================== 本地独立硬件加速渲染导出 ====================

    def _run_render_job(self, initial_job: Dict[str, Any]) -> None:
        job_id = initial_job["id"]
        job = db.get_job(job_id, include_detail=True) or initial_job
        steps = dict(job["steps"])
        settings = db.get_settings()
        use_hw = bool((settings.get("pipeline") or {}).get("hw_accel", True))

        try:
            steps["render"] = "running"
            db.update_job(
                job_id,
                status="rendering",
                current_step="render",
                steps=steps,
                error_message="",
                progress_text="正在启动硬件编码合成高清 9:16 成片...",
            )

            shots = list(job.get("storyboard") or [])
            brolls = list(job.get("broll") or [])
            style_cfg = job.get("style") or db.default_style()

            def _on_prog(msg: str) -> None:
                db.update_job(job_id, progress_text=msg)

            final_mp4, total_dur = render_job_video(
                job_id=job_id,
                storyboard=shots,
                brolls=brolls,
                style_cfg=style_cfg,
                use_hw_accel=use_hw,
                on_progress=_on_prog,
            )

            steps["render"] = "done"
            db.update_job(
                job_id,
                status="completed",
                current_step="render",
                steps=steps,
                storyboard=shots,
                broll=brolls,
                output_video_path=str(final_mp4),
                duration_sec=total_dur,
                timeline_dirty=False,
                anomaly_count=0,
                anomaly_summary="",
                progress_text=f"成片已导出 · {total_dur:.1f}秒",
            )
        except Exception as exc:
            traceback.print_exc()
            steps["render"] = "error"
            db.update_job(
                job_id,
                status="failed",
                current_step="render",
                steps=steps,
                error_message=str(exc),
                anomaly_count=1,
                anomaly_summary=f"导出失败：{str(exc)[:42]}",
                progress_text=f"导出渲染失败：{str(exc)[:42]}",
            )


WORKER = DualPoolWorker()
