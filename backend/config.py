"""全局路径与默认运行配置。"""

from __future__ import annotations

import os
from pathlib import Path

PACKAGE_ROOT = Path(__file__).resolve().parent.parent
# 作为 DSH 插件运行时，根目录、工作区与数据目录可由宿主通过环境变量覆盖，
# 以便把用户数据放在插件包之外（升级重装不会丢数据）。
PROJECT_ROOT = Path(os.environ.get("BVWB_PROJECT_ROOT") or PACKAGE_ROOT).resolve()
WORKSPACE_ROOT = Path(os.environ.get("BVWB_WORKSPACE_ROOT") or PROJECT_ROOT.parent).resolve()

# 双轨脚本编译与词典导出工具（优先使用项目内置 scripts/，兼容上级工作区技能目录）
BUNDLED_SCRIPTS_DIR = PROJECT_ROOT / "scripts"
SKILL_SCRIPTS_DIR = (
    WORKSPACE_ROOT
    / ".agents"
    / "skills"
    / "digital-human-script-normalizer"
    / "scripts"
)
COMPILE_DUAL_TRACK_SCRIPT = (
    BUNDLED_SCRIPTS_DIR / "compile_dual_track.py"
    if (BUNDLED_SCRIPTS_DIR / "compile_dual_track.py").exists()
    else SKILL_SCRIPTS_DIR / "compile_dual_track.py"
)
EXPORT_LEXICON_SCRIPT = (
    BUNDLED_SCRIPTS_DIR / "export_lexicon.py"
    if (BUNDLED_SCRIPTS_DIR / "export_lexicon.py").exists()
    else SKILL_SCRIPTS_DIR / "export_lexicon.py"
)
SAMPLE_LEXICON_PATH = (
    BUNDLED_SCRIPTS_DIR / "sample_lexicon.json"
    if (BUNDLED_SCRIPTS_DIR / "sample_lexicon.json").exists()
    else (
        WORKSPACE_ROOT
        / ".agents"
        / "skills"
        / "digital-human-script-normalizer"
        / "examples"
        / "sample_lexicon.json"
    )
)
WORKSPACE_BRAND_LEXICONS_DIR = WORKSPACE_ROOT / "brand-lexicons"

# 相邻工作台的本地配置库（用于自动同步本机已配好的 Tokendance 语音及备用模型通道）
STUDIO_DATA_DIR = WORKSPACE_ROOT / "video-agent-studio" / "data"

# 运行时数据目录
DATA_DIR = Path(os.environ.get("BVWB_DATA_DIR") or (PROJECT_ROOT / "data")).resolve()
DB_PATH = DATA_DIR / "workbench.db"
JOBS_DATA_DIR = DATA_DIR / "jobs"
LEXICONS_DATA_DIR = DATA_DIR / "lexicons"
EXPORTS_DATA_DIR = DATA_DIR / "exports"
TTS_CACHE_DIR = DATA_DIR / "tts_cache"
IMG_CACHE_DIR = DATA_DIR / "img_cache"
FRONTEND_DIST_DIR = PROJECT_ROOT / "frontend" / "dist"

# 本机中文字体候选（冬青黑体与华文黑体在 macOS 上稳定清晰）
FONT_CANDIDATES = [
    "/System/Library/Fonts/Hiragino Sans GB.ttc",
    "/System/Library/Fonts/STHeiti Medium.ttc",
    "/System/Library/Fonts/STHeiti Light.ttc",
    "/Library/Fonts/Arial Unicode.ttf",
]

BOLD_FONT_CANDIDATES = [
    "/System/Library/Fonts/STHeiti Medium.ttc",
    "/System/Library/Fonts/Hiragino Sans GB.ttc",
    "/Library/Fonts/Arial Unicode.ttf",
]

DEFAULT_PORT = int(os.environ.get("PORT", "8785"))


def ensure_dirs() -> None:
    for d in (DATA_DIR, JOBS_DATA_DIR, LEXICONS_DATA_DIR, EXPORTS_DATA_DIR, TTS_CACHE_DIR, IMG_CACHE_DIR):
        d.mkdir(parents=True, exist_ok=True)


def detect_chinese_font(bold: bool = False) -> str:
    cands = BOLD_FONT_CANDIDATES if bold else FONT_CANDIDATES
    for p in cands:
        if Path(p).exists():
            return p
    return ""
