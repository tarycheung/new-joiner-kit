#!/usr/bin/env python3
"""Check every Markdown checklist item is an actual rendered checkbox."""
from pathlib import Path
import re
import sys

source_root = Path("docs")
output_root = source_root / ".vitepress" / "dist"
marker_pattern = re.compile(r"^\s*[-*+]\s+\[[ xX]\](?=\s|$)", re.M)
checkbox_pattern = re.compile(r'class="nj-task-checkbox"')
failures = []
verified = []

for source in sorted(source_root.rglob("*.md")):
    if ".vitepress" in source.parts:
        continue
    text = source.read_text(encoding="utf-8")
    expected = len(marker_pattern.findall(text))
    if not expected:
        continue
    rel = source.relative_to(source_root)
    html = output_root / rel.with_suffix(".html")
    if rel.name == "index.md":
        html = output_root / rel.parent / "index.html"
    if not html.exists():
        failures.append(f"{rel}: HTML missing: {html}")
        continue
    rendered = html.read_text(encoding="utf-8")
    actual = len(checkbox_pattern.findall(rendered))
    print(f"{rel}: source={expected}, rendered={actual}")
    verified.append((rel, expected, actual))
    if actual != expected:
        failures.append(f"{rel}: expected {expected} rendered checkboxes, got {actual}")

assert any(str(rel) == "workflow.md" and n > 0 and n == actual for rel, n, actual in verified), "Workflow checklists were not fully rendered"
if failures:
    print("\nChecklist rendering errors:", file=sys.stderr)
    print("\n".join(failures), file=sys.stderr)
    sys.exit(1)
print(f"Verified {sum(n for _, n, _ in verified)} checkboxes across {len(verified)} pages.")
