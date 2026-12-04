"""核心智能脚本与多轨编排管线：
步骤 1：结构化解析原始文稿（剥离不念的元数据 / 提取作 broll 的章节小标题 / 提取纯口播正文）
步骤 2：双轨脚本生成（品牌词典锁定 + 大模型上下文转写 + 工业单位规则兜底 -> 字幕展示稿 vs 配音朗读稿）
步骤 3：拆解 15~20 个分镜（句对无损对齐聚镜 + 大模型生成 9:16 竖屏画面提示词 + 防拆帧字幕切分）
步骤 4：基于小标题与分镜内容生成 broll 叠加轨道（顶部章节小标题横幅 + 重点参数信息卡）并对齐多轨时间轴
"""

from __future__ import annotations

import json
import math
import re
from typing import Any, Dict, List, Optional, Tuple

from .providers import call_llm_json

SHOT_GAP_SEC = 0.15

CN_DIGITS = "零一二三四五六七八九"


# ==================== 通用中文数字与工业符号转写辅助 ====================

def int_to_cn(n: int) -> str:
    if n == 0:
        return "零"
    if n < 0:
        return "负" + int_to_cn(-n)

    def _under_10000(val: int) -> str:
        units = ["", "十", "百", "千"]
        res = ""
        zero_flag = False
        for i in range(3, -1, -1):
            d = (val // (10 ** i)) % 10
            if d == 0:
                if res:
                    zero_flag = True
            else:
                if zero_flag:
                    res += "零"
                    zero_flag = False
                if d == 1 and i == 1 and not res:
                    res += "十"
                else:
                    res += CN_DIGITS[d] + units[i]
        return res

    if n >= 100000000:
        return "".join(CN_DIGITS[int(c)] for c in str(n))

    wan = n // 10000
    rem = n % 10000
    parts: List[str] = []
    if wan:
        parts.append(_under_10000(wan) + "万")
    if rem:
        if wan and rem < 1000:
            parts.append("零")
        parts.append(_under_10000(rem))
    return "".join(parts)


def decimal_to_cn(num_str: str) -> str:
    if "." in num_str:
        i_part, f_part = num_str.split(".", 1)
        i_cn = int_to_cn(int(i_part)) if i_part else "零"
        f_cn = "".join(CN_DIGITS[int(c)] for c in f_part if c.isdigit())
        return f"{i_cn}点{f_cn}" if f_cn else i_cn
    return int_to_cn(int(num_str))


def digits_char_by_char(num_str: str) -> str:
    return "".join(CN_DIGITS[int(c)] for c in num_str if c.isdigit())


def _build_lexicon_lookup(lexicon: Dict[str, Any]) -> Tuple[Dict[str, Dict[str, Any]], Optional[re.Pattern]]:
    terms = lexicon.get("terms") or []
    key_to_term: Dict[str, Dict[str, Any]] = {}
    sorted_terms = sorted(terms, key=lambda x: (-len(x.get("display_term", "")), x.get("display_term", "")))

    for term in sorted_terms:
        disp = (term.get("display_term") or "").strip()
        if not disp:
            continue
        key_to_term[disp] = term
        for alias in term.get("aliases") or []:
            a = str(alias).strip()
            if a and a not in key_to_term:
                key_to_term[a] = term
        if " " in disp and re.search(r"[A-Za-z0-9]", disp):
            compact = disp.replace(" ", "")
            if len(compact) >= 3 and compact not in key_to_term:
                key_to_term[compact] = term

    if not key_to_term:
        return {}, None

    sorted_keys = sorted(key_to_term.keys(), key=lambda s: (-len(s), s))
    parts: List[str] = []
    for k in sorted_keys:
        esc = re.escape(k)
        pre = r"(?<![A-Za-z0-9])" if k[0].isascii() and k[0].isalnum() else ""
        suf = r"(?![A-Za-z0-9])" if k[-1].isascii() and k[-1].isalnum() else ""
        parts.append(f"{pre}{esc}{suf}")
    return key_to_term, re.compile("|".join(parts))


def normalize_industrial_spoken(text: str) -> str:
    """确定性工业参数、单位、型号与温度符号清洗器，确保口播稿对 TTS 100% 友好无乱读。"""
    s = text.strip()
    if not s:
        return ""

    # 1. 常见温度区间与负温度（如 -35℃到50℃、-35℃~+50℃、-15℃）
    s = re.sub(
        r"-\s*(\d+(?:\.\d+)?)\s*(?:℃|°C|摄氏度)?\s*(?:到|至|[~～—–\-])\s*\+?\s*(\d+(?:\.\d+)?)\s*(?:℃|°C|摄氏度)",
        lambda m: f"零下{decimal_to_cn(m.group(1))}摄氏度到{decimal_to_cn(m.group(2))}摄氏度",
        s,
    )
    s = re.sub(
        r"-\s*(\d+(?:\.\d+)?)\s*(?:℃|°C)",
        lambda m: f"零下{decimal_to_cn(m.group(1))}摄氏度",
        s,
    )
    s = re.sub(
        r"\+?\s*(\d+(?:\.\d+)?)\s*(?:℃|°C)",
        lambda m: f"{decimal_to_cn(m.group(1))}摄氏度",
        s,
    )

    # 2. 数值区间（如 50V到1000V、0~5米、10-20%）
    unit_map = [
        ("kVA", "千伏安"),
        ("MVA", "兆伏安"),
        ("kV", "千伏"),
        ("mV", "毫伏"),
        ("kW", "千瓦"),
        ("MW", "兆瓦"),
        ("mA", "毫安"),
        ("μA", "微安"),
        ("uA", "微安"),
        ("Ah", "安时"),
        ("mAh", "毫安时"),
        ("GHz", "吉赫"),
        ("MHz", "兆赫"),
        ("kHz", "千赫"),
        ("Hz", "赫兹"),
        ("MΩ", "兆欧"),
        ("kΩ", "千欧"),
        ("GΩ", "吉欧"),
        ("μs", "微秒"),
        ("ns", "纳秒"),
        ("ms", "毫秒"),
        ("km", "公里"),
        ("mm", "毫米"),
        ("cm", "厘米"),
        ("㎡", "平方米"),
        ("m²", "平方米"),
        ("kg", "公斤"),
        ("dB", "分贝"),
        ("pC", "皮库"),
        ("V", "伏"),
        ("A", "安"),
        ("W", "瓦"),
        ("Ω", "欧"),
        ("m", "米"),
        ("h", "小时"),
    ]
    for u_en, u_cn in unit_map:
        pat = re.compile(rf"(?<![A-Za-z])(\d+(?:\.\d+)?)\s*{re.escape(u_en)}(?![A-Za-z])")
        s = pat.sub(lambda m, u=u_cn: f"{decimal_to_cn(m.group(1))}{u}", s)

    # 3. 百分比与年份
    s = re.sub(
        r"(\d+(?:\.\d+)?)\s*[%％]",
        lambda m: "百分之" + decimal_to_cn(m.group(1)),
        s,
    )
    s = re.sub(
        r"(?<![A-Za-z0-9])((?:19|20)\d{2})\s*年",
        lambda m: digits_char_by_char(m.group(1)) + "年",
        s,
    )

    # 4. 型号类组合兜底：如 GSLDC-400/20、GSJFP-600S、UT195E、IR4056、L9788、M4100、IP65、606系列
    s = re.sub(
        r"(?<![\d])(\d{3,4})\s*系列",
        lambda m: digits_char_by_char(m.group(1)) + "系列",
        s,
    )

    def _alnum_model_repl(m: re.Match) -> str:
        token = m.group(0)
        # 常见整词保留原样，不拆字母
        if token.lower() in {"word", "pdf", "excel", "ppt", "wifi", "doble", "fluke", "hioki"}:
            if token.lower() == "doble":
                return "多布尔"
            return token
        parts = re.findall(r"[A-Za-z]+|\d+|[-/]", token)
        out_parts: List[str] = []
        for p in parts:
            if p == "-":
                # 如 -V 罗马数字五型或杠
                continue
            elif p == "/":
                out_parts.append("杠")
            elif p.isdigit():
                # 2位如 65 读六十五，3位及以上型号数字如 195、4056、9788 逐位读更符合工程师习惯
                if len(p) <= 2:
                    out_parts.append(int_to_cn(int(p)))
                elif p.endswith("00") and len(p) == 3:
                    out_parts.append(int_to_cn(int(p)))
                else:
                    out_parts.append(digits_char_by_char(p))
            else:
                if p.isupper() and len(p) <= 6:
                    out_parts.append(" ".join(list(p)))
                else:
                    out_parts.append(p)
        return " ".join(out_parts)

    # 匹配含字母与数字/连字符/斜杠的型号串，或全大写缩写如 ISO、LED
    s = re.sub(r"[A-Za-z]+[-/]?[0-9][A-Za-z0-9\-/]*", _alnum_model_repl, s)
    s = re.sub(r"\b(?:ISO|LED|IP|USB|GPS|GIS|UPS|PLC|CT|PT)\b", lambda m: " ".join(list(m.group(0))), s)

    # 5. 剩余纯数字转中文读法
    s = re.sub(r"\d+(?:\.\d+)?", lambda m: decimal_to_cn(m.group(0)), s)
    # 单独的“二”接常用量词时优化为更自然的口语“两”
    s = re.sub(r"(?<![零一二三四五六七八九十百千万点第])二(?=(?:米|公里|公斤|家|层|台|套|款|种|个|道|小时))", "两", s)

    # 6. 清理残余无声符号与多余标点空白
    s = s.replace("㎡", "平方米").replace("℃", "摄氏度").replace("±", "正负")
    s = re.sub(r"[~～—–]+", "到", s)
    s = re.sub(r"\s*[/\\]\s*", "或", s)
    s = re.sub(r"\s*[+＋]\s*", "加", s)
    s = re.sub(r"([\u4e00-\u9fff])[ \t]+([\u4e00-\u9fff])", r"\1\2", s)
    s = re.sub(r"([，、])\s*[，、]+", r"\1", s)
    s = re.sub(r"[ \t]{2,}", " ", s)
    return s.strip()


# ==================== 步骤 1：脚本结构解析 ====================

def _rule_parse_script(raw_script: str) -> Tuple[Dict[str, Any], bool]:
    """高精度规则解析器：提取主意图/标签/简介元数据，以及交替的「标题 + 口播」或 Markdown 章节。
    返回 (parsed_doc, is_structured_hit)。
    """
    lines = [ln.strip() for ln in raw_script.splitlines() if ln.strip()]
    meta: Dict[str, Any] = {
        "intent": "",
        "tags": [],
        "summary": "",
    }
    sections: List[Dict[str, Any]] = []
    cur_heading = ""
    cur_narration_parts: List[str] = []
    structured_markers = 0

    def _flush_section() -> None:
        nonlocal cur_heading, cur_narration_parts
        narration = " ".join(cur_narration_parts).strip()
        if narration:
            idx = len(sections) + 1
            sections.append(
                {
                    "section_id": f"sec_{idx:02d}",
                    "index": idx,
                    "heading": cur_heading.strip() or f"核心要点 {idx:02d}",
                    "narration": narration,
                }
            )
            cur_heading = ""
            cur_narration_parts = []

    for ln in lines:
        clean_ln = re.sub(r"^\*{1,2}|\*{1,2}$", "", ln).strip()

        # 1. 元数据行识别（不朗读）
        m_intent = re.match(r"^(?:主意图|核心意图|视频主题|选题)[：:]\s*(.+)$", clean_ln)
        if m_intent:
            meta["intent"] = m_intent.group(1).strip()
            structured_markers += 1
            continue

        m_tags = re.match(r"^(?:标签|话题|关键词)[：:]\s*(.+)$", clean_ln)
        if m_tags:
            raw_t = m_tags.group(1).strip()
            tags = [t if t.startswith("#") else f"#{t}" for t in re.split(r"[\s,，、]+", raw_t) if t.strip()]
            meta["tags"] = tags
            structured_markers += 1
            continue

        m_sum = re.match(r"^(?:简介|视频简介|摘要|导语|文案简介)[：:]\s*(.+)$", clean_ln)
        if m_sum:
            meta["summary"] = (meta["summary"] + " " + m_sum.group(1).strip()).strip()
            structured_markers += 1
            continue

        if clean_ln.startswith("#") and not clean_ln.startswith("##") and " #" in clean_ln:
            # 纯标签行：#标签1 #标签2
            tags = [t for t in clean_ln.split() if t.startswith("#")]
            if tags:
                meta["tags"].extend(tags)
                structured_markers += 1
                continue

        # 2. 显式标题行（当作 broll 视觉层，不念）
        m_title = re.match(r"^(?:小?标题|章节(?:标题)?|分段标题)[0-9一二三四五六七八九十]*[：:]\s*(.+)$", clean_ln)
        if m_title:
            if cur_narration_parts:
                _flush_section()
            cur_heading = m_title.group(1).strip()
            structured_markers += 1
            continue

        m_md_h = re.match(r"^#{1,3}\s+(.+)$", ln)
        if m_md_h:
            h_txt = m_md_h.group(1).strip()
            if not meta["intent"] and ln.startswith("# ") and not sections and not cur_narration_parts:
                meta["intent"] = h_txt
            else:
                if cur_narration_parts:
                    _flush_section()
                cur_heading = h_txt
            structured_markers += 1
            continue

        # 3. 显式口播行（唯一需要朗读的内容）
        m_spk = re.match(r"^(?:口播|配音|旁白|正文|台词|解说)[0-9一二三四五六七八九十]*[：:]\s*(.+)$", clean_ln)
        if m_spk:
            body = m_spk.group(1).strip()
            # 剔除口播中夹带的括号舞台提示，如（画面切特写）
            body = re.sub(r"[（(](?:画面|镜头|特效|字幕|提示|备注)[：:][^）)]*[）)]", "", body).strip()
            if body:
                cur_narration_parts.append(body)
            structured_markers += 1
            continue

        # 4. 忽略纯镜头提示行
        if re.match(r"^[【\[（(]?(?:画面|镜头|B-?roll|视觉|备注|时长)[：:]", clean_ln, re.I):
            continue

        # 5. 无前缀自然行：若简短无句末标点且下一段尚未开始，可视作隐式小标题
        if (
            not cur_heading
            and not cur_narration_parts
            and len(clean_ln) <= 28
            and not re.search(r"[。！？!?；]$", clean_ln)
        ):
            cur_heading = clean_ln
            continue

        if cur_narration_parts and not cur_heading and len(clean_ln) <= 26 and not re.search(r"[。！？!?]$", clean_ln):
            _flush_section()
            cur_heading = clean_ln
            continue

        cur_narration_parts.append(clean_ln)

    _flush_section()

    total_chars = sum(len(s["narration"]) for s in sections)
    has_real_headings = sum(1 for s in sections if not s["heading"].startswith("核心要点"))
    is_hit = bool(sections) and (structured_markers >= 2 or has_real_headings >= 2)
    return {
        "meta": meta,
        "sections": sections,
        "total_narration_chars": total_chars,
        "parse_mode": "structured_rule",
    }, is_hit


def parse_script_document(
    raw_script: str,
    llm_cfg: Dict[str, Any],
    force_llm: bool = False,
) -> Dict[str, Any]:
    """步骤 1：将上传或粘贴的原始文档解析为「不念的元数据 + 作 broll 的章节小标题 + 需要朗读的纯口播」。"""
    rule_parsed, is_hit = _rule_parse_script(raw_script)
    if is_hit and not force_llm:
        return rule_parsed

    # 对于无结构纯文本或强制大模型解析：调用文本大模型提取口播并总结章节小标题
    try:
        sys_prompt = (
            "你是专业口播短视频总编。请解析用户上传的原始脚本，严格区分「不需要朗读的发布信息/镜头备注」、"
            "「放在视频画面上当作章节B-Roll展示的小标题」和「真正需要开口朗读的口播正文」。\n"
            "规则：\n"
            "1. 主意图、标签、简介、画面提示绝不能放进 narration 口播里；\n"
            "2. 对真正要念的口播正文，严禁删减或篡改事实与型号参数；\n"
            "3. 若原文已有小标题则原样提取为 heading；若原文没有小标题，请按逻辑段落切分为 3~6 节，并为每节提炼 10~18 字精炼小标题作为 heading；\n"
            "4. 严格只输出 JSON 对象，格式如下：\n"
            "{\"meta\": {\"intent\": \"...\", \"tags\": [\"#标签\"], \"summary\": \"...\"}, "
            "\"sections\": [{\"heading\": \"章节小标题\", \"narration\": \"纯口播正文\"}]}"
        )
        data, mode = call_llm_json(sys_prompt, raw_script, llm_cfg, temperature=0.2, read_timeout=65.0)
        raw_secs = data.get("sections") or []
        if raw_secs:
            sections = []
            for idx, item in enumerate(raw_secs, start=1):
                nar = str(item.get("narration") or "").strip()
                if not nar:
                    continue
                sections.append(
                    {
                        "section_id": f"sec_{idx:02d}",
                        "index": idx,
                        "heading": str(item.get("heading") or f"核心要点 {idx:02d}").strip(),
                        "narration": nar,
                    }
                )
            if sections:
                meta_in = data.get("meta") or {}
                tags_in = meta_in.get("tags") or rule_parsed["meta"]["tags"]
                if isinstance(tags_in, str):
                    tags_in = [t for t in re.split(r"[\s,，]+", tags_in) if t]
                return {
                    "meta": {
                        "intent": str(meta_in.get("intent") or rule_parsed["meta"]["intent"]).strip(),
                        "tags": tags_in,
                        "summary": str(meta_in.get("summary") or rule_parsed["meta"]["summary"]).strip(),
                    },
                    "sections": sections,
                    "total_narration_chars": sum(len(s["narration"]) for s in sections),
                    "parse_mode": f"llm:{mode}",
                }
    except Exception:
        pass

    return rule_parsed


# ==================== 步骤 2：双轨脚本生成（字幕套 vs 配音套） ====================

def _format_display_with_lexicon(
    text: str,
    key_to_term: Dict[str, Dict[str, Any]],
    regex: Optional[re.Pattern],
) -> Tuple[str, List[Dict[str, Any]]]:
    matched: List[Dict[str, Any]] = []
    if regex is None:
        return re.sub(r"[ \t]{2,}", " ", text.strip()), matched

    placeholders: Dict[str, str] = {}

    def _repl(m: re.Match) -> str:
        term = key_to_term[m.group(0)]
        tok = f"\uE000D{len(placeholders)}\uE001"
        placeholders[tok] = term["display_term"]
        if term not in matched:
            matched.append(term)
        return tok

    working = regex.sub(_repl, text.strip())
    working = re.sub(r"[ \t]{2,}", " ", working)
    for tok, val in placeholders.items():
        working = working.replace(tok, val)
    return working.strip(), matched


def _pre_convert_spoken_with_lexicon(
    text: str,
    key_to_term: Dict[str, Dict[str, Any]],
    regex: Optional[re.Pattern],
) -> str:
    placeholders: Dict[str, str] = {}
    if regex is not None:
        def _repl(m: re.Match) -> str:
            term = key_to_term[m.group(0)]
            tok = f"\uE000S{len(placeholders)}\uE001"
            placeholders[tok] = term["spoken_term"]
            return tok
        working = regex.sub(_repl, text.strip())
    else:
        working = text.strip()

    working = normalize_industrial_spoken(working)
    for tok, val in placeholders.items():
        working = working.replace(tok, val)
    working = re.sub(r"([\u4e00-\u9fff])[ \t]+([\u4e00-\u9fff])", r"\1\2", working)
    return working.strip()


def build_dual_track_sections(
    parsed_doc: Dict[str, Any],
    lexicon: Dict[str, Any],
    llm_cfg: Dict[str, Any],
) -> Dict[str, Any]:
    """步骤 2：生成严格按章节对齐的「画面字幕稿（display_text）」与「AI配音读法稿（spoken_text）」。"""
    sections = parsed_doc.get("sections") or []
    key_to_term, regex = _build_lexicon_lookup(lexicon)

    draft_items: List[Dict[str, Any]] = []
    for sec in sections:
        raw_nar = sec.get("narration") or ""
        disp_txt, matched_terms = _format_display_with_lexicon(raw_nar, key_to_term, regex)
        spk_draft = _pre_convert_spoken_with_lexicon(raw_nar, key_to_term, regex)
        draft_items.append(
            {
                "section_id": sec["section_id"],
                "index": sec["index"],
                "heading": sec["heading"],
                "raw_narration": raw_nar,
                "display_text": disp_txt,
                "spoken_text": spk_draft,
                "matched_terms": [t["display_term"] for t in matched_terms],
                "lexicon_locks": [
                    {"display": t["display_term"], "spoken": t["spoken_term"]}
                    for t in matched_terms
                ],
                "conversions": [],
            }
        )

    # 调用文本大模型对配音稿做上下文发音精校（保持分句标点结构一致，方便下一步精准拆镜！）
    mode_used = "lexicon_and_rule"
    if draft_items:
        try:
            llm_input = [
                {
                    "section_id": it["section_id"],
                    "display_text": it["display_text"],
                    "draft_spoken_text": it["spoken_text"],
                    "locked_pronunciations": it["lexicon_locks"],
                }
                for it in draft_items
            ]
            sys_prompt = (
                "你是专业工业科普配音审校专家。请根据每节的「字幕展示稿(display_text)」和「初版配音稿(draft_spoken_text)」，"
                "输出适合中文语音合成引擎自然朗读的终版 `spoken_text`，并列出本节重点数字/型号/缩写的读音转换对照 `conversions`。\n"
                "严格要求：\n"
                "1. 必须保留 `locked_pronunciations` 中品牌词典已锁定的标准读法；\n"
                "2. `spoken_text` 必须与 `display_text` 保持完全相同的句子数量与句号/分号/问号断句位置，严禁增删句子或改变原意；\n"
                "3. 将所有阿拉伯数字、温度符号(℃)、面积(㎡)、电学单位(V/mA/kV)、连字符型号全部转为清晰无歧义的汉字读法（常见简单英文缩写如 I S O、U T、I P、Word、PDF 可保留清晰空格分隔字母）；\n"
                "4. 严格只输出 JSON 数组：[{\"section_id\": \"sec_01\", \"spoken_text\": \"...\", "
                "\"conversions\": [{\"display\": \"UT195E\", \"spoken\": \"U T 一九五 E\"}]}]"
            )
            parsed_llm, m_label = call_llm_json(
                sys_prompt,
                json.dumps(llm_input, ensure_ascii=False),
                llm_cfg,
                temperature=0.2,
                read_timeout=80.0,
            )
            if isinstance(parsed_llm, list):
                by_id = {str(x.get("section_id")): x for x in parsed_llm if isinstance(x, dict)}
                for it in draft_items:
                    hit = by_id.get(it["section_id"])
                    if hit and str(hit.get("spoken_text") or "").strip():
                        cand_spk = str(hit["spoken_text"]).strip()
                        # 再过一遍数字/符号兜底清洗，确保绝对不残留裸阿拉伯数字或特殊符号
                        cand_spk = normalize_industrial_spoken(cand_spk)
                        # 重新确保词典锁定读音未被误改
                        for lk in it["lexicon_locks"]:
                            if lk["display"] in cand_spk:
                                cand_spk = cand_spk.replace(lk["display"], lk["spoken"])
                        it["spoken_text"] = cand_spk
                        convs = hit.get("conversions") or []
                        if isinstance(convs, list):
                            it["conversions"] = [
                                {
                                    "display": str(c.get("display") or "").strip(),
                                    "spoken": str(c.get("spoken") or "").strip(),
                                }
                                for c in convs
                                if isinstance(c, dict) and c.get("display") and c.get("spoken")
                            ][:8]
                mode_used = f"lexicon+llm({m_label})"
        except Exception:
            pass

    return {
        "sections": draft_items,
        "mode": mode_used,
    }


# ==================== 防拆帧字幕切分器（词边界保护 + 语义均衡拆分） ====================

_JIEBA_MOD = None
_JIEBA_TRIED = False

# 自然语顿边界词：切分或折行时优先在这些词之前断开，读感更自然
_BREAK_BEFORE_WORDS = {
    "既", "又", "但", "但是", "不过", "而且", "并且", "还是", "或者", "否则",
    "把", "让", "将", "给", "按", "按照", "从", "在", "对", "针对", "用", "通过",
    "就", "才", "再", "还", "也", "却", "而", "所以", "因此", "因为", "如果",
    "只要", "只有", "就能", "可以", "还能", "不仅", "不会", "不再", "不用", "不能",
    "先", "然后", "接着", "最后", "同时", "另外", "尤其", "特别", "和", "与", "以及",
}

# 适合作为上一段结尾的常见助词/边界词
_BREAK_AFTER_WORDS = {"得", "的", "了", "着", "过", "后", "前", "时", "里", "中", "上", "下", "问", "说", "看", "分清", "支持", "采用", "配备", "搭配"}

# 尽量不要孤立留在行尾/屏尾的引导词
_AVOID_TRAILING_WORDS = {
    "不", "没", "很", "太", "最", "更", "越", "挺", "较", "既", "又",
    "把", "被", "让", "将", "给", "在", "对", "和", "与", "或", "及", "由", "向", "往",
}

_PUNCT_ATTACH_PREV = set("。！？；，、：!?;,:”’》）】」』.…")
_PUNCT_ATTACH_NEXT = set("“‘《（【「『")
_SOFT_PUNCT = set("，、：,:；;")
_END_PUNCT = set("。！？；!?;")
_ALL_BREAK_PUNCT = _SOFT_PUNCT | _END_PUNCT


def _get_jieba():
    global _JIEBA_MOD, _JIEBA_TRIED
    if _JIEBA_TRIED:
        return _JIEBA_MOD
    _JIEBA_TRIED = True
    try:
        import logging
        import warnings

        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            import jieba  # type: ignore

        jieba.setLogLevel(logging.WARNING)
        _JIEBA_MOD = jieba
    except Exception:
        _JIEBA_MOD = None
    return _JIEBA_MOD


def _visual_char_width(text: str) -> float:
    w = 0.0
    for ch in text:
        if ch.isspace():
            w += 0.3
        elif ord(ch) < 128:
            w += 0.55
        elif ch in "，。！？；：、（）《》【】“”‘’「」『』":
            w += 0.75
        else:
            w += 1.0
    return round(w, 2)


def _tokenize_subtitle_atoms(text: str, lexicon_terms: Optional[List[Dict[str, Any]]] = None) -> List[str]:
    """将文本切分为不可腰斩的原子词列表：
    优先级：品牌词典保护词 > 英文/数字/型号+单位串 > jieba 中文分词词组 > 单字符。
    并自动处理前后标点附着，保证不会出现标点独占行首或左引号悬在行尾。
    """
    text = (text or "").strip()
    if not text:
        return []

    protected = sorted(
        {
            str(t.get("display_term") or "").strip()
            for t in (lexicon_terms or [])
            if str(t.get("display_term") or "").strip()
        },
        key=lambda s: -len(s),
    )

    alnum_unit_pat = (
        r"[A-Za-z0-9]+(?:[.\-/~～℃°%㎡²]+[A-Za-z0-9℃°%㎡²]*)*"
        r"(?:摄氏度|平方米|千伏安|兆伏安|毫安时|微秒|纳秒|毫秒|公里|厘米|毫米|千伏|毫伏|千瓦|兆瓦|毫安|微安|安时|吉赫|兆赫|千赫|赫兹|兆欧|千欧|吉欧|公斤|分贝|皮库|小时|分钟|系列|米|伏|安|瓦|欧|秒|年|月|天|个|台|套|款|种|倍|层|级|档|位)?"
    )
    if protected:
        esc_p = "|".join(re.escape(p) for p in protected)
        coarse_pat = re.compile(rf"(?:{esc_p})|{alnum_unit_pat}|[\u4e00-\u9fff]+|\s+|.")
    else:
        coarse_pat = re.compile(rf"{alnum_unit_pat}|[\u4e00-\u9fff]+|\s+|.")

    protected_set = set(protected)
    jb = _get_jieba()
    raw_atoms: List[str] = []

    for chunk in coarse_pat.findall(text):
        if not chunk:
            continue
        if chunk in protected_set:
            raw_atoms.append(chunk)
        elif re.fullmatch(r"[\u4e00-\u9fff]+", chunk):
            if jb is not None and len(chunk) > 1:
                for w in jb.cut(chunk, HMM=True):
                    if w:
                        raw_atoms.append(w)
            else:
                raw_atoms.extend(list(chunk))
        else:
            raw_atoms.append(chunk)

    # 合并前后附着标点与空格，确保不出现孤立标点或空白原子
    merged: List[str] = []
    pending_prefix = ""
    for atom in raw_atoms:
        if atom.isspace():
            if merged:
                merged[-1] += " "
            continue
        if len(atom) == 1 and atom in _PUNCT_ATTACH_NEXT:
            pending_prefix += atom
            continue
        if len(atom) == 1 and atom in _PUNCT_ATTACH_PREV:
            if merged:
                merged[-1] += atom
            else:
                pending_prefix += atom
            continue
        if pending_prefix:
            atom = pending_prefix + atom
            pending_prefix = ""
        merged.append(atom)

    if pending_prefix:
        if merged:
            merged[-1] += pending_prefix
        else:
            merged.append(pending_prefix)

    return [a for a in merged if a.strip()]


def _join_atoms(atoms: List[str]) -> str:
    if not atoms:
        return ""
    out = atoms[0]
    for a in atoms[1:]:
        # 英文/数字紧邻时补一个空格，其他按原子自带空白自然拼接
        if out and a and out[-1].isascii() and out[-1].isalnum() and a[0].isascii() and a[0].isalnum():
            out += " " + a
        else:
            out += a
    return re.sub(r"[ \t]{2,}", " ", out).strip()


def _split_atoms_balanced(
    atoms: List[str],
    max_width: float,
    soft_cap: Optional[float] = None,
    max_parts: Optional[int] = None,
) -> List[str]:
    """使用动态规划在词边界处将超长原子序列均衡拆分为多段，彻底避免腰斩词语与孤儿短尾巴。"""
    n = len(atoms)
    if n == 0:
        return []
    widths = [_visual_char_width(a) for a in atoms]
    total_w = sum(widths)
    cap = soft_cap if soft_cap is not None else (max_width + 0.65)

    if total_w <= cap or n <= 1:
        return [_join_atoms(atoms)]

    k = max(2, int(math.ceil(total_w / max(6.0, max_width))))
    if max_parts is not None:
        k = min(k, max_parts)
    k = min(k, n)

    ideal = total_w / k
    prefix = [0.0]
    for w in widths:
        prefix.append(prefix[-1] + w)

    # dp[p][i] = 将前 i 个原子拆成 p 段的最小代价
    inf = 1e18
    dp = [[inf] * (n + 1) for _ in range(k + 1)]
    parent = [[-1] * (n + 1) for _ in range(k + 1)]
    dp[0][0] = 0.0

    for p in range(1, k + 1):
        for i in range(p, n - (k - p) + 1):
            for j in range(p - 1, i):
                if dp[p - 1][j] >= inf / 2:
                    continue
                seg_w = prefix[i] - prefix[j]
                # 1. 与目标均分宽度的偏差
                cost = (seg_w - ideal) ** 2
                # 2. 超出单屏安全上限的重惩罚
                if seg_w > cap:
                    cost += ((seg_w - cap) ** 2) * 28.0 + 120.0
                # 3. 孤儿短段惩罚（防止末尾只剩两三个字）
                min_nice = min(4.2, ideal * 0.55)
                if seg_w < min_nice:
                    cost += ((min_nice - seg_w) ** 2) * 18.0 + 25.0

                # 4. 边界语感微调（非第一段开头的切分点 j）
                if j > 0:
                    prev_raw = atoms[j - 1].strip()
                    next_raw = atoms[j].strip()
                    prev_atom = prev_raw.rstrip("，、：,:；;。！？!?")
                    next_atom = next_raw.lstrip("“‘《（【「『")
                    # 若上一段本身以标点结尾，天然极佳断点
                    if prev_raw and prev_raw[-1] in _ALL_BREAK_PUNCT:
                        cost -= 18.0
                    # 常见语顿连词/副词之前断开更自然
                    if next_atom in _BREAK_BEFORE_WORDS:
                        cost -= 4.5
                    # 常见助词/动词/“配得”等补语之后断开更自然
                    if prev_atom in _BREAK_AFTER_WORDS or (len(prev_atom) >= 2 and prev_atom.endswith("得")):
                        cost -= 3.5
                    # 避免把否定词/介词孤零零留在段尾
                    if prev_atom in _AVOID_TRAILING_WORDS:
                        cost += 9.5

                cand = dp[p - 1][j] + cost
                if cand < dp[p][i]:
                    dp[p][i] = cand
                    parent[p][i] = j

    # 回溯最优切分点
    segments: List[str] = []
    cur_i = n
    for p in range(k, 0, -1):
        prev_j = parent[p][cur_i]
        if prev_j < 0:
            prev_j = max(0, cur_i - 1)
        seg_text = _join_atoms(atoms[prev_j:cur_i])
        if seg_text:
            segments.append(seg_text)
        cur_i = prev_j
    segments.reverse()
    return segments


def format_subtitle_lines(
    text: str,
    lexicon_terms: Optional[List[Dict[str, Any]]] = None,
    single_line_max: float = 15.6,
) -> List[str]:
    """将单屏字幕排版为 1~2 行：15.6 字宽内保持干净单行，超长时按中文词边界均衡折为 2 行，绝不劈词。"""
    clean = (text or "").strip()
    if not clean:
        return []
    if _visual_char_width(clean) <= single_line_max:
        return [clean]
    atoms = _tokenize_subtitle_atoms(clean, lexicon_terms)
    return _split_atoms_balanced(atoms, max_width=single_line_max - 0.6, soft_cap=single_line_max, max_parts=2)


def split_display_into_subtitle_frames(
    display_text: str,
    lexicon_terms: List[Dict[str, Any]],
    max_width: float = 15.0,
) -> List[Dict[str, Any]]:
    """将单个分镜的展示文本切分为多屏短字幕：
    1. 词典保护词、型号单位串与中文分词词组均为不可拆原子，绝不跨屏腰斩词语；
    2. 尽量单行展示（默认 15 字宽），超长无标点子句按词边界均衡拆分为多屏，杜绝末尾孤儿短句；
    3. 每屏同时产出与导出完全一致的 `lines` 折行数组，供前端预览与后端 ASS 烧录共用。
    """
    text = (display_text or "").strip()
    if not text:
        return []

    atoms = _tokenize_subtitle_atoms(text, lexicon_terms)
    if not atoms:
        return []

    # 先按标点切分为自然语义子句（保留各自对应的原子序列）
    clause_atoms_list: List[List[str]] = []
    buf: List[str] = []
    for a in atoms:
        buf.append(a)
        a_s = a.strip()
        if a_s and a_s[-1] in _ALL_BREAK_PUNCT:
            clause_atoms_list.append(buf)
            buf = []
    if buf:
        clause_atoms_list.append(buf)

    soft_cap = max_width + 0.65
    frames: List[str] = []
    cur_atoms: List[str] = []

    def _flush_cur() -> None:
        nonlocal cur_atoms
        if not cur_atoms:
            return
        frames.extend(_split_atoms_balanced(cur_atoms, max_width=max_width, soft_cap=soft_cap))
        cur_atoms = []

    for cl_atoms in clause_atoms_list:
        if not cl_atoms:
            continue
        cl_text = _join_atoms(cl_atoms)
        cl_w = _visual_char_width(cl_text)
        cl_ends_sentence = bool(cl_text and cl_text[-1] in _END_PUNCT)

        if not cur_atoms:
            if cl_w <= soft_cap:
                cur_atoms = list(cl_atoms)
                if cl_ends_sentence:
                    _flush_cur()
            else:
                # 超长无标点子句：直接按词边界均衡拆分（如 19 字句拆为 9+10 两屏，绝不塞满留尾巴）
                frames.extend(_split_atoms_balanced(cl_atoms, max_width=max_width, soft_cap=soft_cap))
        else:
            merged_atoms = cur_atoms + cl_atoms
            merged_w = _visual_char_width(_join_atoms(merged_atoms))
            if merged_w <= max_width:
                cur_atoms = merged_atoms
                if cl_ends_sentence:
                    _flush_cur()
            else:
                _flush_cur()
                if cl_w <= soft_cap:
                    cur_atoms = list(cl_atoms)
                    if cl_ends_sentence:
                        _flush_cur()
                else:
                    frames.extend(_split_atoms_balanced(cl_atoms, max_width=max_width, soft_cap=soft_cap))

    _flush_cur()

    out: List[Dict[str, Any]] = []
    for idx, ft in enumerate(frames, start=1):
        # 去掉末尾普通逗号/顿号/句号让竖屏字幕视觉更干净（保留问号感叹号）
        clean_ft = re.sub(r"[，、。；,.;]+$", "", ft).strip() or ft
        lines = format_subtitle_lines(clean_ft, lexicon_terms, single_line_max=15.6)
        out.append(
            {
                "frame_index": idx,
                "text": clean_ft,
                "lines": lines,
                "visual_width": _visual_char_width(clean_ft),
            }
        )
    return out


# ==================== 步骤 3：拆解 15~20 个分镜 ====================

def _split_aligned_units(
    display_text: str,
    spoken_text: str,
    key_to_term: Dict[str, Dict[str, Any]],
    regex: Optional[re.Pattern],
) -> List[Tuple[str, str]]:
    """将单节的展示稿与配音稿切分为严格一一对应的语义句对单元。"""
    # 先按句末标点（。！？；）切分
    disp_sents = [s.strip() for s in re.findall(r"[^。！？；!?;]+[。！？；!?;]?", display_text) if s.strip()]
    spk_sents = [s.strip() for s in re.findall(r"[^。！？；!?;]+[。！？；!?;]?", spoken_text) if s.strip()]

    pairs: List[Tuple[str, str]] = []
    if len(disp_sents) == len(spk_sents):
        raw_pairs = list(zip(disp_sents, spk_sents))
    else:
        # 若大模型微调了某个分号为句号导致句数不一致，直接由每句 display 重新精准派生该句口播，保证 100% 对齐不串行！
        raw_pairs = [(ds, _pre_convert_spoken_with_lexicon(ds, key_to_term, regex)) for ds in disp_sents]

    # 对超过 68 字的超长单句（如并列排比长句），在居中的逗号处二次拆分，以便灵活凑够 15~20 个分镜
    for ds, ss in raw_pairs:
        if len(ds) <= 68:
            pairs.append((ds, ss))
            continue
        d_parts = [p.strip() for p in re.findall(r"[^，,]+[，,]?", ds) if p.strip()]
        s_parts = [p.strip() for p in re.findall(r"[^，,]+[，,]?", ss) if p.strip()]
        if len(d_parts) >= 2:
            mid = len(d_parts) // 2
            d1 = "".join(d_parts[:mid]).strip()
            d2 = "".join(d_parts[mid:]).strip()
            if len(s_parts) == len(d_parts):
                s1 = "".join(s_parts[:mid]).strip()
                s2 = "".join(s_parts[mid:]).strip()
            else:
                s1 = _pre_convert_spoken_with_lexicon(d1, key_to_term, regex)
                s2 = _pre_convert_spoken_with_lexicon(d2, key_to_term, regex)
            if len(d1) >= 18 and len(d2) >= 18:
                pairs.append((d1, s1))
                pairs.append((d2, s2))
                continue
        pairs.append((ds, ss))

    return pairs


def _group_pairs_to_k_shots(pairs: List[Tuple[str, str]], k: int) -> List[Tuple[str, str]]:
    """通过动态均衡切分，将 pairs 顺序聚合为 k 个字数均匀的分镜段。"""
    n = len(pairs)
    if n == 0:
        return []
    if k <= 1 or n == 1:
        return [("".join(p[0] for p in pairs), "".join(p[1] for p in pairs))]
    k = min(k, n)

    lengths = [len(p[0]) for p in pairs]
    total = sum(lengths)
    target_per = total / k

    groups: List[Tuple[str, str]] = []
    cur_d: List[str] = []
    cur_s: List[str] = []
    cur_len = 0

    for idx, (d, s) in enumerate(pairs):
        rem_pairs = n - idx
        rem_groups = k - len(groups)
        cur_d.append(d)
        cur_s.append(s)
        cur_len += len(d)

        # 如果剩余单元数刚好等于还需凑够的分镜数，或者当前分镜已达标且后续足够分
        if rem_groups > 1:
            if (rem_pairs - 1) == (rem_groups - 1):
                groups.append(("".join(cur_d), "".join(cur_s)))
                cur_d, cur_s, cur_len = [], [], 0
            elif cur_len >= target_per * 0.82 and (rem_pairs - 1) >= (rem_groups - 1):
                groups.append(("".join(cur_d), "".join(cur_s)))
                cur_d, cur_s, cur_len = [], [], 0

    if cur_d:
        groups.append(("".join(cur_d), "".join(cur_s)))
    return groups


def split_sections_to_storyboard(
    parsed_doc: Dict[str, Any],
    dual_track: Dict[str, Any],
    lexicon: Dict[str, Any],
    llm_cfg: Dict[str, Any],
    target_shots: int = 18,
    max_subtitle_width: float = 15.0,
    default_motion: str = "zoom_in",
) -> Tuple[List[Dict[str, Any]], str]:
    """步骤 3：将双轨章节拆解为 15~20 个分镜，并调用文本大模型生成每镜的 9:16 画面提示词与动效。"""
    dual_secs = dual_track.get("sections") or []
    key_to_term, regex = _build_lexicon_lookup(lexicon)
    lex_terms = lexicon.get("terms") or []

    # 1. 对每个章节生成对齐句对
    sec_units: List[Dict[str, Any]] = []
    total_chars = 0
    total_units = 0
    for sec in dual_secs:
        disp = sec.get("display_text") or ""
        spk = sec.get("spoken_text") or ""
        pairs = _split_aligned_units(disp, spk, key_to_term, regex)
        char_cnt = sum(len(p[0]) for p in pairs)
        total_chars += char_cnt
        total_units += len(pairs)
        sec_units.append({**sec, "pairs": pairs, "char_cnt": char_cnt})

    if not sec_units or total_chars == 0:
        return [], "empty"

    # 自适应确定目标总分镜数：对于 600~1200 字标准脚本严格控制在 target_shots（默认 18，15~20 区间）
    if total_chars >= 500:
        desired_total = max(15, min(20, int(target_shots or 18)))
    else:
        desired_total = max(4, min(int(target_shots or 18), max(4, round(total_chars / 48))))
    desired_total = min(desired_total, total_units) if total_units >= 15 else desired_total

    # 若自然句对总数略少于 15（如有些段落全是顿号没逗号），对最长句对按顿号/分句再细拆，确保千字脚本稳定落在 15~20 镜
    while sum(len(su["pairs"]) for su in sec_units) < desired_total and total_chars >= 550:
        # 找当前最长的 pair 拆分
        best_su = None
        best_p_idx = -1
        best_len = 0
        for su in sec_units:
            for pi, (d, _) in enumerate(su["pairs"]):
                if len(d) > best_len:
                    best_len = len(d)
                    best_su = su
                    best_p_idx = pi
        if not best_su or best_len < 36:
            break
        d_old, _ = best_su["pairs"][best_p_idx]
        sub_parts = [x.strip() for x in re.findall(r"[^，、：,]+[，、：,]?", d_old) if x.strip()]
        if len(sub_parts) < 2:
            break
        mid = len(sub_parts) // 2
        d_left = "".join(sub_parts[:mid]).strip()
        d_right = "".join(sub_parts[mid:]).strip()
        if len(d_left) < 12 or len(d_right) < 12:
            break
        s_left = _pre_convert_spoken_with_lexicon(d_left, key_to_term, regex)
        s_right = _pre_convert_spoken_with_lexicon(d_right, key_to_term, regex)
        best_su["pairs"][best_p_idx : best_p_idx + 1] = [(d_left, s_left), (d_right, s_right)]

    # 2. 按章节字数占比分配每节分镜数，使总和恰好等于 desired_total
    allocs: List[int] = []
    remainders: List[Tuple[float, int]] = []
    for i, su in enumerate(sec_units):
        max_cap = max(1, len(su["pairs"]))
        exact = desired_total * (su["char_cnt"] / max(1, total_chars))
        base_k = max(1, min(max_cap, int(math.floor(exact))))
        allocs.append(base_k)
        remainders.append((exact - base_k, i))

    remainders.sort(reverse=True)
    while sum(allocs) < desired_total:
        progressed = False
        for _, i in remainders:
            if sum(allocs) >= desired_total:
                break
            if allocs[i] < len(sec_units[i]["pairs"]):
                allocs[i] += 1
                progressed = True
        if not progressed:
            break

    while sum(allocs) > desired_total:
        progressed = False
        for _, i in reversed(remainders):
            if sum(allocs) <= desired_total:
                break
            if allocs[i] > 1:
                allocs[i] -= 1
                progressed = True
        if not progressed:
            break

    # 3. 构造初始分镜骨架
    motion_cycle = ["zoom_in", "pan_right", "zoom_out", "zoom_in"]
    raw_shots: List[Dict[str, Any]] = []
    shot_idx = 1
    for su, k_cnt in zip(sec_units, allocs):
        grouped = _group_pairs_to_k_shots(su["pairs"], k_cnt)
        for d_seg, s_seg in grouped:
            _, matched_t = _format_display_with_lexicon(d_seg, key_to_term, regex)
            prot_names = [
                t["display_term"]
                for t in matched_t
                if t.get("subtitle_policy") in ("lock_frame", "no_split")
            ]
            frames = split_display_into_subtitle_frames(d_seg, lex_terms, max_width=max_subtitle_width)
            est_dur = max(3.5, round(len(d_seg) / 4.6, 2))
            raw_shots.append(
                {
                    "shot_id": f"shot_{shot_idx:02d}",
                    "index": shot_idx,
                    "section_id": su["section_id"],
                    "section_index": su["index"],
                    "section_heading": su["heading"],
                    "display_text": d_seg,
                    "spoken_text": s_seg,
                    "subtitle_frames": frames,
                    "matched_protected_terms": prot_names,
                    "visual_prompt": "",
                    "motion": motion_cycle[(shot_idx - 1) % len(motion_cycle)],
                    "image_path": "",
                    "image_mode": "",
                    "audio_path": "",
                    "audio_mode": "",
                    "duration_sec": est_dur,
                    "start_sec": 0.0,
                    "end_sec": est_dur,
                }
            )
            shot_idx += 1

    # 4. 调用文本大模型为全部 15~20 个分镜批量生成高质感 9:16 视觉画面提示词与运镜
    mode_used = "local_prompt_builder"
    video_topic = (parsed_doc.get("meta") or {}).get("intent") or raw_shots[0]["section_heading"]
    try:
        brief_list = [
            {
                "index": s["index"],
                "section_heading": s["section_heading"],
                "display_text": s["display_text"],
            }
            for s in raw_shots
        ]
        sys_prompt = (
            "你是专业工业科技与产品评测短视频导演。请为以下分镜列表中的每一个镜头生成一条具体、有画面感的竖屏 9:16 生图提示词 `visual_prompt` 与轻动效 `motion`。\n"
            "画面设计要求：\n"
            "1. 紧扣该镜所属章节小标题与口播实物（如电力巡检工包、数字万用表、绝缘测试仪、现代化高压试验大厅、串联谐振耐压装置、户外风电/电缆沟抢修现场、平板局放检测仪、整站设备交付等），写实高清商业工业摄影质感；\n"
            "2. 构图需上下留有适度干净景深空间（顶部将叠加章节条、底部将烧录字幕），主体清晰居中；\n"
            "3. 严禁要求在画面中生成任何文字、标语、UI数字水印（避免生图乱码）；\n"
            "4. `motion` 仅限从 `zoom_in`、`pan_right`、`zoom_out`、`static` 中选择，相邻镜头适当错开节奏；\n"
            "5. 严格只输出 JSON 数组：[{\"index\": 1, \"visual_prompt\": \"...\", \"motion\": \"zoom_in\"}]"
        )
        llm_res, m_label = call_llm_json(
            sys_prompt,
            json.dumps({"topic": video_topic, "shots": brief_list}, ensure_ascii=False),
            llm_cfg,
            temperature=0.35,
            read_timeout=90.0,
        )
        if isinstance(llm_res, list):
            prompt_map = {int(x.get("index", 0)): x for x in llm_res if isinstance(x, dict)}
            for s in raw_shots:
                hit = prompt_map.get(s["index"]) or {}
                vp = str(hit.get("visual_prompt") or "").strip()
                mot = str(hit.get("motion") or "").strip()
                if vp:
                    s["visual_prompt"] = vp
                if mot in ("zoom_in", "pan_right", "zoom_out", "static"):
                    s["motion"] = mot
            mode_used = f"llm:{m_label}"
    except Exception:
        pass

    # 补齐任何缺失的默认画面提示词
    for s in raw_shots:
        if not s["visual_prompt"]:
            s["visual_prompt"] = (
                f"高清写实商业工业摄影，9:16竖屏构图，围绕「{s['section_heading']}」场景：{s['display_text'][:34]}，"
                "专业工程技术人员与现代化精密检测仪器特写，自然柔和体积光，景深层次分明，上下留有纯净空间，画面无任何文字与水印"
            )
        if default_motion in ("zoom_in", "pan_right", "zoom_out", "static") and mode_used == "local_prompt_builder":
            s["motion"] = motion_cycle[(s["index"] - 1) % len(motion_cycle)]

    recompute_timeline(raw_shots, [])
    return raw_shots, mode_used


# ==================== 步骤 4：规划 B-Roll 叠加轨与全轨道时间轴对齐 ====================

def plan_broll_track(
    parsed_doc: Dict[str, Any],
    shots: List[Dict[str, Any]],
    llm_cfg: Dict[str, Any],
) -> Tuple[List[Dict[str, Any]], str]:
    """步骤 4：根据定好的小标题与分镜内容，生成两层结构化 B-Roll 叠加元素：
    1. `chapter_bar`：把每一章的小标题（`标题：...`）作为顶部视觉导航横幅覆盖对应章节的所有分镜；
    2. `info_card`：调用文本大模型围绕小标题在关键分镜上添加型号/参数/清单重点信息卡片。
    """
    if not shots:
        return [], "empty"

    brolls: List[Dict[str, Any]] = []

    # 1. 生成章节小标题 B-Roll 横幅（100% 忠实还原文档中的「标题：...」）
    sec_groups: Dict[int, List[Dict[str, Any]]] = {}
    for s in shots:
        sidx = int(s.get("section_index") or 1)
        sec_groups.setdefault(sidx, []).append(s)

    for sidx in sorted(sec_groups.keys()):
        grp = sec_groups[sidx]
        heading = grp[0].get("section_heading") or f"章节 {sidx:02d}"
        first_idx = grp[0]["index"]
        last_idx = grp[-1]["index"]
        brolls.append(
            {
                "broll_id": f"broll_ch_{sidx:02d}",
                "type": "chapter_bar",
                "section_index": sidx,
                "badge": f"第 {sidx:02d} 节",
                "title": heading,
                "bullets": [],
                "from_shot_index": first_idx,
                "to_shot_index": last_idx,
                "custom_timing": False,
                "start_sec": 0.0,
                "end_sec": 0.0,
            }
        )

    # 2. 调用文本大模型根据定好的小标题和分镜文本，规划重点参数/搭配信息卡片（info_card）
    mode_used = "rule_broll"
    info_cards: List[Dict[str, Any]] = []
    try:
        shot_briefs = [
            {
                "shot_index": s["index"],
                "section_heading": s["section_heading"],
                "display_text": s["display_text"],
            }
            for s in shots
        ]
        target_cards = max(5, min(12, round(len(shots) * 0.58)))
        sys_prompt = (
            "你是专业知识科普视频的包装导演。当前视频已经根据脚本定好了章节小标题，并拆成了多个分镜。\n"
            f"请结合各镜所属的 `section_heading`（章节小标题）与 `display_text`，挑选 {target_cards} 个信息密度最高的关键镜头（如核心分层逻辑、推荐品牌型号、硬核技术参数、选型注意事项、整站打包清单），"
            "为它们设计画面叠加重点信息卡（B-Roll 信息卡）。\n"
            "设计要求：\n"
            "1. 同一时间只展示一张重点信息卡，不同卡片的镜头区间绝对不要重叠；\n"
            "2. `badge` 为 3~6 字分类角标（如「分层逻辑」「基础电测」「源头厂家」「主力耐压」「便携抢修」「选型总结」）；\n"
            "3. `title` 为卡片主标题（不超过 15 字，保留准确品牌与型号写法，如 `优利德 UT195E 万用表`、`武汉国试 GSHZY-V`）；\n"
            "4. `bullets` 为 2~3 条精炼要点（每条不超过 17 字，提炼关键数值、规格或结论，一目了然）；\n"
            "5. 严格只输出 JSON 数组：[{\"from_shot_index\": 2, \"to_shot_index\": 2, \"badge\": \"...\", \"title\": \"...\", \"bullets\": [\"要点1\", \"要点2\"]}]"
        )
        llm_cards, m_label = call_llm_json(
            sys_prompt,
            json.dumps(shot_briefs, ensure_ascii=False),
            llm_cfg,
            temperature=0.3,
            read_timeout=75.0,
        )
        if isinstance(llm_cards, list):
            occupied: set[int] = set()
            for idx_c, item in enumerate(llm_cards, start=1):
                if not isinstance(item, dict):
                    continue
                f_idx = max(1, min(len(shots), int(item.get("from_shot_index") or item.get("shot_index") or 1)))
                t_idx = max(f_idx, min(len(shots), int(item.get("to_shot_index") or f_idx)))
                # 限制单张参数卡最多跨 2 个镜头，且不与已有参数卡重叠
                t_idx = min(t_idx, f_idx + 1)
                span = set(range(f_idx, t_idx + 1))
                if span & occupied:
                    continue
                title_c = str(item.get("title") or "").strip()
                bullets_c = [str(b).strip() for b in (item.get("bullets") or []) if str(b).strip()][:3]
                if not title_c or not bullets_c:
                    continue
                occupied |= span
                ref_shot = shots[f_idx - 1]
                info_cards.append(
                    {
                        "broll_id": f"broll_card_{len(info_cards)+1:02d}",
                        "type": "info_card",
                        "section_index": ref_shot.get("section_index", 1),
                        "badge": str(item.get("badge") or "核心要点").strip()[:8],
                        "title": title_c[:20],
                        "bullets": [b[:24] for b in bullets_c],
                        "from_shot_index": f_idx,
                        "to_shot_index": t_idx,
                        "custom_timing": False,
                        "start_sec": 0.0,
                        "end_sec": 0.0,
                    }
                )
            if info_cards:
                mode_used = f"llm:{m_label}"
    except Exception:
        pass

    # 本地规则兜底生成重点参数卡片（确保断网时每个章节也都有漂亮的 B-Roll 重点卡片）
    if not info_cards:
        card_seq = 1
        for sidx in sorted(sec_groups.keys()):
            grp = sec_groups[sidx]
            # 优先挑含保护专词或数值参数的镜头
            scored = sorted(
                grp,
                key=lambda s: (len(s.get("matched_protected_terms") or []) * 3 + len(re.findall(r"\d+", s["display_text"]))),
                reverse=True,
            )
            picks = scored[:2] if len(grp) >= 4 else scored[:1]
            for pk in sorted(picks, key=lambda x: x["index"]):
                clauses = [c.strip(" ，,。；;：:") for c in re.split(r"[，,。；;：:]", pk["display_text"]) if len(c.strip()) >= 4]
                if not clauses:
                    continue
                c_title = (pk.get("matched_protected_terms") or [clauses[0][:14]])[0]
                c_bullets = [c[:18] for c in clauses[:3]]
                info_cards.append(
                    {
                        "broll_id": f"broll_card_{card_seq:02d}",
                        "type": "info_card",
                        "section_index": sidx,
                        "badge": "重点提炼",
                        "title": c_title[:18],
                        "bullets": c_bullets,
                        "from_shot_index": pk["index"],
                        "to_shot_index": pk["index"],
                        "custom_timing": False,
                        "start_sec": 0.0,
                        "end_sec": 0.0,
                    }
                )
                card_seq += 1

    info_cards.sort(key=lambda x: x["from_shot_index"])
    brolls.extend(info_cards)
    recompute_timeline(shots, brolls)
    return brolls, mode_used


def recompute_timeline(
    shots: List[Dict[str, Any]],
    brolls: List[Dict[str, Any]],
    shot_gap: float = SHOT_GAP_SEC,
) -> float:
    """统一重算全片所有轨道（分镜轨 / 配音轨 / 字幕分帧轨 / B-Roll 叠加轨）的精确起止秒数。
    任何单镜重配语音或增删调整后调用此函数，全片轨道自动保持严丝合缝同步。
    """
    cursor = 0.0
    n_shots = len(shots)

    for i, shot in enumerate(shots):
        shot["index"] = i + 1
        dur = max(0.8, round(float(shot.get("duration_sec") or 3.5), 2))
        shot["duration_sec"] = dur
        start_s = round(cursor, 2)
        end_s = round(cursor + dur, 2)
        shot["start_sec"] = start_s
        shot["end_sec"] = end_s

        # 同步计算本镜内部每一帧展示字幕的绝对时间区间
        frames = shot.get("subtitle_frames") or []
        if not frames and shot.get("display_text"):
            frames = [{"frame_index": 1, "text": shot["display_text"], "visual_width": len(shot["display_text"])}]
            shot["subtitle_frames"] = frames

        if frames:
            weights = [max(2.0, float(f.get("visual_width") or len(f.get("text", "")))) for f in frames]
            w_sum = sum(weights) or 1.0
            f_cursor = start_s
            for fi, fr in enumerate(frames):
                fr["frame_index"] = fi + 1
                share = dur * (weights[fi] / w_sum)
                f_end = end_s if fi == len(frames) - 1 else round(f_cursor + share, 2)
                fr["start_sec"] = round(f_cursor, 2)
                fr["end_sec"] = f_end
                f_cursor = f_end

        cursor = end_s + (shot_gap if i < n_shots - 1 else 0.0)

    total_dur = round(cursor, 2)

    # 同步对齐所有锚定在分镜区间上的 B-Roll 元素
    if n_shots > 0:
        for br in brolls:
            if br.get("custom_timing") and br.get("end_sec", 0) > br.get("start_sec", 0):
                br["start_sec"] = max(0.0, min(total_dur, round(float(br["start_sec"]), 2)))
                br["end_sec"] = max(br["start_sec"] + 0.5, min(total_dur, round(float(br["end_sec"]), 2)))
                continue

            f_idx = max(1, min(n_shots, int(br.get("from_shot_index") or 1)))
            t_idx = max(f_idx, min(n_shots, int(br.get("to_shot_index") or f_idx)))
            br["from_shot_index"] = f_idx
            br["to_shot_index"] = t_idx
            s_start = shots[f_idx - 1]["start_sec"]
            s_end = shots[t_idx - 1]["end_sec"]
            # 对 info_card 略留前后 0.15 秒呼吸边距，视觉弹出更自然
            if br.get("type") == "info_card" and (s_end - s_start) > 1.6:
                br["start_sec"] = round(s_start + 0.15, 2)
                br["end_sec"] = round(s_end - 0.12, 2)
            else:
                br["start_sec"] = s_start
                br["end_sec"] = s_end

    return total_dur
