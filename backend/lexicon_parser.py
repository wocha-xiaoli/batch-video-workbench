"""品牌知识库解析与结构化三列词典构建引擎：
严格遵循 digital-human-script-normalizer 技能规范：
1. 支持多格式文档抽取（MD / TXT / DOCX / PDF / XLSX / CSV / DOC / RTF）与标准词典文件（JSON / CSV）直导；
2. 全量扫描品牌知识库，提取 8 类高风险词条并生成「标准展示词（字幕用）」「标准口播词（语音用）」「字幕保护策略（lock_frame / no_split / normal）」；
3. 内置与 export_lexicon.py 一致的 6 大口播禁令门禁自检，自动做纯汉字安全读法清洗与最长词优先排序。
"""

from __future__ import annotations

import base64
import csv
import io
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from .providers import call_llm_json
from .script_pipeline import normalize_industrial_spoken

VALID_POLICIES = {
    "lock_frame": "整条锁帧同行",
    "no_split": "词内不可拆分",
    "normal": "普通词条",
}

POLICY_LABEL_TO_CODE = {
    "整条锁帧同行": "lock_frame",
    "整词锁帧": "lock_frame",
    "锁帧": "lock_frame",
    "lock_frame": "lock_frame",
    "词内不可拆分": "no_split",
    "词内不拆": "no_split",
    "不拆": "no_split",
    "no_split": "no_split",
    "普通词条": "normal",
    "普通": "normal",
    "normal": "normal",
}

# 与 digital-human-script-normalizer/scripts/export_lexicon.py 完全一致的 6 大口播禁令
FORBIDDEN_SPOKEN_PATTERNS: List[Tuple[re.Pattern, str]] = [
    (re.compile(r"[-—–~～]"), "口播词含连字符/波浪号，应物理删除或改写为中文（如“到”）"),
    (re.compile(r"[/\\]"), "口播词含斜杠，复合单位/标准号应展开为中文"),
    (re.compile(r"[+＋﹢]"), "口播词含加号，应改写为“加”“以上”或“零上”"),
    (re.compile(r"[±≤≥<>＜＞×℃%％]"), "口播词含数学/温湿度/百分比符号，应展开为完整中文读法"),
    (re.compile(r"\d"), "口播词残留阿拉伯数字，应显式转为中文读法"),
    (re.compile(r"(不用读|不读|不要读|读作|念作)"), "口播词包含自然语言注释，语音引擎无法稳定识别"),
]


# ==================== 1. 多格式文档文本抽取 ====================

def _decode_text_bytes(data: bytes) -> str:
    for enc in ("utf-8-sig", "utf-8", "gb18030", "gbk", "utf-16"):
        try:
            return data.decode(enc)
        except Exception:
            continue
    return data.decode("utf-8", errors="ignore")


