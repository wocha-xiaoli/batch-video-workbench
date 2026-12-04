"""确定性高清 9:16 视频渲染引擎（支持 B-Roll 图文叠加层 + 防拆帧字幕 + Apple VideoToolbox 硬件加速 + 单镜增量缓存）：
纵向四层黄金视觉布局（1080x1920）：
- 顶部安全区 (y: 108~236)  ：章节小标题横幅（chapter_bar，将文档中的「标题：...」渲染为高质感导视条）
- 中部主视觉 (y: 240~1070) ：分镜主画面（带平滑缩放/平移呼吸动效）
- 中下浮层区 (y: 1080~1455)：重点型号与参数信息卡（info_card，柔和淡入淡出）
- 底部字幕区 (y: 1530~1710)：防拆帧展示字幕硬烧录
"""

from __future__ import annotations

import hashlib
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

from PIL import Image, ImageDraw, ImageFont

from .config import JOBS_DATA_DIR, detect_chinese_font
from .providers import probe_media_duration
from .script_pipeline import SHOT_GAP_SEC, format_subtitle_lines, recompute_timeline

VIDEO_W = 1080
VIDEO_H = 1920
FPS = 25

BROLL_THEMES: Dict[str, Dict[str, Tuple[int, int, int, int]]] = {
    "tech_blue": {
        "card_bg": (15, 23, 42, 224),
        "card_border": (59, 130, 246, 210),
        "accent": (37, 99, 235, 255),
        "accent_soft": (59, 130, 246, 52),
        "badge_text": (255, 255, 255, 255),
        "title": (255, 255, 255, 255),
        "bullet": (226, 232, 240, 250),
        "dot": (96, 165, 250, 255),
    },
    "dark_glass": {
        "card_bg": (17, 24, 39, 230),
        "card_border": (255, 255, 255, 95),
        "accent": (5, 150, 105, 255),
        "accent_soft": (16, 185, 129, 48),
        "badge_text": (255, 255, 255, 255),
        "title": (255, 255, 255, 255),
        "bullet": (229, 231, 235, 250),
        "dot": (52, 211, 153, 255),
    },
    "warm_amber": {
        "card_bg": (24, 24, 27, 230),
        "card_border": (245, 158, 11, 215),
        "accent": (217, 119, 6, 255),
        "accent_soft": (245, 158, 11, 48),
        "badge_text": (255, 255, 255, 255),
        "title": (254, 243, 199, 255),
        "bullet": (244, 244, 245, 250),
        "dot": (251, 191, 36, 255),
    },
}


def _load_pil_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    fp = detect_chinese_font(bold=bold)
    if fp:
        try:
            return ImageFont.truetype(fp, size=size)
        except Exception:
            pass
    return ImageFont.load_default()


def _wrap_text_by_pixel(draw: ImageDraw.ImageDraw, text: str, font: Any, max_px: int, max_lines: int = 2) -> List[str]:
    text = (text or "").strip()
    if not text:
        return []
    lines: List[str] = []
    cur = ""
    for ch in text:
        cand = cur + ch
        bbox = draw.textbbox((0, 0), cand, font=font)
        if (bbox[2] - bbox[0]) > max_px and cur:
            lines.append(cur)
            cur = ch
            if len(lines) >= max_lines:
                break
        else:
            cur = cand
    if cur and len(lines) < max_lines:
        lines.append(cur)
    return lines


