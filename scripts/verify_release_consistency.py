#!/usr/bin/env python3
"""Ensure the V1.0.1 public release is coherent and does not reset learner data."""
from pathlib import Path
import json
import re

root=Path(".")
version="V1.0.1"
package=json.loads((root/"package.json").read_text(encoding="utf-8"))
assert version == "V"+package["version"], "Package version and public release differ"
assert not (root/"index.html").exists(), "Retired single-page prototype is still in root"
assert (root/"docs/.vitepress/dist/index.html").exists(), "VitePress home not built"
assert (root/"docs/.vitepress/dist/dashboard.html").exists(), "VitePress Dashboard not built"
assert (root/"docs/.vitepress/dist/start.html").exists(), "VitePress START HERE not built"

config=(root/"docs/.vitepress/config.mts").read_text(encoding="utf-8")
home=(root/"docs/index.md").read_text(encoding="utf-8")
readme=(root/"README.md").read_text(encoding="utf-8")
start=(root/"docs/start.md").read_text(encoding="utf-8")
dashboard=(root/"docs/dashboard.md").read_text(encoding="utf-8")
assert "title: 'New Joiner Kit'" in config, "Product name must remain consistent without exposing the release label"
assert version in readme and version in (root/"CHANGELOG.md").read_text(encoding="utf-8")
assert all(version not in page for page in (home,start,dashboard)), "Release metadata must remain off public learning screens"
assert "lastUpdated: false" in config, "Public pages should not show editor update timestamps"

for doc in (root/"docs").rglob("*.md"):
    content=doc.read_text(encoding="utf-8")
    assert not re.search(r"V0\.1|V1\.0(?!\.\d)",content),f"Outdated version label: {doc}"
# START HERE must match the first four items in the canonical Week 1 roadmap.
first=start.split("## 入職第一週",1)[1].split("## 第二週以後",1)[0]
tasks=re.findall(r"^- \[ \] \*\*任務(\d)｜",first,re.M)
assert tasks==["1","2","3","4"],f"Week 1 must be exactly four introductory tasks, found {tasks}"
assert "不會同步到 Dashboard" in start
assert "本頁的52項勾選才會同步至 Dashboard" in (root/"docs/90-day-plan.md").read_text(encoding="utf-8")

roadmap=(root/"docs/.vitepress/theme/data/90-day-plan.ts").read_text(encoding="utf-8")
ids=re.findall(r'"id": "(w\d+t\d+)"',roadmap)
expected=[f"w{w}t{task}" for w in range(1,14) for task in range(1,5)]
assert ids==expected, "Original 52 task IDs and order must remain unchanged"
assert "nj-90-day-plan-progress-v1" in (root/"docs/.vitepress/theme/components/Onboarding90Day.vue").read_text(encoding="utf-8"), "Do not change original learner storage key"
assert "Math.floor((Math.max(1,todayDay)-1)/7)" not in (root/"docs/.vitepress/theme/data/learning-dashboard.ts").read_text(encoding="utf-8"), "Do not calculate weeks by 7-day shortcuts"

print("Release V1.0.1 verified internally: public pages hide release labels, original Week 1 and 52 task IDs preserved.")
