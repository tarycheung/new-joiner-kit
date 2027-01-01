#!/usr/bin/env python3
"""Public pages show the learning task, not internal change logs or release metadata."""
from pathlib import Path
import json
import re

docs=Path("docs")
pages=sorted(docs.glob("*.md"))
assert len(pages)==26, "Expected 26 existing public lesson pages"
assert (Path("MAINTAINERS.md")).exists(), "Editorial notes belong at repo root"
assert (Path("CHANGELOG.md")).exists(), "Maintain release history outside the public site"
config=(docs/".vitepress/config.mts").read_text(encoding="utf8")
assert "lastUpdated: false" in config
assert "copyright: 'New Joiner Kit'" in config

for path in pages:
    text=path.read_text(encoding="utf8")
    for phrase in ("V1.0.1","網站版本：","教材最後核對：","原教材核對：","閱讀介面更新：","介面更新：","更新紀錄","網站版本：","公司內部仍待核實的設定","本次跨來源共擷取","公司專屬流程仍待核實"):
        assert phrase not in text, f"Editorial release text leaked into {path}: {phrase}"
    assert "# " in text or "<h1" in text, f"Missing public page heading: {path}"

home=(docs/"index.md").read_text(encoding="utf8")
assert "LEARNING PORTAL" in home and "nj-journey-card" in home
assert home.count('class="nj-card"')==19
promos=(docs/"promotions.md").read_text(encoding="utf8")
assert "<OfficialPromotions />" in promos
assert "## 官方參考" in promos
assert "## 三｜" not in promos and "## 四｜" not in promos
assert promos.count(":::: details ")==1
component=(docs/".vitepress/theme/components/OfficialPromotions.vue").read_text(encoding="utf8")
assert "promo-detail" in component and "promo-source" in component
assert "待核實" not in component and "sourceMismatch" not in component, "Retired review UI must not reappear"
assert "{{o.reviewedAt}}" not in component
for name,details in {"iiqe-paper1.md":5,"iiqe-paper3.md":3,"iiqe-paper5.md":4}.items():
    text=(docs/name).read_text(encoding="utf8")
    assert text.count(":::: details ")==details, f"Quiz references not folded in {name}"
    paper = {"iiqe-paper1.md": 1, "iiqe-paper3.md": 3, "iiqe-paper5.md": 5}[name]
    assert f"<Paper{paper}LearningTracks />" in text, f"Missing current three-stage practice component: {name}"
    assert "300 題" in text and "盲測" in text, f"Missing core 300 / blind test summary: {name}"
assert (docs/"mentor-review.md").read_text(encoding="utf8").count(":::: details ")==7
assert (docs/"policy-management.md").read_text(encoding="utf8").count(":::: details ")==2
workspace=(docs/"sales-toolkit.md").read_text(encoding="utf8")
assert "# 智能銷售工作台" in workspace and "<SalesToolkit />" not in workspace
assert (Path("sales-toolkit/archive-2026-11.md")).exists()
for path in ("promotions.html","dashboard.html","iiqe-paper1.html","iiqe-paper3.html","iiqe-paper5.html"):
    html=(docs/".vitepress/dist"/path).read_text(encoding="utf8")
    assert "V1.0.1" not in html, f"Public release metadata in rendered {path}"
promo_data=json.loads((docs/".vitepress/theme/data/public-promotions.json").read_text(encoding="utf8"))
assert re.fullmatch(r"20\d{2}-\d{2}-\d{2}", promo_data["lastReviewed"]), "Invalid offer review date"
assert len(promo_data["offers"]) == len({x["id"] for x in promo_data["offers"]}), "Offer IDs must be unique"
assert len([x for x in promo_data["offers"] if x["startDate"] and x["startDate"] <= promo_data["lastReviewed"] <= x["endDate"]]) == 12, "Expected 12 current public Q1 offer indexes"
assert all(x["reviewedAt"] <= promo_data["lastReviewed"] for x in promo_data["offers"]), "Archive review dates must not be advanced"
assert all(x["reviewedAt"] == promo_data["lastReviewed"] for x in promo_data["offers"] if x["endDate"] >= promo_data["lastReviewed"]), "Current offer review dates out of sync"
assert "effectiveDate" in (docs/"public/data/premium-exchange-rate.json").read_text(encoding="utf8")
print("Verified 26 concise public pages, hidden release metadata, accessible safety notices and retained admin sources.")
