"""多模态模型统一适配层：
1. 文本大模型：支持主网关（公司网关）+ 备用公网网关（Tokendance）无感自动切换，兼容思考模型 JSON 提取；
2. 图片生成模型：支持主网关 + 备用网关 + 尺寸自适应重试 + 本地 SHA256 缓存 + 干净无字竖屏底图兜底；
3. 语音合成服务：原生兼容 Tokendance/MiniMax (t2a_v2) 与公司/OpenAI 标准 (/audio/speech) 双协议 + 本地缓存 + macOS 语音兜底。
"""

from __future__ import annotations

import base64
import hashlib
import json
import re
import shutil
import subprocess
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import httpx
from PIL import Image, ImageDraw, ImageFilter

from .config import IMG_CACHE_DIR, TTS_CACHE_DIR

PALETTES = [
    ((18, 33, 61), (34, 64, 112), (59, 130, 246), (147, 197, 253)),    # 深海电力科技蓝
    ((23, 37, 42), (43, 88, 118), (16, 185, 129), (110, 231, 183)),    # 工业巡检青绿
    ((30, 27, 46), (55, 48, 88), (139, 92, 246), (196, 181, 253)),     # 高压实验室紫蓝
    ((31, 41, 55), (55, 65, 81), (245, 158, 11), (252, 211, 77)),      # 工程装备暖金灰
]


# ==================== 1. 文本大模型统一调用 ====================

def _extract_json_payload(raw_text: str) -> Any:
    """从大模型返回文本中稳健提取 JSON 对象或数组（自动剥离代码块包裹）。"""
    text = (raw_text or "").strip()
    if not text:
        raise ValueError("大模型返回内容为空")

    # 剥离 ```json ... ```
    fence = re.search(r"```(?:json)?\s*([\s\S]*?)```", text, re.I)
    if fence:
        candidate = fence.group(1).strip()
        try:
            return json.loads(candidate)
        except Exception:
            text = candidate

    try:
        return json.loads(text)
    except Exception:
        pass

    # 寻找最外层 { ... } 或 [ ... ]
    first_obj = text.find("{")
    first_arr = text.find("[")
    starts = [x for x in (first_obj, first_arr) if x >= 0]
    if not starts:
        raise ValueError("未找到合法 JSON 起始符号")

    start = min(starts)
    end_char = "}" if text[start] == "{" else "]"
    end = text.rfind(end_char)
    if end > start:
        return json.loads(text[start : end + 1])
    raise ValueError("JSON 结构解析失败")


def _llm_endpoints(llm_cfg: Dict[str, Any]) -> List[Tuple[str, str, str, str]]:
    """返回按优先级排列的可用 (label, base_url, api_key, model) 列表。"""
    candidates: List[Tuple[str, str, str, str]] = []
    p_url = (llm_cfg.get("base_url") or "").strip().rstrip("/")
    p_key = (llm_cfg.get("api_key") or "").strip()
    p_mod = (llm_cfg.get("model") or "").strip()
    if p_url and p_key and p_mod:
        candidates.append(("primary", p_url, p_key, p_mod))

    f_url = (llm_cfg.get("fallback_base_url") or "").strip().rstrip("/")
    f_key = (llm_cfg.get("fallback_api_key") or "").strip()
    f_mod = (llm_cfg.get("fallback_model") or "").strip()
    if f_url and f_key and f_mod and (f_url != p_url or f_mod != p_mod):
        candidates.append(("fallback", f_url, f_key, f_mod))
    return candidates


def call_llm_text(
    system_prompt: str,
    user_prompt: str,
    llm_cfg: Dict[str, Any],
    temperature: float = 0.3,
    read_timeout: float = 75.0,
) -> Tuple[str, str]:
    """调用文本大模型返回纯文本内容与实际命中的通道标识。"""
    endpoints = _llm_endpoints(llm_cfg)
    if not endpoints:
        raise RuntimeError("未配置可用的文本大模型接口密钥")

    last_err: Optional[Exception] = None
    for tag, base_url, api_key, model in endpoints:
        # 对内网网关使用较短的建连超时，断网/不在内网时 2.5 秒内无感切备用公网网关
        connect_timeout = 2.8 if ".int" in base_url else 8.0
        timeout = httpx.Timeout(read_timeout, connect=connect_timeout)
        try:
            with httpx.Client(timeout=timeout, trust_env=False) as client:
                resp = client.post(
                    f"{base_url}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                        "temperature": temperature,
                        "max_tokens": 8192,
                    },
                )
                resp.raise_for_status()
                msg = (resp.json().get("choices") or [{}])[0].get("message") or {}
                content = (msg.get("content") or "").strip()
                if content:
                    return content, f"{tag}:{model}"
                last_err = RuntimeError(f"模型 {model} 返回空文本")
        except Exception as exc:
            last_err = exc
            continue

    raise RuntimeError(f"文本大模型调用失败：{last_err}")


