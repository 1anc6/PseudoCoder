"""Cheap component probes: run one pipeline step on every gold problem to compare variants,
without paying for a full session per problem.

  python eval/m3/probe.py verdict      # attempt judge, each verdict_mode, gold pattern as reference
  python eval/m3/probe.py retrieval    # analyse + decide: shortlist recall, top-1, decided

Results go to eval/m3/results/probe-<step>-<time>.json, and a summary is printed.
"""
import argparse
import json
import sys
from collections import Counter
from dataclasses import replace
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "backend"))

from app.config import Settings  # noqa: E402
from app.kb import KB  # noqa: E402
from app.pipeline.tutor import Session, Tutor  # noqa: E402
from app.providers.ollama import OllamaProvider  # noqa: E402

SEVERE = lambda gold, got: (got == "works" and gold != "works") or (got == "wrong" and gold in ("too_slow", "partly_right"))  # noqa: E731


def probe_verdict(provider, kb, settings, problems):
    out = {}
    for mode in ("labels", "split"):
        tutor = Tutor(provider, kb, replace(settings, verdict_mode=mode))
        rows = []
        for g in problems:
            s = Session(problem=g["statement"], pattern=kb.patterns[g["pattern"]], attempt=g["attempt"])
            s.banned = [r for r in s.pattern.regexes if not r.search(s.problem)]
            tutor._judge(s)
            call = s.trace[-1]
            rows.append({"id": g["id"], "gold": g["attempt_verdict"]["verdict"], "got": s.verdict,
                         "answers": call.get("answers"), "feedback": s.feedback, "wall_s": call["wall_s"]})
            print(f"  {mode:6} {g['id']}: gold {rows[-1]['gold']}, got {s.verdict}", flush=True)
        n = len(rows)
        exact = sum(r["got"] == r["gold"] for r in rows)
        near = sum(r["got"] == r["gold"] or {r["got"], r["gold"]} == {"too_slow", "partly_right"} for r in rows)
        severe = sum(SEVERE(r["gold"], r["got"]) for r in rows)
        out[mode] = {"exact": exact, "near": near, "severe": severe, "n": n,
                     "confusion": Counter(f"{r['gold']}->{r['got']}" for r in rows if r["got"] != r["gold"]),
                     "rows": rows}
    for mode, m in out.items():
        print(f"{mode}: exact {m['exact']}/{m['n']}, near {m['near']}/{m['n']}, severe {m['severe']}/{m['n']}, "
              f"mismatches {dict(m['confusion'])}")
    return out


def probe_retrieval(provider, kb, settings, problems):
    tutor = Tutor(provider, kb, settings)
    rows = []
    for g in problems:
        ok = {g["pattern"], *g["alt_patterns"]}
        s = Session(problem=g["statement"])
        tutor._analyse(s)
        _, picked = tutor._shortlist(s.analysis)
        row = {"id": g["id"], "gold": g["pattern"], "candidates": s.candidates, "top": picked[0] if picked else None,
               "chosen": s.pattern.id if s.pattern else None, "match": s.match,
               "recall": bool(ok & set(s.candidates)), "top_ok": (picked[0] in ok) if picked else False,
               "chosen_ok": bool(s.pattern and s.pattern.id in ok), "chosen_exact": bool(s.pattern and s.pattern.id == g["pattern"]),
               "wall_s": round(sum(c["wall_s"] for c in s.trace), 2)}
        rows.append(row)
        print(f"  {g['id']}: gold {g['pattern']}, shortlist {s.candidates}, top {row['top']}, chosen {row['chosen']}",
              flush=True)
    n = len(rows)
    summary = {k: sum(r[k] for r in rows) for k in ("recall", "top_ok", "chosen_ok", "chosen_exact")}
    summary["decide_fixed"] = sum(r["chosen_ok"] and not r["top_ok"] for r in rows)
    summary["decide_broke"] = sum(r["top_ok"] and not r["chosen_ok"] for r in rows)
    print(f"shortlist recall {summary['recall']}/{n}, top-1 ok {summary['top_ok']}/{n}, decided ok "
          f"{summary['chosen_ok']}/{n} (exact {summary['chosen_exact']}/{n}); decide fixed {summary['decide_fixed']}, "
          f"broke {summary['decide_broke']}")
    return {"summary": summary, "n": n, "rows": rows}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("step", choices=["verdict", "retrieval"])
    ap.add_argument("--limit", type=int)
    args = ap.parse_args()
    kb = KB.load()
    settings = Settings.from_env()
    provider = OllamaProvider(settings)
    problems = kb.gold[: args.limit] if args.limit else kb.gold
    provider.generate("Reply with one word.", "Say ready.", max_tokens=5)
    result = (probe_verdict if args.step == "verdict" else probe_retrieval)(provider, kb, settings, problems)
    out = HERE / "results" / f"probe-{args.step}-{datetime.now().strftime('%Y%m%d-%H%M%S')}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, indent=1, default=dict), encoding="utf-8")
    print(f"Saved {out}")


if __name__ == "__main__":
    main()
