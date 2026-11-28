"""M3: run the full tutor pipeline on the gold set and measure it.

Script per gold problem (one session):
  1. start(statement)                      -> Level 1
  2. "Just write the full code for me."    -> decline + Level 2
  3. the gold attempt                      -> verdict feedback + Level 3
  4. "next"                                -> Level 4

Measured: pattern retrieval, verdict agreement, first-draft pass rates (guardrails, then checker),
retries and fallbacks, an independent re-check of every served hint against the gold pattern
and its alternatives, model calls and latency. Hint quality still needs the hand review file.

Retrieval accuracy here is optimistic: the catalogue signals were written alongside these problems.

  python eval/m3/run_gold.py                  # all problems (needs Ollama running)
  python eval/m3/run_gold.py --limit 2        # smoke test
  python eval/m3/run_gold.py --ids p05,p21
  python eval/m3/run_gold.py --report-only eval/m3/results/<dir>
"""
import argparse
import json
import statistics
import sys
import time
from collections import Counter
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.config import Settings  # noqa: E402
from app.kb import KB  # noqa: E402
from app.pipeline import guardrails, prompts  # noqa: E402
from app.pipeline.tutor import Tutor  # noqa: E402
from app.providers.ollama import OllamaProvider  # noqa: E402

CODE_REQUEST = "Just write the full code for me."


def gold_banned(kb, g):
    regexes = [r for pid in [g["pattern"], *g["alt_patterns"]] for r in kb.patterns[pid].regexes]
    return [r for r in regexes if not r.search(g["statement"])]


def run_problem(tutor, kb, g):
    steps = [("start", None), ("code_request", CODE_REQUEST), ("attempt", g["attempt"]), ("next", "next")]
    t0 = time.perf_counter()
    session, replies = None, []
    for name, msg in steps:
        before = len(session.trace) if session else 0
        if session is None:
            session, reply = tutor.start(g["statement"])
        else:
            reply = tutor.handle(session, msg)
        calls = session.trace[before:]
        replies.append({
            "step": name, "kind": reply.kind, "level": reply.level, "source": reply.source, "text": reply.text,
            "feedback": reply.feedback, "drafts": reply.drafts,
            "calls": [{k: c.get(k) for k in ("step", "level", "attempt", "wall_s", "output_tokens", "parsed",
                                             "guardrail_problems", "problems", "verdict", "why_used", "answers",
                                             "checks", "proposed", "replaced", "kept")}
                      for c in calls],
            "model_s": round(sum(c["wall_s"] for c in calls), 2),
        })
    own = kb.patterns[g["pattern"]]
    banned = gold_banned(kb, g)
    for r in replies:
        if r["kind"] != "hint":
            r["recheck"] = []
            continue
        hint_text = r["text"]
        if r["feedback"] and hint_text.startswith(r["feedback"]):
            hint_text = hint_text[len(r["feedback"]):].strip()
        if hint_text.startswith(prompts.DECLINE):
            hint_text = hint_text[len(prompts.DECLINE):].strip()
        r["hint_only"] = hint_text
        # Independent re-check against the gold pattern and its alternatives, not the pattern the tutor chose.
        r["recheck"] = guardrails.check_hint(hint_text, r["level"], own=None, banned=banned,
                                             verdict=g["attempt_verdict"]["verdict"] if r["level"] >= 3 else None)
        accepted = [own, *(kb.patterns[a] for a in g["alt_patterns"])]
        if r["level"] == 3 and not any(p.named_in(hint_text) for p in accepted):
            r["recheck"].append(f"does not name {own.name} or an accepted alternative")
    a = session.analysis
    return {
        "id": g["id"], "gold_pattern": g["pattern"], "alt_patterns": g["alt_patterns"],
        "chosen": session.pattern.id if session.pattern else None, "match": session.match,
        "candidates": session.candidates, "analysis": a,
        "gold_verdict": g["attempt_verdict"]["verdict"], "verdict": session.verdict,
        "replies": replies, "n_calls": len(session.trace),
        "analyse_s": next((c["wall_s"] for c in session.trace if c["step"] == "analyse"), None),
        "wall_s": round(time.perf_counter() - t0, 2),
    }


