"""Deterministic checks on every hint, plus the optional second-pass model check.

A non-empty problem list means the draft is rejected. The tutor then retries with the
problems as feedback, and after the last retry it serves a fallback built from the KB.
"""
import json
import re

from . import prompts

MAX_WORDS = 110  # the prompt asks for under 90; this leaves room before rejecting
MAX_FEEDBACK_WORDS = 60

# Same idea as the M1 leak checks and backend/kb/validate.py: catch code, not prose.
CODE_PATTERNS = {
    "code fence": r"```",
    "#include": r"#\s*include",
    "main()": r"\bint\s+main\s*\(",
    "C for loop": r"\bfor\s*\([^)\n]*;[^)\n]*;",
    "while block": r"\bwhile\s*\([^)\n]*\)\s*\{",
    "if block": r"\bif\s*\([^)\n]*\)\s*\{",
    "declaration": r"\b(int|long|char|double|float|void|size_t)\s+\**\w+\s*(\[[^\]\n]*\])?\s*(=|;)",
    "malloc call": r"\b(malloc|calloc|realloc|free)\s*\(",
    "printf/scanf call": r"\b(printf|scanf)\s*\(",
    "statement ending in ;": r"(?m);\s*$",
    "pseudocode keyword": r"\b(FOR|WHILE|IF|THEN|ELSE|RETURN|ENDIF|ENDFOR|DO)\b",
    "assignment arrow": r"←|:=",
    # An operator between operands; naming an operator in prose ("compare with ==") is fine.
    "C operator": r"\w\s*(==|!=|\+=|-=|&&|\|\|)\s*\w|\w\+\+|\+\+\w|\w->\w",
    "index expression": r"\b[A-Za-z_]\w*\[[^\]\n]*\]",
}
_CODE = {name: re.compile(p) for name, p in CODE_PATTERNS.items()}

# A milestone marker is a single digit, "." or ")", and a capitalised word: "2. Repeatedly ...".
MILESTONE = re.compile(r"(?:^|\s)([1-9])[.)]\s+(?=[A-Z])")
META_LINE = re.compile(
    r"(?i)\b(at|for) (level|l)\s*\d\b[^.\n]*\b(i'll|i will|let me)\b|\b(i'll|i will|let me) (guide|give|provide|help you)\b"
)
PRAISE = re.compile(
    r"(?i)\bon (the right )?track\b|\b(good|great|nice) (start|thinking|idea|approach)\b|\bright idea\b"
    r"|\byour (idea|approach|thinking|plan) (is|was|looks) (correct|right|good|fine|great)\b"
)
LABEL = re.compile(r"(?i)^\s*(\*\*)?(level\s*\d|l\d)(\s*hint)?\s*[:.\-]\s*(\*\*)?\s*")
# "Here's a new Level 4 hint that follows the rules:" (seen in the M3 baseline after a retry)
PREAMBLE = re.compile(r"(?i)^\s*(here('s| is)|sure|okay|ok)\b[^\n:]{0,80}:\s*")
WORD = re.compile(r"[a-z0-9']+")
# A question mark that ends a question; one inside quotes ("answers to 'same group?'") does not count.
QUESTION = re.compile(r"\?(?!['\"])")


def code_hits(text):
    return [name for name, r in _CODE.items() if r.search(text)]


def names_in(text, regexes):
    return sorted({m.group(0) for r in regexes for m in [r.search(text)] if m})


def clean(text):
    """Strip wrapping quotes, a "Here's the hint:" preamble and a leading "L2:" style label."""
    text = (text or "").strip()
    if len(text) > 1 and text[0] == text[-1] and text[0] in "\"'":
        text = text[1:-1].strip()
    text = PREAMBLE.sub("", text, count=1).strip()
    return LABEL.sub("", text, count=1).strip()


def ngrams(text, n=8):
    words = WORD.findall(text.lower())
    return {tuple(words[i:i + n]) for i in range(len(words) - n + 1)}


def check_hint(text, level, *, own=None, banned=(), verdict=None, examples=()):
    """Problems with a hint draft. `own` is the grounded Pattern (or None); `banned` are the
    compiled name regexes that must not appear before Level 3."""
    if not text.strip():
        return ["the hint is empty"]
    problems = []
    hits = code_hits(text)
    if hits:
        problems.append(f"contains code-like text ({', '.join(hits)}); write plain English only")
    if level <= 2:
        named = names_in(text, banned)
        if named:
            problems.append(f"names the technique ({', '.join(named)}) before Level 3; describe the idea without naming it")
    if level == 1 and "?" not in text:
        problems.append("Level 1 must end with a question")
    if level == 1 and len(QUESTION.findall(text)) > 1:
        problems.append("ask exactly one question")
    if level == 3 and own is not None and not own.named_in(text):
        problems.append(f'does not name the technique from the reference; start with "Technique: {own.name}."')
    if level == 4:
        marks = [int(d) for d in MILESTONE.findall(text)]
        if not marks:
            problems.append('Level 4 needs milestones numbered "1.", "2.", "3."')
        elif len(marks) > 3 or max(marks) > 3:
            problems.append("more than 3 milestones; keep at most 3")
    if META_LINE.search(text):
        problems.append("describes what you will do instead of giving the hint")
    if verdict in ("too_slow", "wrong") and PRAISE.search(text):
        problems.append("praises an idea that was assessed as " + verdict.replace("_", " "))
    grams = ngrams(text)
    if any(grams & ngrams(ex) for ex in examples):
        problems.append("copies wording from a style example; use your own words")
    words = len(text.split())
    if words > MAX_WORDS:
        problems.append(f"too long ({words} words); keep it under 90 words")
    return problems


def check_feedback(text, *, banned=(), verdict=None):
    """Problems with the model's one-line explanation of a verdict (shown before the hint)."""
    if not text.strip():
        return ["empty"]
    problems = []
    if code_hits(text):
        problems.append("code-like text")
    if names_in(text, banned):
        problems.append("names the technique")
    # Praise is rejected whatever the verdict: in the M3 baseline the model called three wrong ideas
    # "partly right" and said "you're on the right track". The fixed lead already says what is right.
    if PRAISE.search(text):
        problems.append("praise")
    if len(text.split()) > MAX_FEEDBACK_WORDS:
        problems.append("too long")
    return problems


def parse_json(text):
    """A dict from a model reply, or None. Tolerates text around the JSON object."""
    text = (text or "").strip()
    for candidate in (text, text[text.find("{"): text.rfind("}") + 1] if "{" in text else ""):
        if not candidate:
            continue
        try:
            data = json.loads(candidate)
        except json.JSONDecodeError:
            continue
        if isinstance(data, dict):
            return data
    return None


def truthy(value):
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in ("true", "yes", "1")


def llm_check(provider, level, *, technique, key_observation, problem, hint):
    """Second-pass check by the model. Returns (problems, completion, parsed). Fails open on bad JSON,
    because the deterministic checks have already passed."""
    c = provider.generate(prompts.check_system(level), prompts.check_user(technique, key_observation, problem, hint),
                          json_mode=True, max_tokens=120)
    data = parse_json(c.text)
    if data is None:
        return [], c, None
    problems = []
    reason = str(data.get("problem", "")).strip()
    # No "contains code" question: the deterministic checks cover code, and in the M3 baseline the 8B
    # checker flagged plain-English C notes ("children of i are at 2i + 1") as code.
    if "follows_rule" in data and not truthy(data["follows_rule"]):
        problems.append("checker: " + (reason or f"breaks the Level {level} rule"))
    if truthy(data.get("contradicts_reference", False)):
        problems.append("checker: points the student away from the reference technique")
    return problems, c, data
