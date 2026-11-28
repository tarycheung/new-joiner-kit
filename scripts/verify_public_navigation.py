#!/usr/bin/env python3
"""Prevent retired compensation pages or stale links from reappearing publicly."""
from pathlib import Path
import re

docs = Path("docs")
dist = docs / ".vitepress" / "dist"
config = (docs / ".vitepress" / "config.mts").read_text(encoding="utf-8")
home = (docs / "index.md").read_text(encoding="utf-8")

assert not (docs / "income.md").exists(), "Removed compensation source must stay removed"
assert not (dist / "income.html").exists(), "Removed compensation page must not be built"
assert "/income" not in config, "Retired /income link still in navigation"
assert "/new-joiner-kit/income" not in home, "Retired /income card still on homepage"

quick = re.search(r"text: '快速開始',\s*items:\s*\[(.*?)\]\s*\}", config, re.S)
assert quick, "Quick Start group missing"
links = re.findall(r"link:\s*'([^']+)'", quick.group(1))
assert links == ["/dashboard", "/start", "/90-day-plan"], f"Unexpected Quick Start links: {links}"

for group in ("考牌及入職", "工作準備", "業務入門", "主管及日常資源"):
    assert f"text: '{group}'" in config, f"Missing navigation group {group}"

for path in docs.rglob("*"):
    if path.is_file() and path.suffix in (".md", ".mts", ".ts", ".vue") and ".vitepress/dist" not in str(path):
        content = path.read_text(encoding="utf-8")
        assert not re.search(r"(?:/new-joiner-kit)?/income(?:[)\"'\s]|$)", content), f"Stale /income link in {path}"

for page in ("index.html", "start.html", "dashboard.html", "onboarding.html"):
    assert (dist / page).exists(), f"Public page missing: {page}"

assert "入職文件與合約閱讀提醒" in (docs / "onboarding.md").read_text(encoding="utf-8")
assert "新人學習總覽 Dashboard" in config
print("Verified: income page removed, no stale references, Quick Start has exactly 3 entries, grouped links and public pages intact.")
