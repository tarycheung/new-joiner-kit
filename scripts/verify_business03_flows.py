#!/usr/bin/env python3
"""Check that all three first-policy training pages share a vertical, compact UI without data loss."""
from pathlib import Path
import re

docs = Path("docs")
theme = (docs / ".vitepress/theme/index.ts").read_text(encoding="utf-8")
first = (docs / "workflow.md").read_text(encoding="utf-8")
case = (docs / "first-case-playbook.md").read_text(encoding="utf-8")
sim = (docs / "first-client-simulation.md").read_text(encoding="utf-8")
flow = (docs / ".vitepress/theme/components/BusinessPracticeFlow.vue").read_text(encoding="utf-8")
client = (docs / ".vitepress/theme/components/FirstClientSimulator.vue").read_text(encoding="utf-8")
index = (docs / "index.md").read_text(encoding="utf-8")
sidebar = (docs / ".vitepress/config.mts").read_text(encoding="utf-8")

assert "<FirstPolicyFlow />" in first
assert '[第一張保單 SOP](/workflow)' in case, 'Optional case guide must direct learners to the main SOP'
assert '<BusinessPracticeFlow kind="simulation" />' in sim
assert "app.component('BusinessPracticeFlow', BusinessPracticeFlow)" in theme

case_ids = re.findall(r"^### [^\n]*\{#case-step-(\d{2})\}$", case, re.M)
assert sorted(case_ids) == [f"{i:02d}" for i in range(1, 11)], "All 10 optional case support anchors must remain"
case_steps = re.findall(r"\{ number: '(\d{2})', title: '[^']+', check: '[^']+', anchor: '(case-step-\d{2})' \}",flow)
assert sorted(case_steps) == [(f"{i:02d}","case-step-"+f"{i:02d}") for i in range(1,11)],"Original flow source anchors changed"
assert case.count(":::: details ") == 11,"10 case details + 60-minute training must be folded"
assert len(re.findall(r"^- \[ \]", case,re.M)) == 22, "Original 22 case checkboxes must remain"

for anchor in ("simulation-exercise","simulation-score-guide","simulation-next"):
    assert "{#"+anchor+"}" in sim,"Simulation anchor missing "+anchor
    assert "anchor: '"+anchor+"'" in flow, "Simulation flow link missing "+anchor
assert sim.count(":::: details ") == 4, "Four optional simulation references must be folded"
assert "<FirstClientSimulator />" in sim,"Interactive simulator removed"
assert "nj-first-client-simulator-v1" in client, "Persisted simulation key must not change"
for token in ("trainingScenarios","outcome = computed","copySummary","sim-roadmap","sim-case-details","currentIndex","answers.value"):
    assert token in client,"Simulator capability lost: "+token
assert "grid-template-columns:1fr" in client,"Case selection must be a simple vertical list"
assert "max-width:640px" in flow,"Mobile-first flow CSS absent"
assert "href=\"/first-case-playbook\"" in index
assert "href=\"/first-client-simulation\"" in index
for link in ("/workflow","/first-case-playbook","/first-client-simulation"):
    assert "link: '"+link+"'" in sidebar

# The optional case page intentionally has no duplicate flow; SOP and simulator remain vertical.
for page in ("workflow.html","first-client-simulation.html"):
    html=(docs / ".vitepress/dist" / page).read_text(encoding="utf-8")
    assert "sop-flow__phases" in html, page+" missing rendered vertical flow"
case_html=(docs / ".vitepress/dist/first-case-playbook.html").read_text(encoding="utf-8")
assert len(re.findall(r"<details\b",case_html)) >= 11,"Rendered case guidance must be collapsible"
assert 'id="case-step-01"' in case_html and 'id="case-step-10"' in case_html
simulation_html=(docs / ".vitepress/dist/first-client-simulation.html").read_text(encoding="utf-8")
assert 'id="simulation-exercise"' in simulation_html
assert 'id="simulation-score-guide"' in simulation_html

print("Verified stage 03: SOP and virtual flow intact; 10 optional case anchors, 11 folded sections, 22 checkboxes and simulation progress preserved.")
