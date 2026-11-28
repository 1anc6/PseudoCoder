"""Prompt text and builders for every model call in the pipeline (hint prompt v3).

Lessons from M1 that shape these prompts:
  - Ground hints in the knowledge base, not in the model's own analysis.
  - Give each level only what it needs to know, so an L1 hint cannot leak what it never saw.
  - Show only the rule for the requested level.
  - Do not quote phrases you want to avoid; naming a phrase in a rule primes the model to use it.
  - Small models copy few-shot examples, so examples rotate and come from unrelated problems.
"""

MAX_PROBLEM_CHARS = 2500

# ---------------------------------------------------------------- analyse (classify + solve)

ANALYSE_SYSTEM = """You analyse a programming problem for a tutor who teaches data structures and algorithms in C. Do not write code.

Return one JSON object with these keys, in this order:
"is_problem": true if the text is an algorithmic programming problem, false if it is anything else.
"topic": what the problem asks for, in one short sentence.
"constraints": the input limits that matter most, in one short phrase.
"complexity_target": the time complexity the limits allow, for example "O(n log n)".
"candidates": up to 3 ids from the catalogue that could solve the problem within its limits, best first; [] if none fits.
"technique": the standard technique an expert would use, in a few words.
"reason": one sentence on why the first candidate fits this problem."""


def analyse_user(catalogue, problem):
    return f"Catalogue of patterns (id: name. Use when ... Not when ...):\n{catalogue}\n\nProblem:\n{clip(problem)}"


# Shortlist, then decide: in the M3 baseline the model's catalogue pick and its own technique name agreed
# on all 4 retrieval misses, so agreement alone proves little. The decide call sees each candidate's key
# observation, complexity and "Not when" lines, which separate look-alike patterns better.
DECIDE_SYSTEM = """You choose the main technique for a programming problem from a few candidates.
For each candidate, check three things against the problem: does its key observation really apply to this problem, does its complexity fit the limits, and does any of its "Not when" lines match this problem? Then pick the candidate that passes best.
Return one JSON object: {"checks": "<one short line per candidate>", "pattern_id": "<one of the candidate ids>"}"""
TIEBREAK_SYSTEM = DECIDE_SYSTEM  # earlier name, kept for readers of the M3 baseline


def decide_user(problem, candidates):
    blocks = "\n".join(
        f"- {p.id}: {p.name}. Use when: {'; '.join(p.signals)}. Not when: {'; '.join(p.not_when)}. "
        f"Key observation: {p.key_observation} Complexity: {p.complexity}."
        for p in candidates
    )
    return f"Problem:\n{clip(problem)}\n\nCandidates:\n{blocks}"


tiebreak_user = decide_user


# ---------------------------------------------------------------- attempt verdict

# Two ways to ask for the verdict (Settings.verdict_mode), compared with eval/m3/probe.py:
#   labels: pick one of four labels (M3 baseline).
#   split:  yes/no questions mapped to a label in code (tutor.verdict_from). A first version that asked
#           "correct?" failed: the 8B model answered "no" for every correct but slow idea, so this one asks
#           about right answers on an infinitely fast computer, separately from rule breaks and time.
_VERDICT_WHY = ('"why": one or two short sentences, speaking to the student as "you", giving the main reason, using the '
                "problem's limits or a small example. Do not restate the verdict, do not name any technique, algorithm "
                "or data structure, do not describe the fix, and do not write code.")

VERDICT_LABELS_SYSTEM = f"""You judge a student's idea for a programming problem. The tutor reference describes one correct approach; a different idea can also be correct, so judge the student's idea on its own merits.

Return one JSON object with keys "verdict" and "why".
"verdict" is one of:
  "works": the idea is correct and fast enough for the limits.
  "partly_right": part of the idea is right, but something important is missing or wrong.
  "too_slow": the idea gives correct answers but cannot finish within the limits.
  "wrong": the idea gives wrong answers, breaks a rule of the problem, or does not solve it.
{_VERDICT_WHY}"""