def call_llm_json(
    system_prompt: str,
    user_prompt: str,
    llm_cfg: Dict[str, Any],
    temperature: float = 0.25,
    read_timeout: float = 85.0,
) -> Tuple[Any, str]:
    """调用文本大模型并解析结构化 JSON。"""
    text, mode = call_llm_text(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        llm_cfg=llm_cfg,
        temperature=temperature,
        read_timeout=read_timeout,
    )
    return _extract_json_payload(text), mode


def rewrite_visual_prompt_with_instruction(
    current_prompt: str,
    instruction: str,
    llm_cfg: Dict[str, Any],
) -> str:
    """局部一句话改图：将用户的自然语言微调要求融合到画面提示词中。"""
    instruction = instruction.strip()
    if not instruction:
        return current_prompt
    try:
        sys_p = (
            "你是专业工业与商业视频分镜美术指导。请将用户的局部修改要求自然融合进原竖屏9:16画面提示词中。"
            "要求：保持写实高清摄影质感，严禁在画面中生成任何中英文文字或水印。只输出更新后的单段中文画面提示词，不输出任何解释。"
        )
        usr_p = f"原画面提示词：{current_prompt}\n用户修改要求：{instruction}"
        out, _ = call_llm_text(sys_p, usr_p, llm_cfg, temperature=0.3, read_timeout=35.0)
        if out:
            return out.strip()
    except Exception:
        pass
    return f"{current_prompt}，重点调整：{instruction}，画面干净无任何文字水印"


# ==================== 2. 图片生成模型：9:16 竖屏分镜底图 ====================

def _render_clean_vertical_backdrop(
    out_path: Path,
    shot_index: int,
    seed_text: str,
) -> Path:
    """本地高质感无文字竖屏光影底图（完全不画杂乱占位字，给上层小标题、信息卡与字幕留出纯净画布）。"""
    width, height = 1080, 1920
    c_top, c_bot, acc1, acc2 = PALETTES[(shot_index - 1) % len(PALETTES)]
    h_val = int(hashlib.md5(f"{shot_index}:{seed_text}".encode("utf-8")).hexdigest(), 16)

    base = Image.new("RGB", (width, height), c_top)
    draw = ImageDraw.Draw(base)
    for y in range(height):
        t = y / (height - 1)
        r = int(c_top[0] * (1 - t) + c_bot[0] * t)
        g = int(c_top[1] * (1 - t) + c_bot[1] * t)
        b = int(c_top[2] * (1 - t) + c_bot[2] * t)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # 柔和弥散光斑层
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    cx1 = 220 + (h_val % 620)
    cy1 = 460 + ((h_val >> 8) % 520)
    r1 = 340 + ((h_val >> 16) % 120)
    gdraw.ellipse((cx1 - r1, cy1 - r1, cx1 + r1, cy1 + r1), fill=(*acc1, 88))

    cx2 = width - 200 - ((h_val >> 4) % 500)
    cy2 = 980 + ((h_val >> 12) % 420)
    r2 = 280 + ((h_val >> 20) % 110)
    gdraw.ellipse((cx2 - r2, cy2 - r2, cx2 + r2, cy2 + r2), fill=(*acc2, 58))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=95))

    merged = Image.alpha_composite(base.convert("RGBA"), glow).convert("RGB")
    # 细微工业网格装饰线
    mdraw = ImageDraw.Draw(merged, "RGBA")
    for gx in range(90, width, 180):
        mdraw.line([(gx, 0), (gx, height)], fill=(255, 255, 255, 11), width=1)
    for gy in range(160, height, 180):
        mdraw.line([(0, gy), (width, gy)], fill=(255, 255, 255, 11), width=1)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    merged.save(out_path, format="PNG")
    return out_path


