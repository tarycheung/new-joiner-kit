#!/usr/bin/env python3
"""Prevent accidental reintroduction of default-English official links to public Chinese guides.

No network calls: link existence and topic relevance must be verified by an editor
against the publisher's current website, not guessed by this test.
"""
from pathlib import Path
import re

root = Path("docs")
files = [
    p for p in root.rglob("*")
    if p.is_file()
    and p.suffix in {".md", ".ts", ".mts", ".vue"}
    and ".vitepress/dist" not in p.as_posix()
]
manulife_en = []
ia_en = []
manulife_zh_count = 0
ia_tc_count = 0

for path in files:
    content = path.read_text(encoding="utf-8")
    for line_no, line in enumerate(content.splitlines(), 1):
        if "https://www.manulife.com.hk/en/" in line:
            manulife_en.append(f"{path}:{line_no}")
        # An official-English source is a valid fallback only if labeled
        # clearly as English for readers (the local-language URL may not exist).
        if "https://www.ia.org.hk/en/" in line and "英文" not in line:
            ia_en.append(f"{path}:{line_no}")
        manulife_zh_count += line.count("https://www.manulife.com.hk/zh-hk/")
        ia_tc_count += line.count("https://www.ia.org.hk/tc/")

assert not manulife_en, "Manulife reference should use verified Traditional Chinese edition: " + ", ".join(manulife_en)
assert not ia_en, "IA English reference must be labeled as English fallback: " + ", ".join(ia_en)
assert manulife_zh_count >= 25, f"Too few verified Traditional Chinese Manulife references: {manulife_zh_count}"
assert ia_tc_count >= 20, f"Too few Traditional Chinese IA references: {ia_tc_count}"

guide = (root / "resources.md").read_text(encoding="utf-8")
assert "繁體中文優先" in guide
assert "英文版" in guide

print(f"Verified Traditional Chinese source policy: {manulife_zh_count} Manulife zh-hk links, {ia_tc_count} IA tc links, no unlabeled English links.")
