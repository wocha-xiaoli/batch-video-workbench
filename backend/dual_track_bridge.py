"""直接桥接调用工作区现有的双轨脚本编译工具与三列词典导出脚本。"""

from __future__ import annotations

import json
import subprocess
import sys
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Tuple

from .config import (
    COMPILE_DUAL_TRACK_SCRIPT,
    EXPORT_LEXICON_SCRIPT,
    EXPORTS_DATA_DIR,
    JOBS_DATA_DIR,
    LEXICONS_DATA_DIR,
)


def materialize_lexicon_file(lexicon: Dict[str, Any]) -> Path:
    """将数据库中的词典写入磁盘 JSON 文件，供原脚本直接读取。"""
    lex_dir = LEXICONS_DATA_DIR / lexicon["id"]
    lex_dir.mkdir(parents=True, exist_ok=True)
    lex_path = lex_dir / "source_lexicon.json"
    payload = {
        "brand_name": lexicon["brand_name"],
        "version": lexicon["version"],
        "terms": lexicon["terms"],
    }
    lex_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return lex_path


def export_lexicon_bundle(lexicon: Dict[str, Any]) -> Tuple[Path, Dict[str, Any]]:
    """调用现有 export_lexicon.py 校验并导出词典三件套（md/csv/json）打包为 ZIP。"""
    if not EXPORT_LEXICON_SCRIPT.exists():
        raise FileNotFoundError(f"未找到词典导出脚本：{EXPORT_LEXICON_SCRIPT}")

    src_path = materialize_lexicon_file(lexicon)
    out_dir = LEXICONS_DATA_DIR / lexicon["id"] / "bundle"
    out_dir.mkdir(parents=True, exist_ok=True)

    proc = subprocess.run(
        [sys.executable, str(EXPORT_LEXICON_SCRIPT), "--input", str(src_path), "--out-dir", str(out_dir)],
        capture_output=True,
        text=True,
        timeout=30,
    )
    if proc.returncode != 0:
        raise RuntimeError((proc.stderr or proc.stdout or "词典校验导出失败").strip())

    zip_path = EXPORTS_DATA_DIR / f"{lexicon['id']}_bundle.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for fname in ("lexicon.json", "lexicon.csv", "lexicon.md"):
            fpath = out_dir / fname
            if fpath.exists():
                zf.write(fpath, arcname=fname)

    return zip_path, {
        "stdout": proc.stdout.strip(),
        "files": ["lexicon.json", "lexicon.csv", "lexicon.md"],
    }


def compile_job_dual_track(
    job_id: str,
    raw_script: str,
    lexicon: Dict[str, Any],
    max_width: float = 16.0,
) -> Dict[str, Any]:
    """直接调用现有 compile_dual_track.py 执行双轨编译、字幕防拆切分与阻断级门禁质检。"""
    if not COMPILE_DUAL_TRACK_SCRIPT.exists():
        raise FileNotFoundError(f"未找到双轨编译脚本：{COMPILE_DUAL_TRACK_SCRIPT}")

    job_dir = JOBS_DATA_DIR / job_id
    dual_dir = job_dir / "dual_track"
    dual_dir.mkdir(parents=True, exist_ok=True)

    lex_path = materialize_lexicon_file(lexicon)
    script_path = job_dir / "raw_script.txt"
    script_path.write_text(raw_script.strip() + "\n", encoding="utf-8")

    proc = subprocess.run(
        [
            sys.executable,
            str(COMPILE_DUAL_TRACK_SCRIPT),
            "--lexicon",
            str(lex_path),
            "--script",
            str(script_path),
            "--out-dir",
            str(dual_dir),
            "--max-width",
            str(max_width),
        ],
        capture_output=True,
        text=True,
        timeout=60,
    )

    # compile_dual_track.py 约定：0=通过，2=有阻断级错误（仍会产出 dual_track.json），1=运行错误
    json_path = dual_dir / "dual_track.json"
    if proc.returncode not in (0, 2) or not json_path.exists():
        raise RuntimeError((proc.stderr or proc.stdout or "双轨脚本编译异常").strip())

    result = json.loads(json_path.read_text(encoding="utf-8"))
    result["_exit_code"] = proc.returncode
    result["_stdout"] = proc.stdout.strip()
    return result


def recheck_spoken_line_blockers(spoken_text: str) -> List[str]:
    """复用与原脚本一致的口播稿阻断规则，供单句实时编辑时即时反馈。"""
    import re

    rules = [
        (re.compile(r"\d+"), "口播稿残留阿拉伯数字，请转为中文读法"),
        (re.compile(r"[-—–~～]"), "口播稿残留连字符或波浪号"),
        (re.compile(r"[/\\]"), "口播稿残留斜杠符号"),
        (re.compile(r"[+＋﹢]"), "口播稿残留加号符号"),
        (re.compile(r"[±≤≥<>＜＞×℃%％]"), "口播稿残留数学或百分比符号"),
        (re.compile(r"(不用读|不读|不要读|读作|念作)"), "口播稿包含自然语言标注"),
    ]
    issues = []
    for pat, msg in rules:
        found = [m.group(0) for m in pat.finditer(spoken_text)]
        if found:
            issues.append(f"{msg}：{found}")
    return issues
