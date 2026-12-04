#!/usr/bin/env python3
"""
结构化三列词典校验与三件套（Markdown / CSV / JSON）导出工具。
零外部依赖，仅使用 Python 标准库。
"""

import argparse
import csv
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple

VALID_POLICIES = {
    "lock_frame": "整条锁帧同行",
    "no_split": "词内不可拆分",
    "normal": "普通词条",
}

FORBIDDEN_SPOKEN_PATTERNS = [
    (re.compile(r"[-—–~～]"), "口播词含连字符/波浪号，应物理删除或改写为中文（如“到”）"),
    (re.compile(r"[/\\]"), "口播词含斜杠，复合单位/标准号应展开为中文"),
    (re.compile(r"[+＋﹢]"), "口播词含加号，应改写为“加”“以上”或“零上”"),
    (re.compile(r"[±≤≥<>＜＞×℃%％]"), "口播词含数学/温湿度/百分比符号，应展开为完整中文读法"),
    (re.compile(r"\d"), "口播词残留阿拉伯数字，应显式转为中文读法"),
    (re.compile(r"(不用读|不读|不要读|读作|念作)"), "口播词包含自然语言注释，语音引擎无法稳定识别"),
]


def validate_and_normalize(raw: Dict[str, Any]) -> Tuple[Dict[str, Any], List[str], List[str]]:
    errors: List[str] = []
    warnings: List[str] = []

    brand_name = str(raw.get("brand_name", "未命名品牌知识库")).strip()
    version = str(raw.get("version", "1.0.0")).strip()
    terms_raw = raw.get("terms")

    if not isinstance(terms_raw, list) or not terms_raw:
        errors.append("词典缺少有效的 terms 列表或列表为空。")
        return {}, errors, warnings

    seen_display = set()
    normalized_terms: List[Dict[str, Any]] = []

    for idx, item in enumerate(terms_raw, start=1):
        if not isinstance(item, dict):
            errors.append(f"第 {idx} 条词条不是合法对象。")
            continue

        display_term = str(item.get("display_term", "")).strip()
        spoken_term = str(item.get("spoken_term", "")).strip()
        policy = str(item.get("subtitle_policy", "no_split")).strip()
        category = str(item.get("category", "未分类")).strip()
        needs_confirm = bool(item.get("needs_confirm", False))
        notes = str(item.get("notes", "")).strip()

        aliases_raw = item.get("aliases", [])
        if isinstance(aliases_raw, str):
            aliases = [a.strip() for a in aliases_raw.split("|") if a.strip()]
        elif isinstance(aliases_raw, list):
            aliases = [str(a).strip() for a in aliases_raw if str(a).strip()]
        else:
            aliases = []

        if not display_term:
            errors.append(f"第 {idx} 条缺少标准展示词（display_term）。")
            continue
        if not spoken_term:
            errors.append(f"第 {idx} 条（{display_term}）缺少标准口播词（spoken_term）。")
            continue
        if display_term in seen_display:
            errors.append(f"标准展示词重复：{display_term}")
            continue
        seen_display.add(display_term)

        if policy not in VALID_POLICIES:
            errors.append(
                f"第 {idx} 条（{display_term}）的 subtitle_policy={policy} 非法，"
                f"仅允许：{', '.join(VALID_POLICIES.keys())}"
            )
            continue

        # 口播词质量检查
        for pattern, msg in FORBIDDEN_SPOKEN_PATTERNS:
            if pattern.search(spoken_term):
                warnings.append(f"词条「{display_term}」→ 口播词「{spoken_term}」：{msg}")

        # 去掉与展示词完全相同的别名
        dedup_aliases = []
        for a in aliases:
            if a != display_term and a not in dedup_aliases:
                dedup_aliases.append(a)

        normalized_terms.append(
            {
                "display_term": display_term,
                "spoken_term": spoken_term,
                "subtitle_policy": policy,
                "subtitle_policy_label": VALID_POLICIES[policy],
                "category": category,
                "aliases": dedup_aliases,
                "needs_confirm": needs_confirm,
                "notes": notes,
            }
        )

    # 按展示词长度降序排列，确保下游匹配始终遵循最长优先
    normalized_terms.sort(key=lambda x: (-len(x["display_term"]), x["display_term"]))

    result = {
        "brand_name": brand_name,
        "version": version,
        "total_terms": len(normalized_terms),
        "terms": normalized_terms,
    }
    return result, errors, warnings