def extract_text_from_upload(filename: str, data: bytes) -> str:
    """从上传的常见办公文档中抽取纯文本（含 Word 表格与 Excel 单元格）。"""
    ext = Path(filename or "").suffix.lower()

    if ext in (".txt", ".md", ".markdown", ".csv", ".tsv", ".json", ".yaml", ".yml", ""):
        return _decode_text_bytes(data).strip()

    if ext == ".docx":
        try:
            import docx  # type: ignore

            doc = docx.Document(io.BytesIO(data))
            parts: List[str] = []
            for p in doc.paragraphs:
                txt = (p.text or "").strip()
                if txt:
                    parts.append(txt)
            for tb in doc.tables:
                for row in tb.rows:
                    cells = [re.sub(r"\s+", " ", (c.text or "").strip()) for c in row.cells]
                    line = " | ".join(c for c in cells if c)
                    if line:
                        parts.append(line)
            return "\n".join(parts).strip()
        except Exception as exc:
            raise RuntimeError(f"解析 Word 文档「{filename}」失败：{exc}")

    if ext == ".pdf":
        # 优先 PyMuPDF (fitz)，速度更快且中文版面抽取更稳；失败回落 pypdf
        try:
            import fitz  # type: ignore

            with fitz.open(stream=data, filetype="pdf") as pdf:
                pages = [(page.get_text("text") or "").strip() for page in pdf]
            merged = "\n\n".join(p for p in pages if p)
            if merged.strip():
                return merged.strip()
        except Exception:
            pass
        try:
            import pypdf  # type: ignore

            reader = pypdf.PdfReader(io.BytesIO(data))
            pages = [(page.extract_text() or "").strip() for page in reader.pages]
            return "\n\n".join(p for p in pages if p).strip()
        except Exception as exc:
            raise RuntimeError(f"解析 PDF 文档「{filename}」失败：{exc}")

    if ext in (".xlsx", ".xlsm"):
        try:
            import openpyxl  # type: ignore

            wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True, read_only=True)
            lines: List[str] = []
            for sheet_name in wb.sheetnames:
                ws = wb[sheet_name]
                lines.append(f"【工作表：{sheet_name}】")
                for row in ws.iter_rows(values_only=True):
                    vals = [str(v).strip() for v in row if v is not None and str(v).strip()]
                    if vals:
                        lines.append(" | ".join(vals))
            wb.close()
            return "\n".join(lines).strip()
        except Exception as exc:
            raise RuntimeError(f"解析 Excel 表格「{filename}」失败：{exc}")

    if ext in (".doc", ".rtf") and shutil.which("textutil"):
        with tempfile.TemporaryDirectory() as td:
            tmp_f = Path(td) / f"input{ext}"
            tmp_f.write_bytes(data)
            proc = subprocess.run(
                ["textutil", "-convert", "txt", "-stdout", str(tmp_f)],
                capture_output=True,
                text=True,
                timeout=30,
            )
            if proc.returncode == 0 and proc.stdout.strip():
                return proc.stdout.strip()

    # 兜底按纯文本尝试解码
    return _decode_text_bytes(data).strip()


# ==================== 2. 词条规范化与门禁校验 ====================

def _sanitize_spoken_term(spoken: str, display: str) -> str:
    """对口播词做确定性兜底清洗，消除残余数字与无声符号。"""
    s = (spoken or "").strip()
    if not s:
        s = normalize_industrial_spoken(display)
    # 删除任何自然语言标注括号
    s = re.sub(r"[（(][^）)]*(?:不用读|不读|不要读|读作|念作)[^）)]*[）)]", "", s)
    # 若仍有裸数字或特殊符号，调用确定性规则转写
    if any(p.search(s) for p, _ in FORBIDDEN_SPOKEN_PATTERNS):
        s = normalize_industrial_spoken(s)
        # 彻底移除可能残留的连字符与非法符号
        s = re.sub(r"[-—–]+", "，", s)
        s = re.sub(r"[~～]+", "到", s)
        s = re.sub(r"[/\\]+", "，", s)
        s = re.sub(r"[+＋﹢]+", "加", s)
        s = re.sub(r"[，、]{2,}", "，", s).strip("，、 ")
    return s.strip() or display