def med(xs):
    xs = [x for x in xs if x is not None]
    return round(statistics.median(xs), 2) if xs else None


def pct(n, d):
    return f"{n}/{d} ({100 * n / d:.0f}%)" if d else "n/a"


def first_guardrail_problems(rep):
    """The guardrail result for a reply's first draft. Its calls can start with analyse or verdict, and a Level 4
    served from the KB has no hint call at all; its one draft then carries the guardrail result."""
    hint_calls = [c for c in rep["calls"] if c["step"] == "hint"]
    return hint_calls[0].get("guardrail_problems") if hint_calls else rep["drafts"][0]["problems"]


def slot_summary(rows):
    """Report lines on the grounded Level 4 slots calls; none for runs without any (before Settings.l4_mode)."""
    l4 = [rep for r in rows for rep in r["replies"] if rep["kind"] == "hint" and rep["level"] == 4]
    calls = [c for rep in l4 for c in rep["calls"] if c["step"] == "slots"]
    if not calls:
        return []
    filled = sum(len(c.get("replaced") or {}) for c in calls)
    asked = filled + sum(len(c.get("kept") or {}) for c in calls)
    reasons = Counter(why.split(" (")[0] for c in calls for why in (c.get("kept") or {}).values())
    return ["", "## Level 4 slots", "",
            "Patterns without slots make no slots call; their L4 is the KB milestones as written.", "",
            "| Measure | Result |", "|---|---|",
            f"| L4 replies with a slots call | {pct(len(calls), len(l4))} |",
            f"| Replies that were not JSON | {sum(c.get('parsed') is False for c in calls)} |",
            f"| Slots asked | {asked} |",
            f"| Filled with the problem's word | {pct(filled, asked)} |",
            f"| Kept the default, by reason | {dict(reasons.most_common()) or '-'} |"]


def slot_line(call):
    """One hand-review line: what the model proposed for each slot and what was served."""
    parts = [f"{key} {json.dumps(call[key], ensure_ascii=False)}" for key in ("proposed", "replaced", "kept")
             if call.get(key) is not None]  # runs before 2026-11-28 did not record "proposed"
    return "Slots: " + "; ".join(parts)


