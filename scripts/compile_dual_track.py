#!/usr/bin/env python3
"""
数字人口播“展示稿 + 口播稿”双轨编译器、字幕防拆切分器与前置门禁质检工具。
零外部依赖，仅使用 Python 标准库。
"""

import argparse
import csv
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


SENTENCE_END_PUNCT = set("。！？；!?")
CLAUSE_PUNCT = set("，、,：:")
TRAILING_PUNCT = SENTENCE_END_PUNCT | CLAUSE_PUNCT | set("）》」』”’）)]")


def visual_width(text: str) -> float:
    width = 0.0
    for ch in text:
        if ord(ch) < 128:
            width += 0.55
        else:
            width += 1.0
    return round(width, 2)


def is_ascii_alnum(ch: str) -> bool:
    return ch.isascii() and ch.isalnum()


def build_pattern_regex(keys: List[str]) -> Optional[re.Pattern]:
    if not keys:
        return None
    # 最长匹配优先
    sorted_keys = sorted(set(keys), key=lambda s: (-len(s), s))
    parts: List[str] = []
    for key in sorted_keys:
        escaped = re.escape(key)
        prefix = r"(?<![A-Za-z0-9])" if key and is_ascii_alnum(key[0]) else ""
        suffix = r"(?![A-Za-z0-9])" if key and is_ascii_alnum(key[-1]) else ""
        parts.append(f"{prefix}{escaped}{suffix}")
    return re.compile("|".join(parts))