def normalize_and_validate_terms(raw_terms: List[Dict[str, Any]]) -> Tuple[List[Dict[str, Any]], List[str]]:
    """标准化词条结构、按展示词去重（最长优先排序）并执行 6 大口播禁令自检。"""
    by_disp: Dict[str, Dict[str, Any]] = {}

    for item in raw_terms or []:
        if not isinstance(item, dict):
            continue
        disp = str(item.get("display_term") or item.get("标准展示词") or "").strip()
        if not disp:
            continue
        raw_spoken = str(item.get("spoken_term") or item.get("标准口播词") or "").strip()
        spoken = _sanitize_spoken_term(raw_spoken, disp)

        raw_pol = str(
            item.get("subtitle_policy")
            or item.get("字幕保护代码")
            or item.get("字幕保护属性")
            or "no_split"
        ).strip()
        policy = POLICY_LABEL_TO_CODE.get(raw_pol, "no_split")
        if policy not in VALID_POLICIES:
            policy = "no_split"

        category = str(item.get("category") or item.get("词条类型") or "专业词条").strip() or "专业词条"

        raw_nc = item.get("needs_confirm")
        if raw_nc is None and "是否需人工确认" in item:
            raw_nc = str(item.get("是否需人工确认") or "").strip() in ("需确认", "待确认", "true", "True", "1", "是")
        needs_confirm = bool(raw_nc)

        notes = str(item.get("notes") or item.get("备注说明") or "").strip()

        aliases_raw = item.get("aliases") if "aliases" in item else item.get("常见错写别名", [])
        if isinstance(aliases_raw, str):
            aliases = [a.strip() for a in re.split(r"[|｜,，;；]+", aliases_raw) if a.strip()]
        elif isinstance(aliases_raw, list):
            aliases = [str(a).strip() for a in aliases_raw if str(a).strip()]
        else:
            aliases = []
        dedup_aliases = [a for a in dict.fromkeys(aliases) if a != disp]

        norm_item = {
            "display_term": disp,
            "spoken_term": spoken,
            "subtitle_policy": policy,
            "subtitle_policy_label": VALID_POLICIES[policy],
            "category": category,
            "aliases": dedup_aliases,
            "needs_confirm": needs_confirm,
            "notes": notes,
        }

        # 去重合并：保留更丰富的 notes/aliases，优先更严格的保护级别
        if disp in by_disp:
            old = by_disp[disp]
            pol_rank = {"lock_frame": 3, "no_split": 2, "normal": 1}
            if pol_rank.get(policy, 1) > pol_rank.get(old["subtitle_policy"], 1):
                old["subtitle_policy"] = policy
                old["subtitle_policy_label"] = VALID_POLICIES[policy]
            if not old["notes"] and notes:
                old["notes"] = notes
            old["aliases"] = list(dict.fromkeys((old.get("aliases") or []) + dedup_aliases))
            old["needs_confirm"] = bool(old["needs_confirm"] or needs_confirm)
        else:
            by_disp[disp] = norm_item

    terms = sorted(by_disp.values(), key=lambda x: (-len(x["display_term"]), x["display_term"]))

    warnings: List[str] = []
    for t in terms:
        for pat, msg in FORBIDDEN_SPOKEN_PATTERNS:
            if pat.search(t["spoken_term"]):
                warnings.append(f"词条「{t['display_term']}」→ 口播词「{t['spoken_term']}」：{msg}")
                break

    return terms, warnings


# ==================== 3. 直导已有标准词典（JSON / CSV） ====================

def parse_structured_lexicon_file(filename: str, data: bytes) -> Dict[str, Any]:
    """解析已整理好的三列词典 JSON 或 CSV（兼容 export_lexicon.py 三件套格式）。"""
    ext = Path(filename or "").suffix.lower()
    text = _decode_text_bytes(data).strip()
    if not text:
        raise RuntimeError("上传的词典文件内容为空")

    inferred_brand = Path(filename or "未命名品牌").stem
    inferred_version = "1.0.0"
    raw_terms: List[Dict[str, Any]] = []

    if ext == ".json" or text.startswith("{") or text.startswith("["):
        parsed = json.loads(text)
        if isinstance(parsed, dict):
            inferred_brand = str(parsed.get("brand_name") or inferred_brand).strip()
            inferred_version = str(parsed.get("version") or "1.0.0").strip()
            raw_terms = parsed.get("terms") or []
        elif isinstance(parsed, list):
            raw_terms = parsed
    else:
        reader = csv.DictReader(io.StringIO(text))
        for row in reader:
            if any(str(v or "").strip() for v in row.values()):
                raw_terms.append(dict(row))

    terms, warnings = normalize_and_validate_terms(raw_terms)
    if not terms:
        raise RuntimeError("未在文件中识别到有效词条，请确认包含「标准展示词 / display_term」列")

    return {
        "brand_name": inferred_brand,
        "version": inferred_version,
        "terms": terms,
        "warnings": warnings,
        "mode_used": f"structured_file:{ext or '.csv'}",
        "chunks_count": 1,
        "extracted_chars": len(text),
    }


