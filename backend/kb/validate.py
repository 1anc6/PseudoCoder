"""Validate the knowledge base and the gold set, and optionally render a review document.

Standard library only.

  python backend/kb/validate.py                         # check, exit 1 on any error
  python backend/kb/validate.py --render docs/kb-review.md

The checks are structural and rule-based. They cannot tell whether content is correct;
that needs a human review of the rendered document.
"""
import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PATTERNS_FILE = ROOT / "backend" / "kb" / "patterns.json"
GOLD_FILE = ROOT / "eval" / "gold" / "gold_set.json"

# The KB is checked with the same code and milestone rules the tutor applies to model hints.
sys.path.insert(0, str(ROOT / "backend"))
from app.pipeline.guardrails import MILESTONE, code_hits  # noqa: E402
from app.pipeline.milestones import ALLOWED, MARKER, MAX_WORDS, render as render_templates  # noqa: E402

CATEGORIES = {
    "arrays-strings": "Arrays and strings",
    "search-sort": "Searching and sorting",
    "stacks-queues": "Stacks and queues",
    "linked-lists": "Linked lists",
    "trees-heaps": "Trees and heaps",
    "recursion": "Recursion",
    "dynamic-programming": "Dynamic programming",
    "greedy": "Greedy",
    "graphs": "Graphs",
    "strings": "String algorithms",
    "math-bits": "Math and bits",
}
PATTERN_FIELDS = {
    "id": str, "name": str, "category": str, "name_patterns": list, "signals": list, "not_when": list,
    "key_observation": str, "complexity": str, "data_structures": list, "pitfalls": list,
    "c_notes": list, "related": list, "milestones": list, "milestone_templates": list, "slots": dict,
}
GOLD_FIELDS = {
    "id": str, "pattern": str, "alt_patterns": list, "statement": str, "attempt": str,
    "attempt_verdict": dict, "c_note": str, "hints": dict,
}
VERDICTS = {"works", "partly_right", "too_slow", "wrong"}
MAX_HINT_WORDS = 100
KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")

def compile_all(patterns, where, errors):
    out = []
    for p in patterns:
        try:
            out.append(re.compile(p, re.I))
        except re.error as e:
            errors.append(f"{where}: bad regex {p!r}: {e}")
    return out


def names_in(text, regexes):
    return sorted({m.group(0) for r in regexes for m in [r.search(text)] if m})


def check_slots(p, where, errors):
    """The templates with their slot defaults must give back the milestones exactly: the verdict prompt, the
    fallback and this review read the milestones, while a grounded Level 4 is rendered from the templates."""
    templates, slots, milestones = p.get("milestone_templates", []), p.get("slots", {}), p.get("milestones", [])
    if not isinstance(templates, list) or not isinstance(slots, dict):
        return
    if not all(isinstance(t, str) for t in templates):
        errors.append(f"{where}: every milestone template must be a string")
        return
    if len(templates) != len(milestones):
        errors.append(f"{where}: {len(templates)} milestone_templates for {len(milestones)} milestones")
        return
    used = {m for t in templates for m in MARKER.findall(t)}
    for name in sorted(used - set(slots)):
        errors.append(f"{where}: template marker {{{name}}} has no slot")
    for name in sorted(set(slots) - used):
        errors.append(f"{where}: slot {name!r} is not used in any template")
    bad = False
    for name, default in slots.items():
        if not isinstance(default, str) or not 1 <= len(default.split()) <= MAX_WORDS:
            errors.append(f"{where}: slot {name!r} default must be 1 to {MAX_WORDS} words")
            bad = True
        elif not ALLOWED.fullmatch(default) or code_hits(default):
            errors.append(f"{where}: slot {name!r} default {default!r} has code characters")
    if bad or not used <= set(slots):
        return
    for t, m in zip(render_templates(templates, slots), milestones):
        if t != m:
            errors.append(f"{where}: template renders {t!r}, milestone is {m!r}")