def load_lexicon(path: Path) -> Tuple[Dict[str, Any], Dict[str, Dict[str, Any]], Optional[re.Pattern]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    terms = data.get("terms", [])
    key_to_term: Dict[str, Dict[str, Any]] = {}

    # 按展示词长度降序登记，确保长词优先
    sorted_terms = sorted(terms, key=lambda x: (-len(x["display_term"]), x["display_term"]))

    for term in sorted_terms:
        disp = term["display_term"].strip()
        if not disp:
            continue
        key_to_term[disp] = term

        for alias in term.get("aliases", []):
            a = str(alias).strip()
            if a and a not in key_to_term:
                key_to_term[a] = term

        # 若标准展示词包含空格且含英文/数字，自动派生去空格紧凑变体以纠错粘连文本
        if " " in disp and re.search(r"[A-Za-z0-9]", disp):
            compact = disp.replace(" ", "")
            if len(compact) >= 4 and compact not in key_to_term:
                key_to_term[compact] = term

    regex = build_pattern_regex(list(key_to_term.keys()))
    return data, key_to_term, regex


def make_placeholder(prefix: str, idx: int) -> str:
    # 使用私用区字符 + 纯大写字母编码，绝不与数字、英文词或正文冲突
    letters = []
    n = idx
    while True:
        letters.append(chr(ord("A") + (n % 26)))
        n = n // 26 - 1
        if n < 0:
            break
    code = "".join(reversed(letters))
    return f"\uE000{prefix}{code}\uE001"


def compile_display_line(
    raw_line: str,
    key_to_term: Dict[str, Dict[str, Any]],
    regex: Optional[re.Pattern],
) -> Tuple[str, List[Dict[str, Any]]]:
    matched_terms: List[Dict[str, Any]] = []
    placeholders: Dict[str, str] = {}

    if regex is not None:
        def _repl(match: re.Match) -> str:
            term = key_to_term[match.group(0)]
            token = make_placeholder("DISP", len(placeholders))
            placeholders[token] = term["display_term"]
            matched_terms.append(term)
            return token

        working = regex.sub(_repl, raw_line.strip())
    else:
        working = raw_line.strip()

    # 合并多余连续半角空格
    working = re.sub(r"[ \t]{2,}", " ", working)

    # 还原锁定词条的标准展示写法
    for token, val in placeholders.items():
        working = working.replace(token, val)

    return working.strip(), matched_terms


def clean_spoken_punctuation(text: str) -> str:
    # 合并相邻重复逗号/顿号，避免替换后出现 "，，" 或 "。，"
    text = re.sub(r"[ \t]{2,}", " ", text)
    text = re.sub(r"([，、])\s*[，、]+", r"\1", text)
    text = re.sub(r"([。！？；：])\s*[，、]+", r"\1", text)
    text = re.sub(r"[，、]+\s*([。！？；：）)])", r"\1", text)
    text = re.sub(r"([（(「『“])\s*[，、]+", r"\1", text)
    text = re.sub(r"^[，、\s]+", "", text)
    return text.strip()


CN_DIGITS = "零一二三四五六七八九"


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
        int_part, frac_part = num_str.split(".", 1)
        int_cn = int_to_cn(int(int_part)) if int_part else "零"
        frac_cn = "".join(CN_DIGITS[int(c)] for c in frac_part)
        return f"{int_cn}点{frac_cn}"
    return int_to_cn(int(num_str))


def fallback_normalize_spoken(text: str) -> str:
    """
    词典精确替换之后的通用口播兜底转译：
    仅处理无歧义的通用场景（双破折号、独立年份、独立百分比、孤立数值）；
    故意不处理紧邻字母、连字符、斜杠、加号的高危组合，留给门禁拦截以倒逼入词典。
    """
    # 1. 中文双破折号转为停顿逗号
    text = re.sub(r"——+", "，", text)

    # 2. 独立 4 位年份（如 "2026 年" 或 "2026年"）逐位转中文
    def _year_repl(m: re.Match) -> str:
        digits = "".join(CN_DIGITS[int(c)] for c in m.group(1))
        return f"{digits}年"

    text = re.sub(r"(?<![A-Za-z0-9./\-+＋])((?:19|20)\d{2})\s*年", _year_repl, text)

    # 3. 独立百分比（如 "80%"、"0.3%"、"1%"）
    def _pct_repl(m: re.Match) -> str:
        return "百分之" + decimal_to_cn(m.group(1))

    text = re.sub(r"(?<![A-Za-z0-9./\-+＋])(\d+(?:\.\d+)?)\s*[%％]", _pct_repl, text)

    # 4. 安全边界内的孤立通用数值（前后均非字母、数字、连字符、斜杠、加号、点号）
    def _num_repl(m: re.Match) -> str:
        return decimal_to_cn(m.group(1))

    text = re.sub(
        r"(?<![A-Za-z0-9./\-—–~～+＋])(\d+(?:\.\d+)?)(?![A-Za-z0-9./\-—–~～+＋])",
        _num_repl,
        text,
    )

    # 5. 清理中文字符之间因去除数字空格后残留的多余半角空格
    text = re.sub(r"([\u4e00-\u9fff])[ \t]+([\u4e00-\u9fff])", r"\1\2", text)
    return text


def compile_spoken_line(
    raw_line: str,
    key_to_term: Dict[str, Dict[str, Any]],
    regex: Optional[re.Pattern],
) -> str:
    placeholders: Dict[str, str] = {}

    if regex is not None:
        def _repl(match: re.Match) -> str:
            term = key_to_term[match.group(0)]
            token = make_placeholder("SPK", len(placeholders))
            placeholders[token] = term["spoken_term"]
            return token

        working = regex.sub(_repl, raw_line.strip())
    else:
        working = raw_line.strip()

    # 先对未命中词典的正文执行安全通用兜底转译，再还原词典锁定读音
    working = fallback_normalize_spoken(working)

    for token, val in placeholders.items():
        working = working.replace(token, val)

    # 清理词典还原后在汉字与汉字之间残留的孤立空格（保留英文字母间空格如 "I S O"）
    working = re.sub(r"([\u4e00-\u9fff])[ \t]+([\u4e00-\u9fff])", r"\1\2", working)

    return clean_spoken_punctuation(working)


def tokenize_for_subtitles(
    display_line: str,
    terms: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    # 仅锁住 lock_frame 与 no_split 词条
    protected_map: Dict[str, Dict[str, Any]] = {}
    for t in terms:
        if t.get("subtitle_policy") in ("lock_frame", "no_split"):
            protected_map[t["display_term"]] = t

    prot_regex = build_pattern_regex(list(protected_map.keys()))
    tokens: List[Dict[str, Any]] = []

    def _tokenize_plain(segment: str) -> None:
        # 英文单词/数字连续串作为不可从中间切断的普通原子块，其余逐字切分
        for part in re.findall(r"[A-Za-z0-9]+(?:[.'/-][A-Za-z0-9]+)*|\s+|.", segment):
            tokens.append(
                {
                    "text": part,
                    "policy": "word" if re.match(r"^[A-Za-z0-9]", part) else "char",
                    "term": None,
                }
            )

    if prot_regex is None:
        _tokenize_plain(display_line)
        return tokens

    pos = 0
    for m in prot_regex.finditer(display_line):
        if m.start() > pos:
            _tokenize_plain(display_line[pos : m.start()])
        term = protected_map[m.group(0)]
        tokens.append(
            {
                "text": m.group(0),
                "policy": term["subtitle_policy"],
                "term": term["display_term"],
            }
        )
        pos = m.end()

    if pos < len(display_line):
        _tokenize_plain(display_line[pos:])

    return tokens


def split_subtitle_frames(
    display_line: str,
    terms: List[Dict[str, Any]],
    max_width: float,
) -> List[Dict[str, Any]]:
    tokens = tokenize_for_subtitles(display_line, terms)

    # 第一步：先按自然标点（。！？；，、：）将原子块聚合成自然子句，避免把下一子句的头两三个字硬挤进当前帧
    clauses: List[List[Dict[str, Any]]] = []
    cur_clause: List[Dict[str, Any]] = []
    for tok in tokens:
        cur_clause.append(tok)
        t_text = tok["text"]
        if tok["policy"] == "char" and len(t_text) == 1 and (t_text in SENTENCE_END_PUNCT or t_text in CLAUSE_PUNCT):
            clauses.append(cur_clause)
            cur_clause = []
    if cur_clause:
        clauses.append(cur_clause)

    def _clause_width(c_tokens: List[Dict[str, Any]]) -> float:
        return round(sum(visual_width(t["text"]) for t in c_tokens), 2)

    raw_frames: List[List[Dict[str, Any]]] = []
    current: List[Dict[str, Any]] = []
    cur_width = 0.0

    def _flush() -> None:
        nonlocal current, cur_width
        if current:
            while current and current[0]["text"].isspace():
                current.pop(0)
            while current and current[-1]["text"].isspace():
                current.pop()
            if current:
                raw_frames.append(current)
        current = []
        cur_width = 0.0

    for clause in clauses:
        # 去掉子句前导空白
        while clause and clause[0]["text"].isspace():
            clause.pop(0)
        if not clause:
            continue

        c_w = _clause_width(clause)
        ends_sentence = (
            clause[-1]["policy"] == "char"
            and len(clause[-1]["text"]) == 1
            and clause[-1]["text"] in SENTENCE_END_PUNCT
        )

        # 若当前帧已有内容，且拼入整个自然子句会超出单帧上限，则优先在标点处优雅换帧
        if current and (cur_width + c_w > max_width):
            _flush()

        # 若整个自然子句能直接放进当前帧，整句装入
        if cur_width + c_w <= max_width:
            current.extend(clause)
            cur_width = round(cur_width + c_w, 2)
            if ends_sentence:
                _flush()
            continue

        # 单个自然子句本身超出单帧上限：在子句内部按保护词条原子边界切分
        for tok in clause:
            t_text = tok["text"]
            t_policy = tok["policy"]
            t_w = visual_width(t_text)

            if not current and t_text.isspace():
                continue

            if len(t_text) == 1 and t_text in TRAILING_PUNCT:
                if current:
                    current.append(tok)
                    cur_width = round(cur_width + t_w, 2)
                    if t_text in SENTENCE_END_PUNCT:
                        _flush()
                elif raw_frames:
                    raw_frames[-1].append(tok)
                else:
                    current.append(tok)
                    cur_width = round(cur_width + t_w, 2)
                continue

            if t_policy == "lock_frame":
                if current and (cur_width + t_w > max_width):
                    _flush()
                current.append(tok)
                cur_width = round(cur_width + t_w, 2)
                if cur_width >= max_width * 0.8:
                    _flush()
                continue

            if current and (cur_width + t_w > max_width):
                _flush()
                if t_text.isspace():
                    continue

            current.append(tok)
            cur_width = round(cur_width + t_w, 2)

        if ends_sentence:
            _flush()

    _flush()

    frames: List[Dict[str, Any]] = []
    for idx, f_tokens in enumerate(raw_frames, start=1):
        text = "".join(t["text"] for t in f_tokens).strip()
        w = visual_width(text)
        locked = [t["term"] for t in f_tokens if t["policy"] == "lock_frame" and t["term"]]
        no_split = [t["term"] for t in f_tokens if t["policy"] == "no_split" and t["term"]]

        overflow_hint = ""
        if w > max_width:
            if locked or no_split:
                overflow_hint = "同帧缩字或双行同屏（保护词条严禁跨帧拆分）"
            else:
                overflow_hint = "略超推荐字宽，可微调字号"

        frames.append(
            {
                "frame_index": idx,
                "text": text,
                "visual_width": w,
                "locked_terms": locked,
                "no_split_terms": no_split,
                "overflow_hint": overflow_hint,
            }
        )

    return frames


def run_qa_gates(
    segments: List[Dict[str, Any]],
    lexicon_terms: List[Dict[str, Any]],
) -> Dict[str, List[Dict[str, Any]]]:
    blockers: List[Dict[str, Any]] = []
    warnings: List[Dict[str, Any]] = []

    spoken_blocker_rules = [
        ("SPOKEN_RAW_DIGIT", re.compile(r"\d+"), "口播稿残留未转译的阿拉伯数字"),
        ("SPOKEN_HYPHEN", re.compile(r"[-—–~～]"), "口播稿残留连字符/波浪号，易引发引擎抽风乱读或数字粘连"),
        ("SPOKEN_SLASH", re.compile(r"[/\\]"), "口播稿残留斜杠符号，复合单位/标准号未展开"),
        ("SPOKEN_PLUS", re.compile(r"[+＋﹢]"), "口播稿残留加号符号，未转为中文读法"),
        ("SPOKEN_MATH_SYMBOL", re.compile(r"[±≤≥<>＜＞×℃%％]"), "口播稿残留数学/比较/温度/百分比符号，易引发跳过或误读"),
        ("SPOKEN_META_NOTE", re.compile(r"(不用读|不读|不要读|读作|念作)"), "口播稿包含自然语言标注，应直接写最终读音"),
        ("INTERNAL_PLACEHOLDER_LEAK", re.compile(r"[\uE000\uE001]|@@SPK|@@DISP"), "内部占位符未正确还原"),
    ]

    protected_terms = [
        t["display_term"]
        for t in lexicon_terms
        if t.get("subtitle_policy") in ("lock_frame", "no_split")
    ]
    known_display_terms = {t["display_term"] for t in lexicon_terms}

    for seg in segments:
        sid = seg["segment_id"]
        disp = seg["display_text"]
        spk = seg["spoken_text"]
        frames = seg["subtitle_frames"]

        # 1. 口播稿阻断规则扫描
        for code, pattern, desc in spoken_blocker_rules:
            matches = [m.group(0) for m in pattern.finditer(spk)]
            if matches:
                blockers.append(
                    {
                        "segment_id": sid,
                        "code": code,
                        "message": f"{desc}：命中 {matches}",
                        "context": spk,
                    }
                )

        # 2. 防漏字幕校验：拼接全部字幕帧应与展示稿去空白后完全一致
        joined_frames = re.sub(r"\s+", "", "".join(f["text"] for f in frames))
        compact_disp = re.sub(r"\s+", "", disp)
        if joined_frames != compact_disp:
            blockers.append(
                {
                    "segment_id": sid,
                    "code": "SUBTITLE_MISMATCH",
                    "message": "字幕切分结果与展示稿字符不一致，存在漏字或错字风险",
                    "context": disp,
                }
            )

        # 3. 保护词条防跨帧腰斩校验
        for term in protected_terms:
            if term in disp:
                if not any(term in f["text"] for f in frames):
                    blockers.append(
                        {
                            "segment_id": sid,
                            "code": "PROTECTED_TERM_SPLIT",
                            "message": f"保护词条「{term}」被跨帧拆断",
                            "context": disp,
                        }
                    )

        # 4. 警告级：展示稿中未入库的疑似长英文数字粘连
        for m in re.finditer(r"[A-Za-z0-9]{12,}", disp):
            token = m.group(0)
            if not any(token in kt for kt in known_display_terms):
                warnings.append(
                    {
                        "segment_id": sid,
                        "code": "DISPLAY_GLUED_TOKEN",
                        "message": f"展示稿出现超长连续英文/数字串「{token}」，请确认是否缺少空格",
                        "context": disp,
                    }
                )

        # 5. 警告级：口播稿残留较长英文词，提醒确认平台发音
        for m in re.finditer(r"[A-Za-z]{4,}", spk):
            word = m.group(0)
            warnings.append(
                {
                    "segment_id": sid,
                    "code": "SPOKEN_LONG_ENGLISH",
                    "message": f"口播稿保留英文词「{word}」，建议试听确认数字人平台发音稳定",
                    "context": spk,
                }
            )

        # 6. 警告级：字幕超宽缩字提醒
        for f in frames:
            if f["overflow_hint"]:
                warnings.append(
                    {
                        "segment_id": sid,
                        "code": "SUBTITLE_OVERFLOW_HINT",
                        "message": f"第 {f['frame_index']} 帧「{f['text']}」（宽度 {f['visual_width']}）：{f['overflow_hint']}",
                        "context": f["text"],
                    }
                )

    return {"blockers": blockers, "warnings": warnings}


def escape_md(text: str) -> str:
    return text.replace("|", "\\|").replace("\n", " ")


def write_outputs(
    result: Dict[str, Any],
    out_dir: Path,
) -> Tuple[Path, Path, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    json_path = out_dir / "dual_track.json"
    csv_path = out_dir / "dual_track.csv"
    md_path = out_dir / "dual_track.md"

    # 1. JSON
    json_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 2. CSV（UTF-8-SIG，按段输出双轨与切分字幕）
    fieldnames = [
        "段落编号",
        "展示稿（字幕专用）",
        "口播稿（数字人语音专用）",
        "字幕分帧预演",
        "命中保护词条",
        "字幕排版提示",
    ]
    with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for seg in result["segments"]:
            frame_lines = [f"[{fr['frame_index']}] {fr['text']}" for fr in seg["subtitle_frames"]]
            hints = [
                f"帧{fr['frame_index']}:{fr['overflow_hint']}"
                for fr in seg["subtitle_frames"]
                if fr["overflow_hint"]
            ]
            writer.writerow(
                {
                    "段落编号": seg["segment_id"],
                    "展示稿（字幕专用）": seg["display_text"],
                    "口播稿（数字人语音专用）": seg["spoken_text"],
                    "字幕分帧预演": "\n".join(frame_lines),
                    "命中保护词条": " | ".join(seg["matched_protected_terms"]),
                    "字幕排版提示": "；".join(hints),
                }
            )

    # 3. Markdown 易读文档
    qa = result["qa_report"]
    status_label = "通过（0 阻断错误）" if not qa["blockers"] else f"未通过（{len(qa['blockers'])} 个阻断错误）"
    lines: List[str] = [
        f"# {result['brand_name']} — 双轨口播与字幕切分稿",
        "",
        f"- 门禁质检状态：**{status_label}**",
        f"- 段落总数：`{len(result['segments'])}` 段 | 字幕总帧数：`{result['total_subtitle_frames']}` 帧 | 单帧推荐宽度上限：`{result['max_subtitle_width']}`",
        "",
        "## 一、双轨对照总表",
        "",
        "| 段落 | 展示稿（字幕/画面用） | 口播稿（数字人语音用） | 字幕分帧（保护词条已锁帧） |",
        "| :--- | :--- | :--- | :--- |",
    ]

    for seg in result["segments"]:
        frames_md = "<br>".join(
            f"**[{fr['frame_index']}]** {escape_md(fr['text'])}"
            + (f" _（{escape_md(fr['overflow_hint'])}）_" if fr["overflow_hint"] else "")
            for fr in seg["subtitle_frames"]
        )
        lines.append(
            f"| {seg['segment_id']} | {escape_md(seg['display_text'])} | {escape_md(seg['spoken_text'])} | {frames_md} |"
        )

    lines.extend(["", "## 二、纯口播稿（可直接复制喂给数字人语音平台）", "", "```text"])
    for seg in result["segments"]:
        lines.append(seg["spoken_text"])
    lines.extend(["```", "", "## 三、纯展示字幕清单（可直接用于强制对齐出字幕）", "", "```text"])
    global_idx = 1
    for seg in result["segments"]:
        for fr in seg["subtitle_frames"]:
            suffix = f"   # {fr['overflow_hint']}" if fr["overflow_hint"] else ""
            lines.append(f"{global_idx:02d} | {fr['text']}{suffix}")
            global_idx += 1
    lines.append("```")

    lines.extend(["", "## 四、前置门禁质检报告", ""])
    if qa["blockers"]:
        lines.append("### 阻断级错误（必须修正后才可送入语音合成）")
        lines.append("")
        for b in qa["blockers"]:
            lines.append(f"- **段落 {b['segment_id']}** [`{b['code']}`]：{b['message']}")
        lines.append("")
    else:
        lines.append("- 阻断级错误：无（已全部通过）")

    if qa["warnings"]:
        lines.extend(["", "### 提醒事项（建议复核）", ""])
        for w in qa["warnings"]:
            lines.append(f"- **段落 {w['segment_id']}** [`{w['code']}`]：{w['message']}")

    md_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return md_path, csv_path, json_path


def main() -> int:
    parser = argparse.ArgumentParser(description="编译展示稿+口播稿双轨文件并执行字幕防拆切分与门禁质检")
    parser.add_argument("--lexicon", required=True, help="三列词典 lexicon.json 文件路径")
    parser.add_argument("--script", required=True, help="原始口播草稿 txt 文件路径（每行一段）")
    parser.add_argument("--out-dir", required=True, help="输出目录路径")
    parser.add_argument("--max-width", type=float, default=16.0, help="单帧字幕推荐视觉宽度（默认 16.0，横屏可设为 20.0）")
    args = parser.parse_args()

    lex_path = Path(args.lexicon)
    script_path = Path(args.script)
    out_dir = Path(args.out_dir)

    if not lex_path.exists():
        print(f"[错误] 找不到词典文件：{lex_path}", file=sys.stderr)
        return 1
    if not script_path.exists():
        print(f"[错误] 找不到脚本草稿文件：{script_path}", file=sys.stderr)
        return 1

    lex_data, key_to_term, regex = load_lexicon(lex_path)
    terms = lex_data.get("terms", [])

    raw_lines = [line.strip() for line in script_path.read_text(encoding="utf-8").splitlines() if line.strip()]
    if not raw_lines:
        print("[错误] 口播草稿为空。", file=sys.stderr)
        return 1

    segments: List[Dict[str, Any]] = []
    total_frames = 0

    for idx, raw_line in enumerate(raw_lines, start=1):
        disp_text, matched = compile_display_line(raw_line, key_to_term, regex)
        spk_text = compile_spoken_line(raw_line, key_to_term, regex)
        frames = split_subtitle_frames(disp_text, terms, args.max_width)
        total_frames += len(frames)

        matched_prot = []
        for t in matched:
            if t.get("subtitle_policy") in ("lock_frame", "no_split"):
                if t["display_term"] not in matched_prot:
                    matched_prot.append(t["display_term"])

        segments.append(
            {
                "segment_id": idx,
                "raw_text": raw_line,
                "display_text": disp_text,
                "spoken_text": spk_text,
                "matched_protected_terms": matched_prot,
                "subtitle_frames": frames,
            }
        )

    qa_report = run_qa_gates(segments, terms)

    result = {
        "brand_name": lex_data.get("brand_name", "未命名品牌知识库"),
        "lexicon_version": lex_data.get("version", "1.0.0"),
        "max_subtitle_width": args.max_width,
        "total_segments": len(segments),
        "total_subtitle_frames": total_frames,
        "qa_report": qa_report,
        "segments": segments,
    }

    md_path, csv_path, json_path = write_outputs(result, out_dir)

    print(f"[完成] 已生成双轨稿件与字幕切分清单（共 {len(segments)} 段 / {total_frames} 帧）：")
    print(f"  - 易读文档：  {md_path}")
    print(f"  - 表格文件：  {csv_path}")
    print(f"  - 结构化数据：{json_path}")

    blockers = qa_report["blockers"]
    warnings = qa_report["warnings"]

    if blockers:
        print(f"\n[门禁拦截] 发现 {len(blockers)} 个阻断级错误（请补全词典或修正后重新编译）：")
        for b in blockers:
            print(f"  - 段落 {b['segment_id']} [{b['code']}]：{b['message']}")
    else:
        print("\n[门禁通过] 阻断级错误：0 个。")

    if warnings:
        print(f"\n[质检提醒] 发现 {len(warnings)} 条提示：")
        for w in warnings:
            print(f"  - 段落 {w['segment_id']} [{w['code']}]：{w['message']}")

    return 2 if blockers else 0


if __name__ == "__main__":
    sys.exit(main())