# ==================== 4. AI 智能解析品牌知识库（按 digital-human-script-normalizer 规范） ====================

def _split_knowledge_chunks(raw_text: str, max_chars: int = 4200) -> List[str]:
    """按段落将长知识库切分为适合大模型完整扫描的文本块，避免截断遗漏词条。"""
    paras = [p.strip() for p in re.split(r"\n{2,}", raw_text) if p.strip()]
    if not paras:
        return []
    chunks: List[str] = []
    buf: List[str] = []
    cur_len = 0
    for p in paras:
        if len(p) > max_chars:
            # 单个超长段按行切
            lines = [ln.strip() for ln in p.splitlines() if ln.strip()]
            for ln in lines:
                if cur_len + len(ln) + 1 > max_chars and buf:
                    chunks.append("\n".join(buf))
                    buf, cur_len = [], 0
                buf.append(ln)
                cur_len += len(ln) + 1
            continue
        if cur_len + len(p) + 2 > max_chars and buf:
            chunks.append("\n\n".join(buf))
            buf, cur_len = [], 0
        buf.append(p)
        cur_len += len(p) + 2
    if buf:
        chunks.append("\n\n".join(buf))
    return chunks[:12]  # 防极端大文档无限耗时，最多 12 块（约 5 万字）


def _fallback_rule_extract_terms(raw_text: str) -> List[Dict[str, Any]]:
    """当大模型不可用时的确定性规则兜底提取器：抓取型号、国标、数字+字母组合、单位符号词条。"""
    candidates: List[Tuple[str, str, str]] = []

    # 1. 国标/行标号（如 GB/T 39600-2021、DL/T 849-2019、ISO 9001）
    for m in re.finditer(r"\b(?:GB/T|GB|DL/T|ISO|IEC|EN|ASTM|JG/T|LY/T)\s*[0-9A-Za-z.\-/]+", raw_text):
        candidates.append((m.group(0).strip(), "lock_frame", "行业标准"))

    # 2. 含字母与数字/连字符/斜杠的型号或等级词（如 ENF级、E0级、F4星、UT195E、AC4、3D、L-肉碱）
    for m in re.finditer(
        r"(?:[A-Za-z]{1,6}[-/]?[0-9]+(?:[.\-/][0-9A-Za-z]+)*|[0-9]+[A-Za-z]{1,4})(?:级|星|型|代|系|系列)?",
        raw_text,
    ):
        tok = m.group(0).strip()
        if len(tok) >= 2 and not tok.isdigit():
            candidates.append((tok, "no_split", "型号等级"))

    # 3. 带符号的复合单位或温湿度参数（如 mg/L、mIU/mL、-35℃~50℃、99.9%）
    for m in re.finditer(r"(?:mIU/mL|mg/L|mg/kg|mg/m³|kV|kVA|mAh|dB|Hz|kHz|MHz|mm|cm|㎡)", raw_text):
        candidates.append((m.group(0).strip(), "no_split", "复合单位"))

    seen = set()
    out: List[Dict[str, Any]] = []
    for disp, pol, cat in candidates:
        if disp in seen:
            continue
        seen.add(disp)
        out.append(
            {
                "display_term": disp,
                "spoken_term": _sanitize_spoken_term("", disp),
                "subtitle_policy": pol,
                "category": cat,
                "aliases": [],
                "needs_confirm": True,
                "notes": "离线规则自动提取，建议复核标准口播读法",
            }
        )
    return out