def check_patterns(data, errors):
    pats = data.get("patterns", [])
    by_id = {}
    for i, p in enumerate(pats):
        where = f"pattern[{i}] {p.get('id', '?')}"
        for field, typ in PATTERN_FIELDS.items():
            if field not in p:
                errors.append(f"{where}: missing field '{field}'")
            elif not isinstance(p[field], typ):
                errors.append(f"{where}: '{field}' should be {typ.__name__}")
            elif typ in (str, list) and not p[field] and field != "related":
                errors.append(f"{where}: '{field}' is empty")
        extra = set(p) - set(PATTERN_FIELDS)
        if extra:
            errors.append(f"{where}: unknown fields {sorted(extra)}")
        pid = p.get("id", "")
        if not KEBAB.match(pid):
            errors.append(f"{where}: id must be kebab-case")
        if pid in by_id:
            errors.append(f"{where}: duplicate id")
        by_id[pid] = p
        if p.get("category") not in CATEGORIES:
            errors.append(f"{where}: unknown category {p.get('category')!r}")
        regexes = compile_all(p.get("name_patterns", []), where, errors)
        p["_regexes"] = regexes
        if regexes and not names_in(p.get("name", ""), regexes):
            errors.append(f"{where}: its own name {p.get('name')!r} does not match its name_patterns")
        if not 1 <= len(p.get("milestones", [])) <= 3:
            errors.append(f"{where}: needs 1 to 3 milestones")
        check_slots(p, where, errors)
        for field in ("name", "key_observation", "complexity", "signals", "not_when", "data_structures",
                      "pitfalls", "c_notes", "milestones"):
            values = p.get(field, [])
            for text in ([values] if isinstance(values, str) else values):
                hits = code_hits(text)
                if hits:
                    errors.append(f"{where}: code-like text in {field} ({', '.join(hits)}): {text[:60]!r}")
    for p in pats:
        for r in p.get("related", []):
            if r not in by_id:
                errors.append(f"pattern {p['id']}: related id {r!r} does not exist")
            if r == p.get("id"):
                errors.append(f"pattern {p['id']}: relates to itself")
    return by_id


def check_gold(data, by_id, errors, warnings):
    probs = data.get("problems", [])
    seen = set()
    for i, g in enumerate(probs):
        where = f"gold[{i}] {g.get('id', '?')}"
        for field, typ in GOLD_FIELDS.items():
            if field not in g:
                errors.append(f"{where}: missing field '{field}'")
            elif not isinstance(g[field], typ):
                errors.append(f"{where}: '{field}' should be {typ.__name__}")
        gid = g.get("id", "")
        if gid in seen:
            errors.append(f"{where}: duplicate id")
        seen.add(gid)
        pid = g.get("pattern")
        if pid not in by_id:
            errors.append(f"{where}: pattern {pid!r} does not exist")
            continue
        alts = g.get("alt_patterns", [])
        for a in alts:
            if a not in by_id:
                errors.append(f"{where}: alt pattern {a!r} does not exist")
            if a == pid:
                errors.append(f"{where}: alt pattern repeats the main pattern")
        v = g.get("attempt_verdict", {})
        if v.get("verdict") not in VERDICTS:
            errors.append(f"{where}: attempt_verdict.verdict must be one of {sorted(VERDICTS)}")
        if not v.get("why"):
            errors.append(f"{where}: attempt_verdict.why is empty")

        hints = g.get("hints", {})
        for lvl in ("l1", "l2", "l3", "l4"):
            if not hints.get(lvl):
                errors.append(f"{where}: missing hint {lvl}")
        if any(not hints.get(lvl) for lvl in ("l1", "l2", "l3", "l4")):
            continue

        own = by_id[pid]["_regexes"]
        banned = own + [r for a in alts if a in by_id for r in by_id[a]["_regexes"]]
        for lvl in ("l1", "l2"):
            hit = names_in(hints[lvl], banned)
            if hit:
                errors.append(f"{where}: {lvl} names the technique ({', '.join(hit)})")
        if not names_in(hints["l3"], own):
            errors.append(f"{where}: l3 does not name the pattern '{by_id[pid]['name']}'")
        steps = [int(n) for n in MILESTONE.findall(hints["l4"])]
        if not steps or len(steps) > 3 or steps != list(range(1, len(steps) + 1)):
            errors.append(f"{where}: l4 must have 1 to 3 milestones numbered 1., 2., 3. (found {steps})")
        if not hints["l1"].rstrip().endswith("?"):
            warnings.append(f"{where}: l1 does not end with a question")
        for lvl, text in list(hints.items()) + [("c_note", g.get("c_note", ""))]:
            hits = code_hits(text)
            if hits:
                errors.append(f"{where}: code-like text in {lvl} ({', '.join(hits)})")
            words = len(text.split())
            if lvl != "c_note" and words > MAX_HINT_WORDS:
                errors.append(f"{where}: {lvl} has {words} words (max {MAX_HINT_WORDS})")
    covered = Counter(g.get("pattern") for g in probs)
    for pid in by_id:
        if not covered[pid]:
            errors.append(f"pattern {pid}: no gold problem uses it")
    return probs