def render_broll_overlay_png(
    broll: Dict[str, Any],
    theme_name: str,
    out_png: Path,
) -> Path:
    """将单条 B-Roll 元素（章节小标题横幅或重点信息卡）渲染为 1080x1920 RGBA 透明图层。"""
    palette = BROLL_THEMES.get(theme_name) or BROLL_THEMES["tech_blue"]
    img = Image.new("RGBA", (VIDEO_W, VIDEO_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img, "RGBA")

    b_type = broll.get("type", "info_card")
    badge = str(broll.get("badge") or ("章节导览" if b_type == "chapter_bar" else "核心要点")).strip()
    title = str(broll.get("title") or "").strip()
    bullets = [str(x).strip() for x in (broll.get("bullets") or []) if str(x).strip()][:3]

    if b_type == "chapter_bar":
        # 顶部章节小标题横幅
        f_badge = _load_pil_font(26, bold=True)
        f_title = _load_pil_font(38, bold=True)
        margin_x = 52
        box_w = VIDEO_W - margin_x * 2
        badge_bbox = draw.textbbox((0, 0), badge, font=f_badge)
        badge_w = (badge_bbox[2] - badge_bbox[0]) + 36

        avail_title_w = box_w - badge_w - 68
        t_lines = _wrap_text_by_pixel(draw, title, f_title, avail_title_w, max_lines=2)
        if len(t_lines) > 1:
            f_title = _load_pil_font(33, bold=True)
            t_lines = _wrap_text_by_pixel(draw, title, f_title, avail_title_w, max_lines=2)

        box_h = 98 if len(t_lines) <= 1 else 132
        top_y = 108
        bot_y = top_y + box_h

        # 柔和投影与主框
        draw.rounded_rectangle(
            (margin_x + 4, top_y + 6, VIDEO_W - margin_x + 4, bot_y + 6),
            radius=24,
            fill=(0, 0, 0, 82),
        )
        draw.rounded_rectangle(
            (margin_x, top_y, VIDEO_W - margin_x, bot_y),
            radius=24,
            fill=palette["card_bg"],
            outline=palette["card_border"],
            width=2,
        )

        # 左侧章节胶囊
        pill_h = 48
        pill_y = top_y + (box_h - pill_h) // 2
        pill_x = margin_x + 22
        draw.rounded_rectangle(
            (pill_x, pill_y, pill_x + badge_w, pill_y + pill_h),
            radius=14,
            fill=palette["accent"],
        )
        draw.text((pill_x + 18, pill_y + 9), badge, fill=palette["badge_text"], font=f_badge)

        # 右侧章节小标题文字
        tx = pill_x + badge_w + 22
        if len(t_lines) == 1:
            draw.text((tx, top_y + (box_h - 42) // 2), t_lines[0], fill=palette["title"], font=f_title)
        else:
            ty = top_y + 20
            for ln in t_lines:
                draw.text((tx, ty), ln, fill=palette["title"], font=f_title)
                ty += 44
    else:
        # 中下部重点型号/参数信息卡（info_card）
        f_badge = _load_pil_font(24, bold=True)
        f_title = _load_pil_font(38, bold=True)
        f_bullet = _load_pil_font(31, bold=False)

        margin_x = 64
        box_w = VIDEO_W - margin_x * 2
        inner_w = box_w - 64

        wrapped_bullets: List[List[str]] = []
        total_b_lines = 0
        for b_txt in bullets:
            bl = _wrap_text_by_pixel(draw, b_txt, f_bullet, inner_w - 34, max_lines=2)
            if bl:
                wrapped_bullets.append(bl)
                total_b_lines += len(bl)

        header_h = 96
        body_h = total_b_lines * 46 + max(0, len(wrapped_bullets) - 1) * 10 + 34
        card_h = header_h + body_h
        bot_y = 1452
        top_y = bot_y - card_h

        # 柔和阴影 + 半透明磨砂底框
        draw.rounded_rectangle(
            (margin_x + 5, top_y + 8, VIDEO_W - margin_x + 5, bot_y + 8),
            radius=28,
            fill=(0, 0, 0, 95),
        )
        draw.rounded_rectangle(
            (margin_x, top_y, VIDEO_W - margin_x, bot_y),
            radius=28,
            fill=palette["card_bg"],
            outline=palette["card_border"],
            width=3,
        )
        # 左侧装饰高亮边条
        draw.rounded_rectangle(
            (margin_x, top_y + 24, margin_x + 9, bot_y - 24),
            radius=4,
            fill=palette["accent"],
        )

        # 头部：分类角标 + 卡片标题
        bx = margin_x + 32
        hy = top_y + 24
        b_bbox = draw.textbbox((0, 0), badge, font=f_badge)
        bw = (b_bbox[2] - b_bbox[0]) + 28
        draw.rounded_rectangle((bx, hy + 4, bx + bw, hy + 44), radius=11, fill=palette["accent"])
        draw.text((bx + 14, hy + 10), badge, fill=palette["badge_text"], font=f_badge)

        t_avail = inner_w - bw - 18
        t_line = (_wrap_text_by_pixel(draw, title, f_title, t_avail, max_lines=1) or [title[:14]])[0]
        draw.text((bx + bw + 18, hy + 2), t_line, fill=palette["title"], font=f_title)

        # 分割细线
        sep_y = top_y + header_h - 8
        draw.line([(bx, sep_y), (VIDEO_W - margin_x - 32, sep_y)], fill=(255, 255, 255, 36), width=2)

        # 要点列表
        cy = sep_y + 18
        for bl_group in wrapped_bullets:
            # 高亮圆点
            draw.ellipse((bx + 4, cy + 12, bx + 18, cy + 26), fill=palette["dot"])
            for li, ln in enumerate(bl_group):
                draw.text((bx + 32, cy), ln, fill=palette["bullet"], font=f_bullet)
                cy += 44
            cy += 8

    out_png.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_png, format="PNG")
    return out_png


# ==================== ASS 防拆帧烧录字幕生成 ====================

def _ass_time(seconds: float) -> str:
    total_cs = max(0, int(round(seconds * 100)))
    cs = total_cs % 100
    total_s = total_cs // 100
    s = total_s % 60
    total_m = total_s // 60
    m = total_m % 60
    h = total_m // 60
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def _escape_ass(text: str) -> str:
    return text.replace("\\", "\\\\").replace("{", "\\{").replace("}", "\\}").replace("\n", "\\N")


def _format_frame_text_for_vertical(frame: Dict[str, Any]) -> str:
    raw_lines = frame.get("lines")
    if isinstance(raw_lines, list) and raw_lines:
        clean_lines = [str(ln).strip() for ln in raw_lines if str(ln).strip()]
        if clean_lines:
            return "\\N".join(_escape_ass(ln) for ln in clean_lines)
    text = str(frame.get("text") or "").strip()
    if not text:
        return ""
    lines = format_subtitle_lines(text, single_line_max=15.6)
    return "\\N".join(_escape_ass(ln) for ln in (lines or [text]))


def build_ass_subtitles(
    storyboard: List[Dict[str, Any]],
    style_cfg: Dict[str, Any],
    ass_path: Path,
) -> Path:
    theme = style_cfg.get("subtitle_theme", "black_outline")
    font_name = (
        "Hiragino Sans GB"
        if Path("/System/Library/Fonts/Hiragino Sans GB.ttc").exists()
        else ("STHeiti" if Path("/System/Library/Fonts/STHeiti Medium.ttc").exists() else "Arial Unicode MS")
    )

    if theme == "dark_box":
        primary, outline_col, back_col, border_style, outline_w, shadow = (
            "&H00FFFFFF",
            "&H0018181B",
            "&H77000000",
            3,
            14,
            0,
        )
    elif theme == "warm_gold":
        primary, outline_col, back_col, border_style, outline_w, shadow = (
            "&H0058E2FF",
            "&H00111827",
            "&H66000000",
            1,
            5,
            2,
        )
    else:
        primary, outline_col, back_col, border_style, outline_w, shadow = (
            "&H00FFFFFF",
            "&H00111827",
            "&H66000000",
            1,
            5,
            2,
        )

    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {VIDEO_W}
PlayResY: {VIDEO_H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,{font_name},58,{primary},&H000000FF,{outline_col},{back_col},1,0,0,0,100,100,1,0,{border_style},{outline_w},{shadow},2,64,64,250,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events: List[str] = []
    for shot in storyboard:
        s_start = float(shot.get("start_sec") or 0.0)
        s_dur = max(0.8, float(shot.get("duration_sec") or 3.5))
        frames = shot.get("subtitle_frames") or [{"text": shot.get("display_text", "")}]
        valid_frames = [f for f in frames if (f.get("text") or "").strip()]
        if not valid_frames:
            continue

        weights = [max(2.0, float(f.get("visual_width") or len(f.get("text", "")))) for f in valid_frames]
        total_w = sum(weights) or 1.0
        inner_cur = s_start
        for idx, fr in enumerate(valid_frames):
            share = s_dur * (weights[idx] / total_w)
            st = inner_cur
            ed = (s_start + s_dur) if idx == len(valid_frames) - 1 else (inner_cur + share)
            formatted = _format_frame_text_for_vertical(fr)
            events.append(f"Dialogue: 0,{_ass_time(st)},{_ass_time(ed)},Default,,0,0,0,,{formatted}")
            inner_cur = ed

    ass_path.parent.mkdir(parents=True, exist_ok=True)
    ass_path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
    return ass_path


# ==================== FFmpeg 硬件编码探测与单镜并行合成 ====================

_HW_ENCODER_CHECKED: Optional[bool] = None


def _supports_videotoolbox() -> bool:
    global _HW_ENCODER_CHECKED
    if _HW_ENCODER_CHECKED is not None:
        return _HW_ENCODER_CHECKED
    try:
        proc = subprocess.run(["ffmpeg", "-encoders"], capture_output=True, text=True, timeout=8)
        _HW_ENCODER_CHECKED = "h264_videotoolbox" in (proc.stdout or "")
    except Exception:
        _HW_ENCODER_CHECKED = False
    return bool(_HW_ENCODER_CHECKED)


def _video_codec_args(use_hw: bool) -> List[str]:
    if use_hw and _supports_videotoolbox():
        return ["-c:v", "h264_videotoolbox", "-b:v", "5500k", "-pix_fmt", "yuv420p"]
    return ["-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p"]


def _motion_filter(motion: str, frames_count: int) -> str:
    # 缩放到 1.18 倍足够平滑缩放平移，避免放大到 2 倍造成不必要的 CPU 开销
    sw = int(VIDEO_W * 1.2)
    sh = int(VIDEO_H * 1.2)
    base_scale = f"scale={sw}:{sh}:force_original_aspect_ratio=increase,crop={sw}:{sh}"
    if motion == "zoom_out":
        zp = f"zoompan=z='max(1.0,1.12-0.12*on/{frames_count})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames_count}:s={VIDEO_W}x{VIDEO_H}:fps={FPS}"
    elif motion == "pan_right":
        zp = f"zoompan=z='1.10':x='min(iw-iw/zoom,(iw-iw/zoom)*on/{frames_count})':y='ih/2-(ih/zoom/2)':d={frames_count}:s={VIDEO_W}x{VIDEO_H}:fps={FPS}"
    elif motion == "static":
        zp = f"zoompan=z='1.0':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames_count}:s={VIDEO_W}x{VIDEO_H}:fps={FPS}"
    else:
        zp = f"zoompan=z='min(1.12,1.0+0.12*on/{frames_count})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames_count}:s={VIDEO_W}x{VIDEO_H}:fps={FPS}"
    return f"{base_scale},{zp},format=rgba"


def render_job_video(
    job_id: str,
    storyboard: List[Dict[str, Any]],
    brolls: List[Dict[str, Any]],
    style_cfg: Dict[str, Any],
    use_hw_accel: bool = True,
    on_progress: Optional[Callable[[str], None]] = None,
) -> Tuple[Path, float]:
    """将分镜画面轨、B-Roll 图文叠加轨、口播音频轨与防拆字幕轨合成为 1080x1920 MP4 成片。"""
    if not storyboard:
        raise RuntimeError("分镜列表为空，无法导出视频")

    job_dir = JOBS_DATA_DIR / job_id
    clips_dir = job_dir / "render_tmp"
    overlays_dir = clips_dir / "overlays"
    clips_dir.mkdir(parents=True, exist_ok=True)
    overlays_dir.mkdir(parents=True, exist_ok=True)

    # 1. 确保全轨道时间轴精准对齐
    recompute_timeline(storyboard, brolls, shot_gap=SHOT_GAP_SEC)

    broll_theme = style_cfg.get("broll_theme", "tech_blue")
    show_ch = style_cfg.get("show_chapter_bar", True)
    show_cards = style_cfg.get("show_info_cards", True)
    default_motion = style_cfg.get("default_motion", "zoom_in")

    active_brolls: List[Dict[str, Any]] = []
    overlay_files: Dict[str, Path] = {}
    for br in brolls:
        btype = br.get("type", "info_card")
        if btype == "chapter_bar" and not show_ch:
            continue
        if btype == "info_card" and not show_cards:
            continue
        bid = br["broll_id"]
        sig = hashlib.md5(
            json.dumps({"br": br, "theme": broll_theme}, ensure_ascii=False, sort_keys=True).encode("utf-8")
        ).hexdigest()[:10]
        ov_png = overlays_dir / f"{bid}_{sig}.png"
        if not ov_png.exists():
            render_broll_overlay_png(br, broll_theme, ov_png)
        overlay_files[bid] = ov_png
        active_brolls.append(br)

    # 2. 单镜合成函数（支持增量签名缓存：未改动的分镜直接复用上次渲染好的 clip，局部重改极速出片！）
    total_shots = len(storyboard)
    done_counter = [0]

    def _render_single_clip(idx: int, shot: Dict[str, Any]) -> Path:
        raw_img = (shot.get("image_path") or "").strip()
        raw_aud = (shot.get("audio_path") or "").strip()
        img_path = Path(raw_img) if raw_img else Path("/nonexistent")
        aud_path = Path(raw_aud) if raw_aud else Path("/nonexistent")
        if not img_path.is_file():
            raise FileNotFoundError(f"第 {idx:02d} 镜缺少分镜图片，请先生成该镜图片")
        if not aud_path.is_file():
            raise FileNotFoundError(f"第 {idx:02d} 镜缺少配音音频，请先生成该镜语音")

        dur = max(0.8, float(shot.get("duration_sec") or probe_media_duration(aud_path)))
        is_last = idx == total_shots
        pad_gap = 0.05 if is_last else SHOT_GAP_SEC
        clip_dur = round(dur + pad_gap, 3)
        frames_count = max(20, int(round(clip_dur * FPS)))
        motion = shot.get("motion") or default_motion

        s_start = float(shot.get("start_sec") or 0.0)
        s_end = s_start + clip_dur

        # 找出与本镜时间有交集的 B-Roll 图层（先叠 chapter_bar，再叠 info_card）
        hit_overlays: List[Tuple[Dict[str, Any], Path, float, float]] = []
        for br in sorted(active_brolls, key=lambda x: 0 if x.get("type") == "chapter_bar" else 1):
            b_st = float(br.get("start_sec") or 0.0)
            b_ed = float(br.get("end_sec") or 0.0)
            # 若 chapter_bar 覆盖到本镜且下一镜仍属于同一 chapter_bar，无缝跨越 SHOT_GAP_SEC 间隔避免闪烁！
            if br.get("type") == "chapter_bar" and abs(b_ed - (s_start + dur)) > 0.05 and b_ed > s_start + dur:
                eff_ed = max(b_ed, s_end)
            else:
                eff_ed = b_ed
            ov_s = max(s_start, b_st)
            ov_e = min(s_end, eff_ed)
            if ov_e - ov_s >= 0.2:
                rel_s = round(max(0.0, ov_s - s_start), 2)
                rel_e = round(min(clip_dur, ov_e - s_start), 2)
                hit_overlays.append((br, overlay_files[br["broll_id"]], rel_s, rel_e))

        sig_payload = {
            "img_stat": f"{img_path.stat().st_mtime_ns}:{img_path.stat().st_size}",
            "aud_stat": f"{aud_path.stat().st_mtime_ns}:{aud_path.stat().st_size}",
            "clip_dur": clip_dur,
            "motion": motion,
            "overlays": [(p.name, rs, re_) for _, p, rs, re_ in hit_overlays],
        }
        clip_hash = hashlib.md5(json.dumps(sig_payload, sort_keys=True).encode("utf-8")).hexdigest()[:12]
        clip_out = clips_dir / f"clip_{idx:02d}_{clip_hash}.mp4"
        if clip_out.exists() and clip_out.stat().st_size > 1024:
            return clip_out

        # 清理该镜旧版本缓存片段
        for old_c in clips_dir.glob(f"clip_{idx:02d}_*.mp4"):
            old_c.unlink(missing_ok=True)

        inputs: List[str] = ["-i", str(img_path), "-i", str(aud_path)]
        for _, ov_p, _, _ in hit_overlays:
            inputs.extend(["-loop", "1", "-t", str(clip_dur), "-i", str(ov_p)])

        fc_parts: List[str] = [f"[0:v]{_motion_filter(motion, frames_count)}[v0]"]
        cur_v = "[v0]"
        for ov_i, (br, _, rel_s, rel_e) in enumerate(hit_overlays):
            in_idx = 2 + ov_i
            ov_label = f"[ov{ov_i}]"
            next_v = f"[v{ov_i + 1}]"
            if br.get("type") == "info_card" and (rel_e - rel_s) >= 1.0:
                fade_out_st = max(rel_s + 0.25, round(rel_e - 0.25, 2))
                fc_parts.append(
                    f"[{in_idx}:v]format=rgba,fade=t=in:st={rel_s}:d=0.22:alpha=1,fade=t=out:st={fade_out_st}:d=0.22:alpha=1{ov_label}"
                )
            else:
                fc_parts.append(f"[{in_idx}:v]format=rgba{ov_label}")
            fc_parts.append(
                f"{cur_v}{ov_label}overlay=0:0:enable='between(t,{rel_s},{rel_e})':shortest=1{next_v}"
            )
            cur_v = next_v

        fc_parts.append(f"{cur_v}format=yuv420p[vout]")
        fc_parts.append(f"[1:a]aresample=44100,aformat=channel_layouts=stereo,apad=pad_dur={pad_gap},atrim=0:{clip_dur}[aout]")

        cmd = [
            "ffmpeg",
            "-y",
            *inputs,
            "-filter_complex",
            ";".join(fc_parts),
            "-map",
            "[vout]",
            "-map",
            "[aout]",
            "-t",
            str(clip_dur),
            *_video_codec_args(use_hw_accel),
            "-c:a",
            "aac",
            "-ar",
            "44100",
            "-ac",
            "2",
            "-b:a",
            "128k",
            str(clip_out),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=150)
        if proc.returncode != 0 and use_hw_accel:
            # 若硬件编码器偶发忙碌，自动回退 libx264 重试一次
            cmd_sw = [
                "ffmpeg",
                "-y",
                *inputs,
                "-filter_complex",
                ";".join(fc_parts),
                "-map",
                "[vout]",
                "-map",
                "[aout]",
                "-t",
                str(clip_dur),
                *_video_codec_args(False),
                "-c:a",
                "aac",
                "-ar",
                "44100",
                "-ac",
                "2",
                "-b:a",
                "128k",
                str(clip_out),
            ]
            proc = subprocess.run(cmd_sw, capture_output=True, text=True, timeout=150)
        if proc.returncode != 0:
            raise RuntimeError(f"第 {idx:02d} 镜合成失败：{proc.stderr[-380:]}")
        return clip_out

    # 使用 2 路线程温和并发合成单镜片段（既快又不撑爆本机 CPU）
    ordered_clips: Dict[int, Path] = {}
    with ThreadPoolExecutor(max_workers=2, thread_name_prefix="clip-enc") as pool:
        futs = {pool.submit(_render_single_clip, i, s): i for i, s in enumerate(storyboard, start=1)}
        for fut in as_completed(futs):
            idx = futs[fut]
            ordered_clips[idx] = fut.result()
            done_counter[0] += 1
            if on_progress:
                on_progress(f"正在硬件加速合成镜头与叠加层（{done_counter[0]}/{total_shots}）...")

    # 3. 无损拼接全部镜头母版
    if on_progress:
        on_progress("正在拼接全片轨道并烧录防拆帧字幕...")

    concat_lines = [f"file '{ordered_clips[i].resolve()}'" for i in range(1, total_shots + 1)]
    concat_file = clips_dir / "concat.txt"
    concat_file.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")
    merged_raw = clips_dir / "merged_raw.mp4"

    proc_merge = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_file),
            "-c",
            "copy",
            str(merged_raw),
        ],
        capture_output=True,
        text=True,
        timeout=120,
    )
    if proc_merge.returncode != 0:
        raise RuntimeError(f"分镜拼接失败：{proc_merge.stderr[-380:]}")

    # 4. 生成防拆帧 ASS 字幕并高速烧录成最终成片
    ass_path = job_dir / "subtitles.ass"
    build_ass_subtitles(storyboard, style_cfg, ass_path)

    final_out = job_dir / f"final_{job_id}.mp4"
    ass_escaped = str(ass_path.resolve()).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")
    font_file = detect_chinese_font(bold=False)
    fonts_dir = str(Path(font_file).parent) if font_file else "/System/Library/Fonts"
    fonts_escaped = fonts_dir.replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")

    burn_cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(merged_raw),
        "-vf",
        f"ass='{ass_escaped}':fontsdir='{fonts_escaped}'",
        *_video_codec_args(use_hw_accel),
        "-c:a",
        "copy",
        "-movflags",
        "+faststart",
        str(final_out),
    ]
    proc_burn = subprocess.run(burn_cmd, capture_output=True, text=True, timeout=240)
    if proc_burn.returncode != 0 and use_hw_accel:
        burn_cmd_sw = [
            "ffmpeg",
            "-y",
            "-i",
            str(merged_raw),
            "-vf",
            f"ass='{ass_escaped}':fontsdir='{fonts_escaped}'",
            *_video_codec_args(False),
            "-c:a",
            "copy",
            "-movflags",
            "+faststart",
            str(final_out),
        ]
        proc_burn = subprocess.run(burn_cmd_sw, capture_output=True, text=True, timeout=240)
    if proc_burn.returncode != 0:
        raise RuntimeError(f"字幕烧录渲染失败：{proc_burn.stderr[-380:]}")

    total_dur = probe_media_duration(final_out)
    return final_out, total_dur