def extract_lexicon_from_knowledge_base(
    brand_name: str,
    raw_text: str,
    llm_cfg: Dict[str, Any],
) -> Dict[str, Any]:
    """严格遵循 digital-human-script-normalizer 规范，从品牌原始知识库抽取三列发音词典。"""
    clean_text = (raw_text or "").strip()
    if not clean_text:
        raise RuntimeError("知识库内容为空，请上传文档或粘贴文本")

    chunks = _split_knowledge_chunks(clean_text, max_chars=4200)
    sys_prompt = (
        "你是资深「数字人口播知识库标准化专家」，必须严格执行 `digital-human-script-normalizer` 规范，"
        "将用户提供的品牌知识库升级为【结构化三列词典】（标准展示词、标准口播词、字幕保护属性）。\n\n"
        "一、请全量扫描输入文本，穷举提取以下 8 类高风险词条（不要遗漏品牌名、系列名、环保/技术等级、国标号与核心卖点）：\n"
        "1. 产品完整型号、系列名与年份组合（如 `圣象 F4星三层实木`、`小米 REDMI Book Pro 14 2026`）；\n"
        "2. 数字 + 字母组合与等级代号（如 `ENF级`、`E0级`、`F4星`、`AC4`、`V4`、`75D`、`3D`）；\n"
        "3. 易混淆纯数字代号、年份或标准编号（如 `GB/T 39600-2021`、`985`、`2026`、`360`）；\n"
        "4. 专业成分、工艺、材质、生僻专词（容易被语音引擎念断句的词，如 `锁扣工艺`、`麦角硫因`、`微晶耐磨层`）；\n"
        "5. 复合计量单位与符号缩写（如 `mg/L`、`mIU/mL`、`mg/m³`、`mm`、`㎡`、`℃`、`dB`）；\n"
        "6. 含连字符 `-`、加号 `+`/`＋`、斜杠 `/` 等特殊符号的词条（如 `L-麦角硫因`、`A+B`、`三层+锁扣`）；\n"
        "7. 核心技术卖点与不可拆分的长专有名词（如 `大锁扣防潮结构`、`模块化塔式结构＋3D UltraSeal 密封`）；\n"
        "8. 品牌中英文混排词与专有英文词（如 `Power Dekor`、`Valinge`、`UltraSeal`）。\n\n"
        "二、口播词（spoken_term）6 大铁律（违反会触发阻断报错）：\n"
        "1. 严禁残留任何阿拉伯数字（0-9），必须转为明确中文读法（年份/编号逐位念如 `二零二六`，数量/等级按习惯念如 `E零级`、`F四星`）；\n"
        "2. 物理删除不发声的连字符 `-`、波浪号 `~`（区间改写为“到”）；\n"
        "3. 严禁残留斜杠 `/`、`+`、`%`、`℃`、`㎡` 等符号，必须展开为自然中文（如 `mg/L`→`毫克每升`，`GB/T 39600-2021`→`国标推荐，三九六零零，二零二一` 或 `G B T，三九六零零，二零二一`）；\n"
        "4. 严禁写入“此符号不读”“读作”等自然语言注释；\n"
        "5. 仅用中文全角逗号 `，` 或空格控制清晰停顿，防止连续数字或中英文粘连；\n"
        "6. 若某词条在行业内存在多种读法争议（例如 `F4星` 念 `F四星` 还是 `福四星`、`GB/T` 念 `国标推荐` 还是 `G B T`），"
        "必须把 `needs_confirm` 设为 `true`，并在 `notes` 中写出备选读法供人工一键拍板。\n\n"
        "三、字幕保护属性（subtitle_policy）三选一：\n"
        "- `lock_frame`：核心技术卖点词条、完整产品全称、标准全称（整条锁帧同行，严禁跨屏断开）；\n"
        "- `no_split`：型号缩写、等级代号、专业成分工艺、复合单位、品牌词（词内不可拆分）；\n"
        "- `normal`：普通词条。\n\n"
        "四、严格只输出 JSON 数组，不要输出任何额外解释或 Markdown 围栏，每条字段如下：\n"
        "[{\"display_term\": \"标准展示词\", \"spoken_term\": \"纯汉字安全口播词\", "
        "\"subtitle_policy\": \"lock_frame|no_split|normal\", \"category\": \"词条分类\", "
        "\"aliases\": [\"常见错写或无空格写法\"], \"needs_confirm\": false, \"notes\": \"读音依据或备选读法\"}]"
    )

    collected_raw: List[Dict[str, Any]] = []
    modes: List[str] = []

    for idx, chunk in enumerate(chunks, start=1):
        user_msg = (
            f"品牌/项目名称：{brand_name or '未命名品牌'}\n"
            f"当前文本块：第 {idx}/{len(chunks)} 段\n"
            f"--- 原始品牌知识库正文 ---\n{chunk}"
        )
        try:
            res, m_label = call_llm_json(
                sys_prompt,
                user_msg,
                llm_cfg,
                temperature=0.15,
                read_timeout=90.0,
            )
            if isinstance(res, dict) and isinstance(res.get("terms"), list):
                res = res["terms"]
            if isinstance(res, list):
                collected_raw.extend([x for x in res if isinstance(x, dict)])
                if m_label not in modes:
                    modes.append(m_label)
        except Exception:
            continue

    mode_used = f"llm:{'+'.join(modes)}" if modes else "rule_fallback"
    if not collected_raw:
        collected_raw = _fallback_rule_extract_terms(clean_text)

    terms, warnings = normalize_and_validate_terms(collected_raw)

    return {
        "brand_name": (brand_name or "未命名品牌词典").strip(),
        "version": "1.0.0",
        "terms": terms,
        "warnings": warnings,
        "mode_used": mode_used,
        "chunks_count": len(chunks),
        "extracted_chars": len(clean_text),
    }