VERDICT_SPLIT_SYSTEM = f"""You judge a student's idea for a programming problem. The tutor reference describes one correct approach; a different idea can also be correct, so judge the student's idea on its own merits.

Answer four questions about the student's idea, carried out carefully as described. Use "yes" or "no".
"right_answers": imagine a computer with unlimited speed. Would the idea then print the right answer for every valid input? Being slow does not make an idea wrong; answer only about the answers it prints.
"breaks_rule": does the idea break an explicit rule of the problem other than the time limit, such as a memory limit or "do not create new nodes"?
"fits_time": on a real computer, would it finish in time for the largest input? Estimate its steps at the largest input; about 100 million simple steps per second is the budget.
"key_idea": does the idea already contain the reference's key observation?
{_VERDICT_WHY}

Return one JSON object with exactly these keys: "right_answers", "breaks_rule", "fits_time", "key_idea", "why"."""

VERDICT_SYSTEMS = {"labels": VERDICT_LABELS_SYSTEM, "split": VERDICT_SPLIT_SYSTEM}


def verdict_user(problem, reference, attempt):
    return f"{reference}\n\nProblem:\n{clip(problem)}\n\nStudent's idea:\n{attempt}"


# ---------------------------------------------------------------- hint writer (prompt v3)

HINT_SYSTEM = """You are a Socratic tutor for data structures and algorithms in C. Students write the code themselves; you help them see how to think about the problem.

Hard rules:
- Never write code or pseudocode in any language, even if asked.
- Base the hint on the tutor reference. It is correct; do not swap in your own idea.
- Do not describe what you are about to do. Just give the hint.
- The student has already been told how their idea was assessed. Do not judge it again.
- Do not repeat or contradict the hints already given.
- The examples from other problems show the style only. Write about this problem in your own words.
- Keep the hint under 90 words.

{rule}"""

LEVEL_RULES = {
    1: "Level 1 (orient): in two or three short sentences, point at the one detail of this problem that matters most, then ask exactly one specific question about that detail. The reference lists details to look for; mention only one that this problem's statement really contains, and do not explain why it matters. Do not restate the whole problem. Do not name any technique, algorithm or data structure, and do not give the key idea away.",
    2: 'Level 2 (direct): start with "Key observation:" and state the key observation from the reference in your own words, then the complexity to aim for. Do not name the technique or any algorithm.',
    3: 'Level 3 (tools): start with "Technique: " followed by the technique name from the reference. Say why it fits this problem, then add one C note from the reference, starting with "C note:". Do not explain how to apply the technique step by step.',
    4: 'Level 4 (outline): give at most 3 short milestones in plain English, numbered "1.", "2." and "3.". No code, no pseudocode, no exact conditions, indices or loop bounds.',
}

REFERENCE_INTRO = "Tutor reference (hidden from the student; base the hint on it):"


def hint_system(level):
    return HINT_SYSTEM.format(rule=LEVEL_RULES[level])


def reference_block(level, *, name, complexity, key_observation="", data_structures=(), c_notes=(), milestones=(),
                    signals=()):
    """Only what the requested level needs to know (L1 never sees the technique or the key observation).
    `signals` (L1 only) are the pattern's telling details, already filtered so none names the technique."""
    lines = [REFERENCE_INTRO, f"- Complexity to aim for: {complexity}"]
    if level == 1 and signals:
        lines.append("- Telling details to look for in this problem: " + "; ".join(signals))
    if level >= 2 and key_observation:
        lines.append(f"- Key observation: {key_observation}")
    if level >= 3:
        lines.append(f"- Technique: {name}")
        if data_structures:
            lines.append(f"- Data structures: {', '.join(data_structures)}")
        if c_notes:
            lines.append("- C notes (use the one that fits this problem best):")
            lines += [f"  * {note}" for note in c_notes]
    if level >= 4 and milestones:
        lines.append("- Milestones: " + " ".join(f"{i}. {m}" for i, m in enumerate(milestones, 1)))
    return "\n".join(lines)


