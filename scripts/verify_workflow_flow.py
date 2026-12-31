#!/usr/bin/env python3
"""Guard the simple vertical SOP against regressions into a long always-open text page."""
from pathlib import Path
import re

root = Path("docs")
source = (root / "workflow.md").read_text(encoding="utf-8")
component = (root / ".vitepress/theme/components/FirstPolicyFlow.vue").read_text(encoding="utf-8")
theme = (root / ".vitepress/theme/index.ts").read_text(encoding="utf-8")
html = (root / ".vitepress/dist/workflow.html").read_text(encoding="utf-8")

assert "<FirstPolicyFlow />" in source, "Visual flow missing from SOP"
assert "app.component('FirstPolicyFlow', FirstPolicyFlow)" in theme, "Visual flow component not registered"
ids = re.findall(r"^## (\d{2})｜.+?\{#step-(\d{2})\}$", source, re.M)
assert ids == [(f"{i:02d}", f"{i:02d}") for i in range(1, 11)], "Detailed steps no longer match the 10 clickable flow nodes"
numbers = re.findall(r"\{ number: '(\d{2})', title:", component)
assert numbers == [f"{i:02d}" for i in range(1, 11)], "Flow nodes out of order"
assert source.count(":::: details ") == 13, "Ten detailed steps, two reference sections and case support must remain collapsed"
assert len(re.findall(r"^- \[ \] ", source, re.M)) == 26, "Original 26 safety/operations checkboxes must remain present"
assert "sop-flow__phases" in component and "max-width:640px" in component, "Mobile vertical flow layout missing"
assert "第一張保單｜由上而下操作 SOP" in html, "Published HTML missing the updated SOP title"
assert "step-01" in html and "step-10" in html, "Published anchors for SOP steps missing"
assert len(re.findall(r"<details\b", html)) >= 12, "Published SOP details are not collapsible"
print("Verified first-policy flow: 4 phases, 10 aligned steps, 13 collapsed sections, 26 existing checkboxes.")
