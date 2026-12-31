#!/usr/bin/env python3
"""Verify current business stage-03 architecture: formal SOP, optional support and simulator."""
from pathlib import Path
import re

docs=Path("docs")
theme=(docs/".vitepress/theme/index.ts").read_text(encoding="utf-8")
first=(docs/"workflow.md").read_text(encoding="utf-8")
case=(docs/"first-case-playbook.md").read_text(encoding="utf-8")
sim=(docs/"first-client-simulation.md").read_text(encoding="utf-8")
flow=(docs/".vitepress/theme/components/BusinessPracticeFlow.vue").read_text(encoding="utf-8")
client=(docs/".vitepress/theme/components/FirstClientSimulator.vue").read_text(encoding="utf-8")
index=(docs/"index.md").read_text(encoding="utf-8")
sidebar=(docs/".vitepress/config.mts").read_text(encoding="utf-8")

assert "<FirstPolicyFlow />" in first, "Official first-case SOP entry is missing"
assert "<FirstClientSimulator />" in sim
assert '<BusinessPracticeFlow kind="simulation" />' in sim
assert "app.component('BusinessPracticeFlow', BusinessPracticeFlow)" in theme
# Optional arrival/bank support was intentionally separated from the formal SOP.
assert "首單實戰支援｜按個案需要" in case
assert "先看 [第一張保單 SOP](/workflow)" in case
assert "開戶不是所有投保個案的必要條件" in case
case_ids=re.findall(r"\{#case-step-(\d{2})\}",case)
assert sorted(case_ids)==[f"{i:02d}" for i in range(1,11)], "Optional-case guidance must retain ten identifiable sections"
assert case.count(":::: details ")==11, "Ten case sections and optional training remain foldable"
assert len(re.findall(r"^- \[ \]",case,re.M))==22, "Original 22 safety/operations checklist items must remain"

for anchor in ("simulation-exercise","simulation-score-guide","simulation-next"):
    assert "{#"+anchor+"}" in sim, "Missing simulation anchor: "+anchor
    assert "anchor: '"+anchor+"'" in flow, "Missing simulation navigation: "+anchor
assert sim.count(":::: details ")==4,"Four optional simulation references must remain folded"
assert "nj-first-client-simulator-v1" in client,"Simulation progress key must stay stable"
for token in ("trainingScenarios","outcome = computed","copySummary","sim-roadmap","sim-case-details","currentIndex","answers.value"):
    assert token in client,"Simulator capability lost: "+token
assert "grid-template-columns:1fr" in client
assert "max-width:640px" in flow
assert 'href="/first-case-playbook"' in index
assert 'href="/first-client-simulation"' in index
for link in ("/workflow","/first-case-playbook","/first-client-simulation"):
    assert "link: '"+link+"'" in sidebar

for page in ("workflow.html","first-case-playbook.html","first-client-simulation.html"):
    html=(docs/".vitepress/dist"/page).read_text(encoding="utf-8")
    if page=="workflow.html":
        assert "sop-flow__phases" in html
    elif page=="first-case-playbook.html":
        assert len(re.findall(r"<details\b",html))>=11
        assert 'id="case-step-01"' in html and 'id="case-step-10"' in html
    else:
        assert 'id="simulation-exercise"' in html
        assert 'id="simulation-score-guide"' in html

print("Verified stage 03: formal SOP, optional ten-section support, 22 checkboxes and interactive simulation.")