def _image_endpoints(image_cfg: Dict[str, Any]) -> List[Tuple[str, str, str, str]]:
    candidates: List[Tuple[str, str, str, str]] = []
    p_url = (image_cfg.get("base_url") or "").strip().rstrip("/")
    p_key = (image_cfg.get("api_key") or "").strip()
    p_mod = (image_cfg.get("model") or "").strip()
    if p_url and p_key and p_mod:
        candidates.append(("primary", p_url, p_key, p_mod))

    f_url = (image_cfg.get("fallback_base_url") or "").strip().rstrip("/")
    f_key = (image_cfg.get("fallback_api_key") or "").strip()
    f_mod = (image_cfg.get("fallback_model") or "").strip()
    if f_url and f_key and f_mod and (f_url != p_url or f_mod != p_mod):
        candidates.append(("fallback", f_url, f_key, f_mod))
    return candidates


def generate_shot_image(
    out_path: Path,
    shot_index: int,
    title: str,
    display_text: str,
    visual_prompt: str,
    protected_terms: List[str],
    image_cfg: Dict[str, Any],
    seed_salt: str = "",
) -> Tuple[Path, str]:
    """生成 9:16 竖屏分镜底图：优先主网关 -> 备用网关 -> 本地光影底图兜底。"""
    clean_prompt = visual_prompt.strip()
    if "无文字" not in clean_prompt and "不包含文字" not in clean_prompt:
        clean_prompt = f"{clean_prompt}，竖屏9:16商业纪实摄影构图，画面干净纯粹，严禁出现任何文字、字母或水印"

    pref_size = (image_cfg.get("size") or "864x1536").strip()
    endpoints = _image_endpoints(image_cfg)

    for tag, base_url, api_key, model in endpoints:
        cache_key = hashlib.sha256(
            f"{base_url}||{model}||{pref_size}||{clean_prompt}||{seed_salt}".encode("utf-8")
        ).hexdigest()
        cached_img = IMG_CACHE_DIR / f"{cache_key}.png"
        if cached_img.exists() and not seed_salt:
            out_path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(cached_img, out_path)
            return out_path, f"cache:{model}"

        connect_timeout = 2.8 if ".int" in base_url else 8.0
        timeout = httpx.Timeout(120.0, connect=connect_timeout)
        # 兼容部分 Seedream 接口要求最小像素 >= 3686400（即 1440x2560）
        size_candidates = [pref_size]
        if pref_size != "1440x2560":
            size_candidates.append("1440x2560")
        if "1024x1792" not in size_candidates:
            size_candidates.append("1024x1792")

        try:
            with httpx.Client(timeout=timeout, trust_env=False) as client:
                for try_size in size_candidates:
                    resp = client.post(
                        f"{base_url}/images/generations",
                        headers={
                            "Authorization": f"Bearer {api_key}",
                            "Content-Type": "application/json",
                        },
                        json={
                            "model": model,
                            "prompt": clean_prompt,
                            "n": 1,
                            "size": try_size,
                        },
                    )
                    if resp.status_code == 400 and try_size != size_candidates[-1]:
                        err_txt = resp.text.lower()
                        if "size" in err_txt or "pixel" in err_txt or "resolution" in err_txt:
                            continue
                    resp.raise_for_status()
                    data = resp.json().get("data") or []
                    if not data:
                        break
                    item = data[0]
                    img_bytes: Optional[bytes] = None
                    if item.get("b64_json"):
                        img_bytes = base64.b64decode(item["b64_json"])
                    elif item.get("url"):
                        dl = client.get(item["url"])
                        dl.raise_for_status()
                        img_bytes = dl.content
                    if img_bytes:
                        IMG_CACHE_DIR.mkdir(parents=True, exist_ok=True)
                        cached_img.write_bytes(img_bytes)
                        out_path.parent.mkdir(parents=True, exist_ok=True)
                        out_path.write_bytes(img_bytes)
                        return out_path, f"{tag}:{model}"
                    break
        except Exception:
            continue

    _render_clean_vertical_backdrop(
        out_path=out_path,
        shot_index=shot_index,
        seed_text=f"{title}:{clean_prompt}:{seed_salt or time.time()}",
    )
    return out_path, "local_backdrop"


# ==================== 3. 语音合成服务：Tokendance + 公司标准接口双兼容 ====================

def probe_media_duration(file_path: Path) -> float:
    """使用 ffprobe 精确读取音视频毫秒级时长。"""
    try:
        proc = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(file_path),
            ],
            capture_output=True,
            text=True,
            timeout=15,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            return max(0.8, round(float(proc.stdout.strip()), 2))
    except Exception:
        pass
    return 3.5


