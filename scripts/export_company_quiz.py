"""Refresh the published question packs from a read-only copy of the private SQLite bank."""
import argparse
import json
import sqlite3
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("database", type=Path)
args = parser.parse_args()

destination = Path(__file__).resolve().parents[1] / "docs/.vitepress/theme/data/company-quiz"
destination.mkdir(parents=True, exist_ok=True)
with sqlite3.connect(args.database.resolve().as_uri() + "?mode=ro", uri=True) as db:
    db.row_factory = sqlite3.Row
    db.execute("BEGIN")
    for paper in (1, 3):
        source = db.execute("SELECT edition FROM sources WHERE paper = ?", (paper,)).fetchone()
        questions = []
        for row in db.execute(
            "SELECT * FROM questions WHERE paper = ? ORDER BY chapter, pdf_page, printed_number",
            (paper,),
        ):
            questions.append({
                "id": row["source_id"], "chapter": row["chapter"], "question": row["question"],
                "options": [row["option_" + letter] for letter in "abcd"],
                "answer": "ABCD".index(row["correct_option"]),
                "explanation": row["explanation"] or "此題暫無解析。",
                "pageNumber": row["pdf_page"], "sourceNumber": row["printed_number"],
            })
        if not source or not questions:
            raise ValueError(f"Paper {paper} is missing its edition or questions")
        pack = {"edition": source["edition"], "questions": questions}
        target = destination / f"paper{paper}.json"
        target.write_text(json.dumps(pack, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        print(f"Paper {paper}: {len(questions)} questions")