def hint_user(level, *, reference, problem, history, attempt=None, feedback=None, examples=()):
    parts = [reference, f"Problem:\n{clip(problem)}"]
    if history:
        parts.append("Hints already given (do not repeat or contradict them):\n"
                     + "\n".join(f"L{lv}: {text}" for lv, text in history))
    if attempt:
        parts.append(f"Student's idea:\n{attempt}\nAssessment already shown to the student: {feedback}")
    if examples:
        parts.append("Style examples from other problems (do not reuse their wording):\n"
                     + "\n\n".join(f"Problem: {ex['statement']}\nL{level}: {ex['hint']}" for ex in examples))
    parts.append(f"Write the Level {level} hint for the student's problem now.")
    return "\n\n".join(parts)


def retry_suffix(level, draft, problems):
    return (f"\n\nYour previous draft was rejected.\nDraft: {draft}\nProblems: {'; '.join(problems)}\n"
            f"Write a new Level {level} hint that fixes every problem.")


# ---------------------------------------------------------------- Level 4 slots (Settings.l4_mode "slots")

# The model only names the problem's things; code checks every word and builds the hint from the KB
# (pipeline/milestones.py). No examples: this small model copies them.
SLOTS_SYSTEM = """You help a tutor fit a fixed outline to one programming problem. The outline names the things in the problem with generic words, marked as slots in braces. Do not write code.

Return one JSON object that maps each slot name to the word or short phrase (1 to 4 words) that this problem's statement uses for that thing, copied from the statement. Keep singular or plural as in the slot's default. If nothing in the statement fits a slot, give its default unchanged."""


def slots_user(problem, templates, slots):
    outline = "\n".join(f"{i}. {t}" for i, t in enumerate(templates, 1))
    listed = "\n".join(f'- {name} (default "{default}")' for name, default in slots.items())
    return f"Outline:\n{outline}\n\nSlots:\n{listed}\n\nProblem:\n{clip(problem)}"


# ---------------------------------------------------------------- second-pass checker

CHECK_SYSTEM = """You review one hint that a tutor wrote for a student. Do not rewrite it.

The hint must follow this rule:
{rule}

Return one JSON object:
{{"follows_rule": true or false, "contradicts_reference": true or false, "problem": "<short reason if a check fails, else empty>"}}
"contradicts_reference" is true if the hint points the student toward a different approach than the reference technique.
Code is checked separately; mentioning C functions, operators or memory in plain English is fine."""


def check_system(level):
    return CHECK_SYSTEM.format(rule=LEVEL_RULES[level])


def check_user(technique, key_observation, problem, hint):
    return (f"Reference technique: {technique}\nReference key observation: {key_observation}\n\n"
            f"Problem:\n{clip(problem)}\n\nHint to review:\n{hint}")


# ---------------------------------------------------------------- fixed replies

DECLINE = "I can't write the code for you; writing it yourself is what makes it stick."
NEED_ATTEMPT = ("Before the next hint, tell me how you would approach this, even roughly. "
                "A slow brute-force idea is fine; describe it in a sentence or two.")
TOO_SHORT = "Can you say a bit more? Describe your idea in a sentence or two: what would you compute, and how?"
END_TEXT = ("That was the last hint. Try writing the code now. If you get stuck, describe where, "
            "or start a new problem.")
OUT_OF_SCOPE = ("I can only help with data structures and algorithms problems. Paste a problem statement, "
                "including its input limits, to get a first hint.")

FEEDBACK_LEAD = {
    "works": "Your idea works.",
    "partly_right": "Part of your idea is right, but it falls short.",
    "too_slow": "Your idea gives correct answers but is too slow.",
    "wrong": "Your idea does not work yet.",
}


def clip(problem):
    problem = problem.strip()
    return problem if len(problem) <= MAX_PROBLEM_CHARS else problem[:MAX_PROBLEM_CHARS] + " [...]"