def synthesize_shot_audio(
    out_wav_path: Path,
    spoken_text: str,
    tts_cfg: Dict[str, Any],
    force_refresh: bool = False,
) -> Tuple[Path, float, str]:
    """合成单段口播音频：
    - 自动识别并兼容 Tokendance/MiniMax (t2a_v2) 与公司标准语音接口 (/audio/speech)；
    - 支持本地 SHA256 缓存加速，点「重配此段语音」时传 force_refresh=True 强制重生成；
    - 未配密钥或断网时自动回落 macOS 原生中文语音。
    """
    clean_text = spoken_text.strip()
    out_wav_path.parent.mkdir(parents=True, exist_ok=True)
    if not clean_text:
        clean_text = "好。"

    provider = (tts_cfg.get("provider") or "auto").strip()
    api_key = (tts_cfg.get("api_key") or "").strip()
    endpoint = (tts_cfg.get("endpoint") or "").strip()
    base_url = (tts_cfg.get("base_url") or "").strip().rstrip("/")
    model = (tts_cfg.get("model") or "minimax-speech-2.8-hd").strip()
    voice = (tts_cfg.get("voice") or "male-qn-qingse").strip()
    speed = max(0.6, min(2.0, float(tts_cfg.get("speed") or 1.15)))

    target_url = endpoint or (f"{base_url}/audio/speech" if base_url else "")
    is_minimax = (
        provider == "tokendance_minimax"
        or (provider == "auto" and ("t2a_v2" in target_url or "minimax" in target_url.lower() or "minimax" in model.lower()))
    )

    if provider != "local_macos" and api_key and target_url:
        cache_key = hashlib.sha256(
            f"{target_url}||{model}||{voice}||{speed:.2f}||{clean_text}".encode("utf-8")
        ).hexdigest()
        cached_wav = TTS_CACHE_DIR / f"{cache_key}.wav"
        if cached_wav.exists() and not force_refresh:
            shutil.copy2(cached_wav, out_wav_path)
            dur = probe_media_duration(out_wav_path)
            return out_wav_path, dur, f"cache:{model}"

        try:
            tmp_mp3 = out_wav_path.with_suffix(f".tmp_{int(time.time()*1000)}.mp3")
            connect_timeout = 3.0 if ".int" in target_url else 8.0
            with httpx.Client(timeout=httpx.Timeout(65.0, connect=connect_timeout), trust_env=False) as client:
                if is_minimax:
                    use_voice = voice if voice and voice not in ("Tingting", "Meijia") else "male-qn-qingse"
                    payload = {
                        "model": model or "minimax-speech-2.8-hd",
                        "text": clean_text,
                        "voice_setting": {
                            "voice_id": use_voice,
                            "speed": speed,
                            "vol": 1.0,
                            "pitch": 0,
                        },
                        "audio_setting": {
                            "sample_rate": 32000,
                            "bitrate": 128000,
                            "format": "mp3",
                            "channel": 1,
                        },
                    }
                    resp = client.post(
                        target_url,
                        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                        json=payload,
                    )
                    resp.raise_for_status()
                    data = resp.json()
                    base_resp = data.get("base_resp") or {}
                    if base_resp.get("status_code", 0) != 0:
                        raise RuntimeError(f"语音服务返回异常：{base_resp.get('status_msg', '')}")
                    audio_hex = (data.get("data") or {}).get("audio") or ""
                    if not audio_hex:
                        raise RuntimeError("语音服务未返回音频数据")
                    tmp_mp3.write_bytes(bytes.fromhex(audio_hex))
                else:
                    resp = client.post(
                        target_url,
                        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                        json={
                            "model": model or "tts-1",
                            "input": clean_text,
                            "voice": voice or "alloy",
                            "speed": speed,
                            "response_format": "mp3",
                        },
                    )
                    resp.raise_for_status()
                    tmp_mp3.write_bytes(resp.content)

            subprocess.run(
                ["ffmpeg", "-y", "-i", str(tmp_mp3), "-ar", "44100", "-ac", "1", str(out_wav_path)],
                capture_output=True,
                timeout=30,
                check=True,
            )
            tmp_mp3.unlink(missing_ok=True)
            TTS_CACHE_DIR.mkdir(parents=True, exist_ok=True)
            shutil.copy2(out_wav_path, cached_wav)
            dur = probe_media_duration(out_wav_path)
            return out_wav_path, dur, f"live_tts:{model}"
        except Exception:
            if "tmp_mp3" in locals():
                tmp_mp3.unlink(missing_ok=True)

    # 本地兜底：macOS 原生中文语音合成
    tmp_aiff = out_wav_path.with_suffix(".aiff")
    rate = max(145, min(255, int(190 * speed)))
    mac_voice = voice if voice in ("Tingting", "Meijia", "Sinji") else "Tingting"
    try:
        subprocess.run(
            ["say", "-v", mac_voice, "-r", str(rate), "-o", str(tmp_aiff), clean_text],
            capture_output=True,
            timeout=35,
            check=True,
        )
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(tmp_aiff), "-ar", "44100", "-ac", "1", str(out_wav_path)],
            capture_output=True,
            timeout=30,
            check=True,
        )
        tmp_aiff.unlink(missing_ok=True)
        dur = probe_media_duration(out_wav_path)
        return out_wav_path, dur, f"local_macos_say:{mac_voice}"
    except Exception:
        tmp_aiff.unlink(missing_ok=True)
        est_dur = max(2.2, round(len(clean_text) / 4.5, 2))
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=44100:cl=mono",
                "-t",
                str(est_dur),
                str(out_wav_path),
            ],
            capture_output=True,
            timeout=15,
            check=True,
        )
        return out_wav_path, est_dur, "local_silence_fallback"


