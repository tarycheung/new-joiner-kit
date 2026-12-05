#!/usr/bin/env python3
"""Guard second-round newcomer-friendly content without modifying simulations or quiz data."""
from pathlib import Path
import re

root = Path("docs")
dist = root / ".vitepress" / "dist"
pages = {
  "products.md": {"folds": 9, "checks": 6, "widget": None, "must": ["nj-topic-grid", "先花3分鐘", "## 07｜常用官方參考與下一步"]},
  "fna-interview.md": {"folds": 7, "checks": 9, "widget": "<FnaInterviewTrainer />", "must": ["nj-lesson-steps", "## 04｜面談後的新人自查表"]},
  "objection-roleplay.md": {"folds": 5, "checks": 5, "widget": "<ObjectionRoleplay />", "must": ["nj-lesson-steps", "## 三｜五種應立即停止的說法與做法"]},
  "policy-service.md": {"folds": 5, "checks": 15, "widget": "<PolicyServiceTrainer />", "must": ["nj-lesson-steps", "## 04｜新人一頁售後服務檢查表"]},
  "service-faq.md": {"folds": 4, "checks": 0, "widget": "<ServiceReplyLibrary />", "must": ["nj-lesson-steps", "18個常見服務問答"]},
  "onboarding.md": {"folds": 10, "checks": 8, "widget": None, "must": ["## 現在先做｜8項新人入職檢查表", "入職文件與合約閱讀提醒"]}
}
for file, spec in pages.items():
    source=(root / file).read_text(encoding="utf8")
    assert source.count(":::: details ") == spec["folds"], file+" missing folded references"
    assert len(re.findall(r"^- \[ \]", source, re.M)) == spec["checks"], file+" original checklist changed"
    for marker in spec["must"]:
        assert marker in source, file+" lost "+marker
    if spec["widget"] is not None:
        assert source.count(spec["widget"]) == 1, file+" changed interactive practice widget"
        assert source.index(spec["widget"]) < source.index("## 延伸教材"), file+" practice must come first"
    html=(dist / file.replace(".md",".html")).read_text(encoding="utf8")
    assert len(re.findall(r"<details\b", html)) >= spec["folds"], file+" did not render accordion controls"
    assert html.count('class="nj-task-checkbox"') == spec["checks"], file+" built checklist changed"
    print(file, spec["folds"], "folded sections, ", spec["checks"], "checklist items")
css=(root / ".vitepress/theme/custom.css").read_text(encoding="utf8")
assert ".nj-topic-grid" in css and ".nj-lesson-steps" in css
for p in ("FnaInterviewTrainer.vue", "ObjectionRoleplay.vue", "PolicyServiceTrainer.vue", "ServiceReplyLibrary.vue"):
    assert (root / ".vitepress/theme/components" / p).is_file(), p+" missing"
print("Verified: six simplified teaching pages, 40 folded references, 43 retained checklist items; all four practice tools linked.")
