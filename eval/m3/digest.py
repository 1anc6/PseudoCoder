"""Compact view of the served hints of an M3 run, for hand review.

  python eval/m3/digest.py eval/m3/results/<run> 0 16
"""
import json
import sys

sys.stdout.reconfigure(encoding="utf-8")
path, start, end = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
rows = [json.loads(line) for line in open(f"{path}/raw.jsonl", encoding="utf-8")]
for r in rows[start:end]:
    print("=" * 20, r["id"], "| gold", r["gold_pattern"], "| chosen", r["chosen"],
          "| verdict", r["gold_verdict"], "->", r["verdict"])
    for rep in r["replies"]:
        t = rep.get("hint_only", rep["text"]).replace("\n", " ")
        fb = f" [FB: {rep['feedback']}]" if rep["feedback"] else ""
        print(f"L{rep['level']} {rep['source'][0].upper()}{len(rep['drafts'])}:{fb} {t}")
