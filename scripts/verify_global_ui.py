#!/usr/bin/env python3
"""Check site-wide theme consistency and functional learner-first dashboard layout."""
from pathlib import Path
import re

docs=Path("docs")
css=(docs/".vitepress/theme/custom.css").read_text(encoding="utf8")
config=(docs/".vitepress/config.mts").read_text(encoding="utf8")
theme=(docs/".vitepress/theme/index.ts").read_text(encoding="utf8")
dash=(docs/".vitepress/theme/components/LearningDashboard.vue").read_text(encoding="utf8")
backup=(docs/".vitepress/theme/components/LearningBackup.vue").read_text(encoding="utf8")
backends=(docs/".vitepress/theme/data/learning-backup.ts").read_text(encoding="utf8")
page=(docs/"dashboard.md").read_text(encoding="utf8")
for token in (
  "--nj-radius-lg","--nj-shadow","--vp-c-brand-1",
  ".vp-doc .custom-block.details",".vp-doc table",".vp-doc .nj-journey-card",
  ".VPNavBar","@media (max-width: 768px)","prefers-reduced-motion"
):
  assert token in css, "Global design token missing: "+token
assert "local" in config and "search" in config, "Retain local site search"
assert "app.component('LearningBackup', LearningBackup)" in theme
assert "<LearningDashboard />" in page and "<LearningBackup />" in page
assert "備份與還原" in page
assert dash.index('class="ld-next-grid"') < dash.index('class="ld-kpis"'), "Next action must appear first"
assert "modules.length" in dash, "Module count must be dynamic"
assert "moduleIcon(item.id)" in dash, "Module icons must use stable IDs"
assert "new-joiner-paper[135]-company" in backends
assert "window.localStorage" in backup
assert "parseLearningBackup" in backup and "restoreLearningBackup" in backup
assert "prepared.value = null" in backup and "overwrite.value = false" in backup
assert "type=\"checkbox\"" in backup and "確認還原" in backup
assert "new-joiner-paper1-mock-v1" in backends
assert "nj-90-day-plan-progress-v1" in backends
assert "BACKUP_VERSION = 1" in backends
html=(docs/".vitepress/dist/dashboard.html").read_text(encoding="utf8")
assert "備份我的學習進度" in html, "Backup UI did not build into public Dashboard"
assert "下一項" in html or "現在先完成" in html
assert "New Joiner Kit" in html
print("Verified global UI and Dashboard: accessible theme, next-action first, dynamic modules, explicit private backup/restore.")
