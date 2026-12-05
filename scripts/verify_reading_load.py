#!/usr/bin/env python3
"""Guard newcomer progressive-disclosure layout without removing existing training data."""
from pathlib import Path
import re

docs=Path("docs")
dist=docs / ".vitepress" / "dist"
home=(docs / "index.md").read_text(encoding="utf8")
assert home.index('class="nj-journey"') < home.index('class="nj-resource-catalog"')
assert home.count('class="nj-journey-card"') == 3
assert home.count('class="nj-card"') == 19, "Every original homepage resource card must remain accessible"
assert home.count('class="nj-quick-links"') == 1
for link in ("/start","/onboarding","/workflow","/policy-management","/promotions","/sales-toolkit"):
    assert 'href="'+link+'"' in home, "Missing key newcomer/quick-action link "+link
assert '<details class="nj-resource-catalog">' in home

requirements = {
    "start.md": (5, 11, ["入職第一週｜對應90天計劃第1週","入職前｜確認安排","入職第一天｜安全開展"]),
    "90-day-plan.md": (7, 15, ["本週任務與90天進度","一｜三階段目標與成果","二｜主管每週跟進建議"]),
    "apps.md": (7, 21, ["03｜第一天應完成的裝置設定","01｜硬件設備配置","05｜資訊保安：新人五條底線"]),
    "systems.md": (7, 13, ["08｜新人系統驗收表","05｜ePOS：使用 iPad ＋ Apple Pencil 簽單流程","07｜常見故障"])
}
for filename,(folds,checks,headers) in requirements.items():
    text=(docs / filename).read_text(encoding="utf8")
    assert len(re.findall(r"^:::: details ",text,re.M)) == folds,filename+" missing collapsible information"
    assert len(re.findall(r"^- \\[[ xX]\\]",text,re.M)) == checks,filename+" checklist source changed"
    assert text.index(headers[0]) < text.index(headers[1]),filename+" does not show first-day/week content first"
    assert all(header in text for header in headers)
    rendered=(dist / filename.replace(".md",".html")).read_text(encoding="utf8")
    assert len(re.findall(r"<details\\b",rendered)) >= folds,filename+" not rendered as expandable details"
    assert len(re.findall(r'class="nj-task-checkbox"',rendered)) == checks,filename+" built checklist differs from source"

board=(docs / ".vitepress/theme/components/Onboarding90Day.vue").read_text(encoding="utf8")
assert "nj-90-day-plan-progress-v1" in board, "Do not reset original stored progress"
for token in ["roadmapTasks","focusNextWeek","isWeekExpanded","v-show=\"isWeekExpanded(week.id)\"","training-tasks-","aria-expanded","choosePhase"]:
    assert token in board, "Lost weekly-progress UI: "+token
assert "localStorage.setItem(key" in board and "window.localStorage.getItem(key)" in board
assert "13個階段週次" in board and "52項可勾選任務" in board
built=(dist / "index.html").read_text(encoding="utf8")
assert "nj-journey-card" in built and "nj-resource-catalog" in built
assert "<details" in built and "href=\"/sales-toolkit\"" in built
print("Verified newcomer reading UX: 3-path homepage; 19 retained resources; 26 folded sections; 60 existing Markdown checkboxes; 52 persistent tasks.")
