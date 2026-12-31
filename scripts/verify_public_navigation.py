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

# Business onboarding uses four training stages; everyday tools are a separate group.
sidebar = config.split("text: '業務入門'", 1)[1]
business = sidebar.split("text: '常用工具'", 1)[0]
expected_groups = [
    "01｜產品與業務基礎",
    "02｜客戶開發與銷售技巧",
    "03｜簽單與業務實戰",
    "04｜保單服務與客戶維護",
]
positions = [business.find("text: '" + label + "'") for label in expected_groups]
assert all(p >= 0 for p in positions) and positions == sorted(positions), "Business stage order mismatch"
expected_business_links = [
    "/products", "/fna-interview", "/objection-roleplay",
    "/workflow", "/first-case-playbook", "/first-client-simulation",
    "/policy-service", "/service-faq"
]
actual_links = re.findall(r"link:\s*'([^']+)'", business)
assert actual_links == expected_business_links, f"Business navigation changed: {actual_links}"

tool_group = sidebar.split("text: '常用工具'", 1)[1].split("text: '主管及日常資源'", 1)[0]
expected_tool_links = ["/policy-management", "/promotions", "/sales-toolkit"]
actual_tools = re.findall(r"link:\s*'([^']+)'", tool_group)
assert actual_tools == expected_tool_links, f"Everyday tools should be a separate navigation group: {actual_tools}"
expected_links = expected_business_links + expected_tool_links

# Keep top navigation and sidebar tool titles concise and identical.
for title, route in [
    ("保單管理", "/policy-management"),
    ("產品優惠", "/promotions"),
    ("銷售工作台", "/sales-toolkit"),
]:
    item = f"{{ text: '{title}', link: '{route}' }}"
    assert config.count(item) == 2, f"Tool title must match in top nav and sidebar: {title}"
for retired in ("保單管理｜保費計算及付款指引", "最新產品優惠（官方公開）", "智能銷售工作台", "05｜常用業務工具"):
    assert retired not in config, f"Outdated long navigation label remains: {retired}"

assert 'href="/policy-management"' in home and 'href="/promotions"' in home, "Keep both tool links on homepage"
for link in expected_links:
    assert (docs / (link.lstrip("/") + ".md")).is_file(), f"Broken business page: {link}"

for path in docs.rglob("*"):
    if path.is_file() and path.suffix in (".md", ".mts", ".ts", ".vue") and ".vitepress/dist" not in str(path):
        content = path.read_text(encoding="utf-8")
        assert not re.search(r"(?:/new-joiner-kit)?/income(?:[)\"'\s]|$)", content), f"Stale /income link in {path}"

for page in ("index.html", "start.html", "dashboard.html", "onboarding.html"):
    assert (dist / page).exists(), f"Public page missing: {page}"

assert "入職文件與合約閱讀提醒" in (docs / "onboarding.md").read_text(encoding="utf-8")
assert "新人學習總覽 Dashboard" in config
print("Verified: income page removed, no stale references, Quick Start has exactly 3 entries, grouped links and public pages intact.")