def parse_knowledge_request_payload(
    body: Dict[str, Any],
    llm_cfg: Dict[str, Any],
) -> Dict[str, Any]:
    """统一处理前端上传的多文件（base64）+ 粘贴文本，分发到直导或 AI 知识库解析。"""
    brand_name = str(body.get("brand_name") or "").strip()
    mode = str(body.get("mode") or "ai_knowledge").strip()
    pasted_text = str(body.get("text") or "").strip()
    files_in = body.get("files") or []

    decoded_files: List[Tuple[str, bytes]] = []
    for f_obj in files_in:
        if not isinstance(f_obj, dict):
            continue
        fname = str(f_obj.get("name") or "upload.txt").strip()
        b64_raw = str(f_obj.get("content_base64") or "").strip()
        if "," in b64_raw and b64_raw.startswith("data:"):
            b64_raw = b64_raw.split(",", 1)[1]
        if not b64_raw:
            continue
        decoded_files.append((fname, base64.b64decode(b64_raw)))

    if mode == "structured_file":
        if decoded_files:
            fname, raw_bytes = decoded_files[0]
            result = parse_structured_lexicon_file(fname, raw_bytes)
            if brand_name:
                result["brand_name"] = brand_name
            return result
        if pasted_text:
            result = parse_structured_lexicon_file("pasted.csv", pasted_text.encode("utf-8"))
            if brand_name:
                result["brand_name"] = brand_name
            return result
        raise RuntimeError("请上传标准词典文件（.json / .csv）或粘贴内容")

    # AI 知识库解析模式：合并所有上传文件正文与粘贴文本
    text_parts: List[str] = []
    inferred_name = brand_name
    for fname, raw_bytes in decoded_files:
        if not inferred_name:
            inferred_name = Path(fname).stem
        extracted = extract_text_from_upload(fname, raw_bytes)
        if extracted:
            text_parts.append(f"【文档：{fname}】\n{extracted}")

    if pasted_text:
        text_parts.append(pasted_text)

    combined_text = "\n\n".join(text_parts).strip()
    if not combined_text:
        raise RuntimeError("未能从上传文件或输入框读取到有效文本内容")

    result = extract_lexicon_from_knowledge_base(
        brand_name=inferred_name or "新建品牌词典",
        raw_text=combined_text,
        llm_cfg=llm_cfg,
    )
    result["files_parsed"] = [fname for fname, _ in decoded_files]
    return result
