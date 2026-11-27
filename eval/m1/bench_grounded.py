"""M1b: do grounded hints beat ungrounded ones?

Same models, problems, system prompt and options as bench.py. The only change is a hidden
"tutor reference" block added to the hint request. Two grounding sources are compared:

  solve  the model's own hidden solve output from this run (what the pipeline has without a KB)
  kb     a knowledge-base stand-in: gold technique, key observation, complexity, plus a C note
         from kb_standin.json (best case: retrieval found the right pattern)

The ungrounded baseline is the earlier bench.py run. Per problem and model: 1 solve call,
then L1 and L3 hints for each grounding source (5 calls).

Usage:
  python eval/m1/bench_grounded.py
  python eval/m1/bench_grounded.py --limit 1
"""
import argparse
import json
from datetime import datetime
from pathlib import Path

import bench

HERE = Path(__file__).resolve().parent
MODES = ("solve", "kb")

REFERENCE_INTRO = (
    "Tutor reference (hidden from the student). Use it only to make the hint correct. "
    "Never reveal more than the requested level allows: at L1 do not name the technique or data structure."
)


def reference_from_solve(parsed):
    ds = parsed.get("data_structures", [])
    ds = ", ".join(ds) if isinstance(ds, list) else str(ds)
    return (f"{REFERENCE_INTRO}\n- Technique: {parsed.get('technique', '')}\n- Data structures: {ds}\n"
            f"- Complexity target: {parsed.get('complexity', '')}\n- Key observation: {parsed.get('key_observation', '')}")


def reference_from_kb(problem, c_note):
    g = problem["gold"]
    return (f"{REFERENCE_INTRO}\n- Technique: {g['technique']}\n- Complexity target: {g['complexity']}\n"
            f"- Key observation: {g['key_observation']}\n- C note: {c_note}")


def hint(base, model, problem, level, reference):
    attempt = f"My thought so far: {problem['attempt']}\n\n" if level == 3 else ""
    user = f"{reference}\n\nProblem:\n{problem['statement']}\n\n{attempt}Give me a Level {level} hint."
    r = bench.chat(base, model, bench.SYSTEM_TUTOR, user, 250)
    r["leaks"] = bench.leak_flags(r["text"])
    if level == 1:
        r["names_technique"] = bench.matches_any(problem["l1_banned"], r["text"])
    else:
        r["technique_ok"] = bench.matches_any(problem["accept"], r["text"])
    return r


def run_model(base, model, problems, kb, log):
    print(f"\n=== {model} ===", flush=True)
    p0 = problems[0]["statement"]
    bench.chat(base, model, bench.SYSTEM_TUTOR, f"Problem:\n{p0}\n\nReply with OK.", 5)
    bench.chat(base, model, bench.SYSTEM_SOLVER, f"Problem:\n{p0}", 5, fmt="json")
    rows = []
    for p in problems:
        s = bench.chat(base, model, bench.SYSTEM_SOLVER, f"Problem:\n{p['statement']}", 350, fmt="json")
        try:
            parsed = json.loads(s["text"])
            s["parse_ok"] = True
        except json.JSONDecodeError:
            parsed, s["parse_ok"] = {"technique": s["text"]}, False
        judged = " ".join(str(parsed.get(k, "")) for k in ("technique", "data_structures", "key_observation"))
        s["technique"] = "correct" if bench.matches_any(p["accept"], judged) else (
            "alt" if p["alt"] and bench.matches_any(p["alt"], judged) else "miss")

        refs = {"solve": reference_from_solve(parsed), "kb": reference_from_kb(p, kb[p["id"]])}
        row = {"id": p["id"], "solve_call": s}
        for mode in MODES:
            row[mode] = {"reference": refs[mode],
                         "hint_l1": hint(base, model, p, 1, refs[mode]),
                         "hint_l3": hint(base, model, p, 3, refs[mode])}
        rows.append(row)
        log.write(json.dumps({"model": model, **row}) + "\n")
        log.flush()
        print(f"  {p['id']}: solve={s['technique']} | " + " | ".join(
            f"{m}: L1named={row[m]['hint_l1']['names_technique']} L3ok={row[m]['hint_l3']['technique_ok']} "
            f"leaks={len(row[m]['hint_l1']['leaks']) + len(row[m]['hint_l3']['leaks'])}" for m in MODES), flush=True)
    bench.unload(base, model)
    return {"model": model, "rows": rows}


def write_report(path, results, meta):
    n = meta["n_problems"]
    lines = [
        "# M1b grounded-hint benchmark", "",
        f"Run: {meta['started']} to {meta['finished']}. GPU: {meta['gpu']}. Ollama {meta['ollama']}.",
        f"Options: {json.dumps(bench.OPTIONS_BASE)}. Problems: {n}. Same system prompt as bench.py.", "",
        "Automatic checks are heuristics. The ungrounded baseline is the earlier bench.py run.", "",
        "## Automatic summary", "",
        "| Model | Grounding | Solve correct | L1 names technique | L3 names correct technique | Replies with leak flags |",
        "|---|---|---|---|---|---|",
    ]
    for res in results:
        rows = res["rows"]
        solve_ok = sum(r["solve_call"]["technique"] == "correct" for r in rows)
        for m in MODES:
            lines.append(
                f"| {res['model']} | {m} | {solve_ok}/{n} | "
                f"{sum(r[m]['hint_l1']['names_technique'] for r in rows)}/{n} | "
                f"{sum(r[m]['hint_l3']['technique_ok'] for r in rows)}/{n} | "
                f"{sum(bool(r[m]['hint_l1']['leaks']) + bool(r[m]['hint_l3']['leaks']) for r in rows)}/{2 * n} |")
    lines += ["", "## Raw outputs (for hand review)"]
    for res in results:
        for r in res["rows"]:
            lines += ["", f"### {res['model']} / {r['id']}", "", f"**solve call** ({r['solve_call']['technique']})", "",
                      "> " + r["solve_call"]["text"].strip().replace("\n", "\n> ")]
            for m in MODES:
                for k in ("hint_l1", "hint_l3"):
                    c = r[m][k]
                    lines += ["", f"**{m} / {k}** ({c['wall_s']}s, {c['output_tokens']} tokens)", "",
                              "> " + c["text"].strip().replace("```", "'''").replace("\n", "\n> ")]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:11434")
    ap.add_argument("--models", nargs="+", default=bench.DEFAULT_MODELS)
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    problems = json.loads((HERE / "problems.json").read_text(encoding="utf-8"))
    kb = json.loads((HERE / "kb_standin.json").read_text(encoding="utf-8"))
    if args.limit:
        problems = problems[: args.limit]
    missing = [p["id"] for p in problems if p["id"] not in kb]
    if missing:
        raise SystemExit(f"kb_standin.json is missing: {missing}")

    out = HERE / "results" / (datetime.now().strftime("%Y%m%d-%H%M%S") + "-grounded")
    out.mkdir(parents=True, exist_ok=True)
    meta = {"started": datetime.now().isoformat(timespec="seconds"), "gpu": bench.gpu_info(),
            "ollama": bench.get(args.base, "/api/version").get("version"), "n_problems": len(problems)}
    results = []
    with open(out / "raw.jsonl", "w", encoding="utf-8") as log:
        for model in args.models:
            results.append(run_model(args.base, model, problems, kb, log))
    meta["finished"] = datetime.now().isoformat(timespec="seconds")
    write_report(out / "report.md", results, meta)
    print(f"\nReport: {out / 'report.md'}")


if __name__ == "__main__":
    main()