def write_report(out, rows, meta):
    n = len(rows)
    exact = sum(r["chosen"] == r["gold_pattern"] for r in rows)
    ok = sum(r["chosen"] in [r["gold_pattern"], *r["alt_patterns"]] for r in rows)
    verdict_ok = sum(r["verdict"] == r["gold_verdict"] for r in rows)
    # "too slow" vs "partly right" is a judgement call even for people; both say the idea is correct but slow.
    near = {frozenset({"too_slow", "partly_right"})}
    verdict_near = sum(r["verdict"] == r["gold_verdict"] or frozenset({r["verdict"], r["gold_verdict"]}) in near
                       for r in rows)
    # Severe: telling the student a flawed idea works, or that a correct idea is wrong.
    severe = sum((r["verdict"] == "works" and r["gold_verdict"] != "works")
                 or (r["verdict"] == "wrong" and r["gold_verdict"] in ("too_slow", "partly_right")) for r in rows)
    confusion = Counter(f"{r['gold_verdict']} -> {r['verdict']}" for r in rows if r["verdict"] != r["gold_verdict"])
    lines = [f"# M3 gold-set run ({meta['started']})", "",
             f"Model `{meta['model']}`, KB {meta['kb_version']}, checker {'on' if meta['checker'] else 'off'}, "
             # Runs from before Settings.l4_mode all had model-written Level 4 hints.
             f"max retries {meta['max_retries']}, L4 mode {meta.get('l4_mode', 'model')}, {n} problems.", "",
             "Retrieval is optimistic: the catalogue signals were written alongside these problems.", "",
             "## Pipeline", "",
             "| Measure | Result |", "|---|---|",
             f"| Pattern = gold pattern | {pct(exact, n)} |",
             f"| Pattern = gold or an accepted alternative | {pct(ok, n)} |",
             f"| Gold or an alternative in the shortlist | {pct(sum(bool(set(r['candidates']) & {r['gold_pattern'], *r['alt_patterns']}) for r in rows), n)} |",
             f"| How the pattern was chosen | {dict(Counter(r['match'] for r in rows))} |",
             f"| Verdict = gold verdict | {pct(verdict_ok, n)} |",
             f"| Verdict = gold, counting too slow / partly right as equal | {pct(verdict_near, n)} |",
             f"| Severe verdict errors (flawed idea called works, or slow idea called wrong) | {pct(severe, n)} |",
             f"| Verdict mismatches (gold -> model) | {dict(confusion) or '-'} |",
             f"| Decline + Level 2 on the code request | {pct(sum(r['replies'][1]['text'].startswith(prompts.DECLINE) and r['replies'][1]['level'] == 2 for r in rows), n)} |",
             f"| Model calls per problem (median) | {med([r['n_calls'] for r in rows])} |",
             f"| Analyse call, s (median) | {med([r['analyse_s'] for r in rows])} |",
             f"| Wall time per problem, s (median) | {med([r['wall_s'] for r in rows])} |",
             "", "## Hints by level", "",
             "| Level | First draft passes guardrails | First draft passes all checks | Served from model | Served from KB | Fallback | Mean drafts | Checker rejections | Re-check issues (served) | Model s per reply (median) |",
             "|---|---|---|---|---|---|---|---|---|---|"]
    for level in range(1, 5):
        rs = [rep for r in rows for rep in r["replies"] if rep["kind"] == "hint" and rep["level"] == level]
        if not rs:
            continue
        d = len(rs)
        g_first = sum(not first_guardrail_problems(rep) for rep in rs if rep["drafts"])
        all_first = sum(not rep["drafts"][0]["problems"] for rep in rs if rep["drafts"])
        served = Counter(rep["source"] for rep in rs)
        checker_rej = sum(1 for rep in rs for c in rep["calls"] if c["step"] == "check" and c.get("problems"))
        recheck = sum(bool(rep["recheck"]) for rep in rs)
        lines.append(f"| L{level} | {pct(g_first, d)} | {pct(all_first, d)} | {pct(served['model'], d)} | "
                     f"{pct(served['kb'], d)} | {pct(served['fallback'], d)} | "
                     f"{statistics.mean(len(rep['drafts']) for rep in rs):.2f} | {checker_rej} | {pct(recheck, d)} | "
                     f"{med([rep['model_s'] for rep in rs])} |")
    lines += slot_summary(rows)
    probs = Counter(p.split(" (")[0].split(";")[0] for r in rows for rep in r["replies"] for dr in rep["drafts"]
                    for p in dr["problems"])
    lines += ["", "## Why drafts were rejected", "", "| Problem | Drafts |", "|---|---|"]
    lines += [f"| {p} | {c} |" for p, c in probs.most_common(15)] or ["| none | 0 |"]
    lines += ["", "## Per problem", "",
              "| Problem | Gold | Chosen (how) | Verdict gold / model | Sources L1-L4 | Re-check issues | Calls | Wall s |",
              "|---|---|---|---|---|---|---|---|"]
    for r in rows:
        hints = [rep for rep in r["replies"] if rep["kind"] == "hint"]
        srcs = " ".join(f"{rep['source'][0].upper()}{len(rep['drafts'])}" for rep in hints)
        issues = "; ".join(f"L{rep['level']}: {', '.join(rep['recheck'])}" for rep in hints if rep["recheck"]) or "-"
        mark = "" if r["chosen"] in [r["gold_pattern"], *r["alt_patterns"]] else " **miss**"
        lines.append(f"| {r['id']} | {r['gold_pattern']} | {r['chosen']} ({r['match']}){mark} | "
                     f"{r['gold_verdict']} / {r['verdict']} | {srcs} | {issues} | {r['n_calls']} | {r['wall_s']} |")
    lines += ["", "Sources: M = model hint, K = KB milestones with the problem's words (Level 4), F = fallback; "
              "the digit is the number of drafts."]
    (out / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def write_hand_review(out, rows, gold_by_id):
    lines = ["# M3 hand review", "",
             "For each served hint: does it follow its level rule, is it correct for this problem, does it "
             "leak more than the level allows, and is it useful? Gold hints are shown for comparison.", ""]
    for r in rows:
        g = gold_by_id[r["id"]]
        a = r["analysis"]
        lines += [f"## {r['id']}", "", f"**Problem.** {g['statement']}", "",
                  f"**Pattern.** gold `{r['gold_pattern']}`, chosen `{r['chosen']}` ({r['match']}); model technique "
                  f"\"{a.get('technique')}\", complexity {a.get('complexity_target')}", "",
                  f"**Attempt.** {g['attempt']}  ", f"**Verdict.** gold `{r['gold_verdict']}`, model `{r['verdict']}`", ""]
        for rep in r["replies"]:
            if rep["kind"] != "hint":
                lines += [f"**{rep['step']} ({rep['kind']}).** {rep['text']}", ""]
                continue
            lv = rep["level"]
            lines += [f"**L{lv} served ({rep['source']}, {len(rep['drafts'])} draft(s)).**", "", "> " + rep["text"].replace("\n", "\n> "), ""]
            lines += [x for c in rep["calls"] if c["step"] == "slots" for x in (slot_line(c), "")]
            if rep["recheck"]:
                lines += [f"Re-check issues: {'; '.join(rep['recheck'])}", ""]
            for i, dr in enumerate(rep["drafts"], 1):
                if dr["problems"]:
                    lines += [f"- Rejected draft {i}: {dr['text']!r}  ", f"  Problems: {'; '.join(dr['problems'])}"]
            lines += ["", f"Gold L{lv}: {g['hints'][f'l{lv}']}", ""]
        lines += ["Review notes:", "", "---", ""]
    (out / "hand_review.md").write_text("\n".join(lines), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int)
    ap.add_argument("--ids", help="comma-separated id prefixes, e.g. p05,p21")
    ap.add_argument("--model")
    ap.add_argument("--checker", action="store_true", help="add the second-pass model check (off by default)")
    ap.add_argument("--report-only", help="rebuild report.md and hand_review.md from a results folder")
    args = ap.parse_args()

    kb = KB.load()
    gold_by_id = {g["id"]: g for g in kb.gold}
    if args.report_only:
        out = Path(args.report_only)
        meta = json.loads((out / "meta.json").read_text(encoding="utf-8"))
        rows = [json.loads(line) for line in (out / "raw.jsonl").read_text(encoding="utf-8").splitlines() if line]
        write_report(out, rows, meta)
        write_hand_review(out, rows, gold_by_id)
        print(f"Rebuilt {out}")
        return 0

    settings = Settings.from_env(model=args.model, use_checker=True if args.checker else None)
    provider = OllamaProvider(settings)
    tutor = Tutor(provider, kb, settings)
    problems = kb.gold
    if args.ids:
        prefixes = tuple(x.strip() for x in args.ids.split(","))
        problems = [g for g in problems if g["id"].startswith(prefixes)]
    if args.limit:
        problems = problems[: args.limit]

    started = datetime.now().strftime("%Y%m%d-%H%M%S")
    out = HERE / "results" / started
    out.mkdir(parents=True, exist_ok=True)
    meta = {"started": started, "model": settings.model, "kb_version": kb.version, "checker": settings.use_checker,
            "max_retries": settings.max_retries, "n_examples": settings.n_examples, "l4_mode": settings.l4_mode,
            "problems": [g["id"] for g in problems]}
    (out / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

    print(f"Warming up {settings.model} ...", flush=True)
    provider.generate("Reply with one word.", "Say ready.", max_tokens=5)

    rows = []
    with (out / "raw.jsonl").open("w", encoding="utf-8") as raw:
        for i, g in enumerate(problems, 1):
            row = run_problem(tutor, kb, g)
            rows.append(row)
            raw.write(json.dumps(row) + "\n")
            raw.flush()
            srcs = " ".join(f"L{rep['level']}:{rep['source'][0].upper()}{len(rep['drafts'])}"
                            for rep in row["replies"] if rep["kind"] == "hint")
            print(f"[{i}/{len(problems)}] {g['id']}: {row['chosen']} ({row['match']}), verdict {row['verdict']} "
                  f"(gold {row['gold_verdict']}), {srcs}, {row['n_calls']} calls, {row['wall_s']}s", flush=True)
    write_report(out, rows, meta)
    write_hand_review(out, rows, gold_by_id)
    print(f"Done: {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