def write_json(data: Dict[str, Any], path: Path) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_csv(data: Dict[str, Any], path: Path) -> None:
    # 使用 utf-8-sig，确保表格软件直接打开中文不乱码
    fieldnames = [
        "标准展示词",
        "标准口播词",
        "字幕保护属性",
        "字幕保护代码",
        "词条类型",
        "常见错写别名",
        "是否需人工确认",
        "备注说明",
    ]
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for t in data["terms"]:
            writer.writerow(
                {
                    "标准展示词": t["display_term"],
                    "标准口播词": t["spoken_term"],
                    "字幕保护属性": t["subtitle_policy_label"],
                    "字幕保护代码": t["subtitle_policy"],
                    "词条类型": t["category"],
                    "常见错写别名": " | ".join(t["aliases"]),
                    "是否需人工确认": "需确认" if t["needs_confirm"] else "已确认",
                    "备注说明": t["notes"],
                }
            )


def escape_md(text: str) -> str:
    return text.replace("|", "\\|").replace("\n", " ")


def write_markdown(data: Dict[str, Any], warnings: List[str], path: Path) -> None:
    lines: List[str] = [
        f"# {data['brand_name']} — 结构化三列词典",
        "",
        f"- 词典版本：`{data['version']}`",
        f"- 词条总数：`{data['total_terms']}` 条（已按最长词优先排序）",
        "",
        "## 一、三列词典主表",
        "",
        "| 标准展示词（字幕/画面用） | 标准口播词（数字人语音用） | 字幕保护属性 | 词条类型 | 确认状态 | 说明 |",
        "| :--- | :--- | :--- | :--- | :--- | :--- |",
    ]

    for t in data["terms"]:
        status = "待确认" if t["needs_confirm"] else "已确认"
        lines.append(
            f"| `{escape_md(t['display_term'])}` | `{escape_md(t['spoken_term'])}` "
            f"| {t['subtitle_policy_label']}（`{t['subtitle_policy']}`） "
            f"| {escape_md(t['category'])} | {status} | {escape_md(t['notes'])} |"
        )

    pending = [t for t in data["terms"] if t["needs_confirm"]]
    if pending:
        lines.extend(["", "## 二、待人工确认口径清单", ""])
        for idx, t in enumerate(pending, start=1):
            lines.append(
                f"{idx}. **`{t['display_term']}`** → 建议口播：`{t['spoken_term']}`"
                f"（{t['notes'] or '请确认最终发音口径'}）"
            )

    if warnings:
        lines.extend(["", "## 三、词典自检提醒", ""])
        for w in warnings:
            lines.append(f"- {w}")

    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="校验并导出结构化三列词典三件套")
    parser.add_argument("--input", required=True, help="输入词典 JSON 文件路径")
    parser.add_argument("--out-dir", required=True, help="输出目录路径")
    args = parser.parse_args()

    in_path = Path(args.input)
    out_dir = Path(args.out_dir)

    if not in_path.exists():
        print(f"[错误] 找不到输入文件：{in_path}", file=sys.stderr)
        return 1

    try:
        raw = json.loads(in_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        print(f"[错误] JSON 格式解析失败：{e}", file=sys.stderr)
        return 1

    normalized, errors, warnings = validate_and_normalize(raw)
    if errors:
        print("[校验失败] 发现以下阻断错误：", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 2

    out_dir.mkdir(parents=True, exist_ok=True)
    json_path = out_dir / "lexicon.json"
    csv_path = out_dir / "lexicon.csv"
    md_path = out_dir / "lexicon.md"

    write_json(normalized, json_path)
    write_csv(normalized, csv_path)
    write_markdown(normalized, warnings, md_path)

    print(f"[成功] 已导出三列词典（共 {normalized['total_terms']} 条）：")
    print(f"  - 结构化数据：{json_path}")
    print(f"  - 表格文件：  {csv_path}")
    print(f"  - 易读文档：  {md_path}")

    if warnings:
        print(f"\n[提醒] 发现 {len(warnings)} 条口播词风险提示：")
        for w in warnings:
            print(f"  - {w}")

    pending_count = sum(1 for t in normalized["terms"] if t["needs_confirm"])
    if pending_count:
        print(f"\n[待确认] 有 {pending_count} 条词条标记为需人工确认发音口径，请查看 lexicon.md。")

    return 0


if __name__ == "__main__":
    sys.exit(main())