# ==================== 4. 接口连通性测试 ====================

def test_provider_connection(module: str, cfg: Dict[str, Any]) -> Dict[str, Any]:
    if module == "llm":
        try:
            _, mode = call_llm_text("只回复 ok", "测试连通", cfg, temperature=0.0, read_timeout=18.0)
            is_fb = mode.startswith("fallback:")
            label = f"备用公网通道可达（{mode.split(':', 1)[1]}）" if is_fb else f"主网关连通正常（{mode.split(':', 1)[1]}）"
            return {"ok": True, "mode": mode, "message": label}
        except Exception as exc:
            return {"ok": False, "mode": "error", "message": f"文本模型未连通（将使用本地规则兜底）：{exc}"}

    if module == "image":
        endpoints = _image_endpoints(cfg)
        if not endpoints:
            return {"ok": True, "mode": "local_backdrop", "message": "未填写密钥，当前使用本地高质感竖屏底图"}
        for tag, base_url, api_key, model in endpoints:
            try:
                ct = 2.8 if ".int" in base_url else 8.0
                with httpx.Client(timeout=httpx.Timeout(12.0, connect=ct), trust_env=False) as client:
                    resp = client.get(f"{base_url}/models", headers={"Authorization": f"Bearer {api_key}"})
                    if resp.status_code < 500:
                        prefix = "主生图网关" if tag == "primary" else "备用生图网关（主网关未连内网自动回落）"
                        return {"ok": True, "mode": f"{tag}:{model}", "message": f"{prefix}已就绪：{model}"}
            except Exception:
                continue
        return {"ok": False, "mode": "local_backdrop", "message": "云端生图网络不可达，运行时将回落本地竖屏底图"}

    if module == "tts":
        api_key = (cfg.get("api_key") or "").strip()
        endpoint = (cfg.get("endpoint") or "").strip()
        base_url = (cfg.get("base_url") or "").strip().rstrip("/")
        target = endpoint or (f"{base_url}/audio/speech" if base_url else "")
        if not api_key or not target or cfg.get("provider") == "local_macos":
            return {"ok": True, "mode": "local_macos", "message": "当前启用苹果本机离线中文语音"}
        try:
            tmp_wav = TTS_CACHE_DIR / "_conn_test.wav"
            _, dur, mode = synthesize_shot_audio(tmp_wav, "语音连通正常", cfg, force_refresh=False)
            if mode.startswith(("live_tts:", "cache:")):
                return {"ok": True, "mode": mode, "message": f"云端语音合成正常（模型 {cfg.get('model')}，实测 {dur} 秒）"}
            return {"ok": False, "mode": mode, "message": "云端语音调用失败，已回落本机语音"}
        except Exception as exc:
            return {"ok": False, "mode": "error", "message": f"语音测试异常：{exc}"}

    return {"ok": True, "mode": "ok", "message": "配置已就绪"}