def slot_rows(p):
    """Review rows for what a grounded L4 hint fills in: each slot should name a thing in the problem, never a
    role in the solution (a "value" slot drew "maximum total value" in M3 run 20261128-004001)."""
    if not p["slots"]:
        return ["| L4 slots | none: L4 serves the milestones as written |"]
    templates = "<br>".join(f"`{t}`" for t in p["milestone_templates"])
    slots = ", ".join(f"`{{{name}}}` = {default}" for name, default in p["slots"].items())
    return [f"| L4 milestone templates | {templates} |", f"| L4 slots (default) | {slots} |"]


def render(path, pats, gold, by_id):
    by_pattern = {}
    for g in gold["problems"]:
        by_pattern.setdefault(g["pattern"], []).append(g)
    lines = [
        "# Knowledge base review",
        "",
        f"Generated by `backend/kb/validate.py` from `backend/kb/patterns.json` (v{pats['version']}) and "
        f"`eval/gold/gold_set.json` (v{gold['version']}). Do not edit this file; edit the JSON and re-render.",
        "",
        "What to check: is each fact true, is each C note correct, does each gold hint follow its level "
        "(L1 orient, L2 key observation, L3 technique and why, L4 at most 3 milestones), does each L4 slot name "
        "a thing in the problem rather than a role in the solution, and is anything missing from your course. "
        "The validator already checked structure, code-free text, level naming and that the slot defaults give "
        "back the milestones.",
        "",
        "## Contents",
        "",
        "| Category | Patterns |",
        "|---|---|",
    ]
    cats = {}
    for p in pats["patterns"]:
        cats.setdefault(p["category"], []).append(p)
    for c, ps in cats.items():
        lines.append(f"| {CATEGORIES[c]} | " + ", ".join(p["name"] for p in ps) + " |")
    for c, ps in cats.items():
        lines += ["", f"## {CATEGORIES[c]}"]
        for p in ps:
            lines += ["", f"### {p['name']} (`{p['id']}`)", "",
                      f"**Key observation:** {p['key_observation']}", "",
                      f"**Complexity:** {p['complexity']}", "",
                      "| Field | Content |", "|---|---|"]
            for field, label in (("signals", "Signals"), ("not_when", "Not when"), ("data_structures", "Data structures"),
                                 ("pitfalls", "Pitfalls"), ("c_notes", "C notes"), ("milestones", "Milestones (hidden L4 reference)"),
                                 ("related", "Related")):
                val = "<br>".join(p[field]) if p[field] else "-"
                lines.append(f"| {label} | {val} |")
            lines += slot_rows(p)
            lines.append(f"| Name patterns (guardrails) | {', '.join('`' + x.replace('|', '&#124;') + '`' for x in p['name_patterns'])} |")
            for g in by_pattern.get(p["id"], []):
                v = g["attempt_verdict"]
                alt = f" Also acceptable: {', '.join(by_id[a]['name'] for a in g['alt_patterns'])}." if g["alt_patterns"] else ""
                lines += ["", f"#### Gold problem `{g['id']}`", "",
                          f"> {g['statement']}", "",
                          f"Student attempt: *{g['attempt']}* Verdict: **{v['verdict'].replace('_', ' ')}**. {v['why']}{alt}", "",
                          f"- **L1:** {g['hints']['l1']}",
                          f"- **L2:** {g['hints']['l2']}",
                          f"- **L3:** {g['hints']['l3']}",
                          f"- **L4:** {g['hints']['l4']}"]
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--render", help="write a Markdown review document to this path")
    args = ap.parse_args()

    errors, warnings = [], []
    pats = json.loads(PATTERNS_FILE.read_text(encoding="utf-8"))
    gold = json.loads(GOLD_FILE.read_text(encoding="utf-8"))
    by_id = check_patterns(pats, errors)
    probs = check_gold(gold, by_id, errors, warnings)

    for w in warnings:
        print(f"warning: {w}")
    for e in errors:
        print(f"ERROR: {e}")
    print(f"\n{len(by_id)} patterns, {len(probs)} gold problems, "
          f"{len(set(g.get('pattern') for g in probs))} patterns covered: "
          f"{len(errors)} errors, {len(warnings)} warnings")
    if args.render and not errors:
        out = Path(args.render)
        if not out.is_absolute():
            out = ROOT / out
        render(out, pats, gold, by_id)
        print(f"Rendered {out}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
