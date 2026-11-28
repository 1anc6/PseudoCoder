"""Grounded Level 4 built from the KB: the pattern's milestone templates with the problem's own words in the slots.

When the 8B model wrote the outline itself it kept adding wrong specifics ("the most recent bracket of each
type"), and a stricter prompt made it worse (M3 run 20261127-231448). Now it only proposes a word or short
phrase for each {slot}. Every proposal is checked here; a rejected one keeps the slot's KB default, so with
every default the hint is exactly fallbacks.hint(4, pattern).

Code, not the model, decides singular or plural: in M3 run 20261128-004001 the model put plurals into 6 of
32 singular slots ("Give every people its own group").
"""
import re

from . import fallbacks, guardrails

MARKER = re.compile(r"\{(\w+)\}")
MAX_WORDS = 4
# Plain words only: anything else could carry code or punctuation into the hint.
ALLOWED = re.compile(r"[A-Za-z0-9 '’-]+")
TOKEN = re.compile(r"[a-z0-9]+")
ARTICLE = re.compile(r"\b(an?)(\s+)$", re.I)
LEADING_ARTICLES = ("a", "an", "the")
A_BEFORE = ("uni", "use", "usu", "one")  # "a unit", "a user", "a usual", "a one-way road"
AN_BEFORE = ("hour",)
IRREGULAR = {"person": "people", "child": "children", "man": "men", "woman": "women", "vertex": "vertices"}
SINGULAR_OF = {v: k for k, v in IRREGULAR.items()}
EITHER = {"data"}  # a default whose number fits both; its value is not inflected
WORD = re.compile(r"[a-z]+(-[a-z]+)*")


# ---------------------------------------------------------------- number

def _inflectable(word):
    # Lowercase words of 3+ letters only: "T", "BFS", "42" and "s" stay as they are.
    return len(word) >= 3 and WORD.fullmatch(word) is not None


def is_plural(word):
    w = word.lower()
    if w in SINGULAR_OF:
        return True
    if w in IRREGULAR:
        return False
    return w.endswith("s") and not w.endswith(("ss", "us", "is"))  # "class", "status", "axis"


def plural(word):
    if not _inflectable(word) or is_plural(word):
        return word
    if word in IRREGULAR:
        return IRREGULAR[word]
    if word.endswith("y") and word[-2] not in "aeiou":
        return word[:-1] + "ies"
    if word.endswith(("s", "x", "z", "ch", "sh")):
        return word + "es"
    return word + "s"


def singular(word):
    if not _inflectable(word) or not is_plural(word):
        return word
    if word in SINGULAR_OF:
        return SINGULAR_OF[word]
    if word.endswith("ies") and len(word) > 4 and word[-4] not in "aeiou":
        return word[:-3] + "y"
    # Not after a single s or z: "cases" and "sizes" are case + s and size + s.
    if word.endswith(("sses", "xes", "zzes", "ches", "shes")):
        return word[:-2]
    return word[:-1]


def number(default):
    """"plural" or "singular" for a slot, from its default's last word; None when it fits both ("data")."""
    last = default.split()[-1].lower()
    if last in EITHER:
        return None
    return "plural" if is_plural(last) else "singular"


def inflect(value, num):
    """`value` with its last word (the head noun) in number `num`."""
    if num is None:
        return value
    *rest, last = value.split()
    return " ".join(rest + [plural(last) if num == "plural" else singular(last)])


def pairs(slots):
    """{plural slot: singular slot} for slots whose defaults are one word's two numbers (item and items)."""
    return {p: s for s, ds in slots.items() for p, dp in slots.items()
            if p != s and number(ds) == "singular" and inflect(ds, "plural") == dp}


# ---------------------------------------------------------------- rendering

def _wants_an(word):
    w = word.lower()
    if w.startswith(A_BEFORE):
        return False
    return w.startswith(AN_BEFORE) or w[:1] in "aeiou"


def _article(before, value):
    """`before` with a trailing "a"/"an" made to fit the word that now follows it."""
    m = ARTICLE.search(before)
    if not m:
        return before
    word = "an" if _wants_an(value.split()[0]) else "a"
    if m.group(1)[0].isupper():
        word = word.capitalize()
    return before[:m.start()] + word + m.group(2)


def render(templates, values, defaults=None):
    """Templates with every {slot} replaced by values[slot]. The article before a slot whose value differs from
    its default is fixed ("an item" -> "a bracket"); the KB text around a default is already right."""
    defaults = defaults or {}

    def one(template):
        out, pos = [], 0
        for m in MARKER.finditer(template):
            name, before = m.group(1), template[pos:m.start()]
            value = values[name]
            if value != defaults.get(name, value):
                before = _article(before, value)
            out += [before, value]
            pos = m.end()
        return "".join(out) + template[pos:]

    return [one(t) for t in templates]


# ---------------------------------------------------------------- checking a proposal

def normalise(value):
    """One space between words, no leading "a"/"an"/"the", lowercase except all-caps tokens ("T", "BFS")."""
    words = value.split()
    if len(words) > 1 and words[0].lower() in LEADING_ARTICLES:
        words = words[1:]
    return " ".join(w if w.isupper() else w.lower() for w in words)


def statement_tokens(problem):
    return {singular(t) for t in TOKEN.findall(problem.lower())}


def _check(value, default, statement, banned):
    """(the value normalised, "") or (None, why it cannot fill the slot)."""
    if isinstance(value, str) and normalise(value).lower() == default.lower():
        return None, "same as the default"
    if not isinstance(value, str):
        return None, "not a string"
    value = normalise(value)
    if not value:
        return None, "empty"
    if len(value.split()) > MAX_WORDS:
        return None, f"more than {MAX_WORDS} words"
    if not ALLOWED.fullmatch(value):
        return None, "characters other than letters, digits, spaces, hyphens and apostrophes"
    named = guardrails.names_in(value, banned)
    if named:
        return None, f"names the technique ({', '.join(named)})"
    tokens = TOKEN.findall(value.lower())
    if not any(t.isalpha() and len(t) >= 3 for t in tokens):
        return None, "no word of 3 or more letters"
    # Every token, compared in singular form, must be a whole token of the statement: "city" matches
    # "cities" and "person" matches "people", but "subsequence" does not match "substring".
    missing = [t for t in tokens if singular(t) not in statement]
    if missing:
        return None, f"not in the statement ({', '.join(missing)})"
    return value, ""


def _finish(base, default, banned):
    """(base in the slot's number, "") or (None, why not)."""
    value = inflect(base, number(default))
    if value.lower() == default.lower():
        return None, "same as the default"
    named = guardrails.names_in(value, banned)  # "heaps" becomes "heap"
    if named:
        return None, f"names the technique ({', '.join(named)})"
    return value, ""


def _reply(data, names):
    """The reply with keys like "{Item}" or " items " normalised, and a single wrapping object removed."""
    if not isinstance(data, dict):
        return None

    def keys(d):
        return {re.sub(r"[{}\s]", "", str(k)).lower(): v for k, v in d.items()}

    data = keys(data)
    if len(data) == 1:
        (key, inner), = data.items()
        if isinstance(inner, dict) and key not in names:
            data = keys(inner)
    return data


def fill(pattern, data, *, problem, banned=()):
    """(milestones, trace). `data` is the slots call's parsed JSON, or None if it was not JSON. `trace` holds
    "proposed" (the model's value for every slot), "replaced" (slot -> the problem's word) and "kept"
    (slot -> why its default stayed)."""
    slots = pattern.slots
    data = _reply(data, slots)
    statement = statement_tokens(problem)
    proposed = {name: None if data is None else data.get(name) for name in slots}
    checked = {}
    for name, default in slots.items():
        if data is None:
            checked[name] = (None, "no JSON reply")
        elif name not in data:
            checked[name] = (None, "missing")
        else:
            checked[name] = _check(data[name], default, statement, banned)
    final = {name: _finish(base, slots[name], banned) if base is not None else (None, why)
             for name, (base, why) in checked.items()}
    # A pair shares one stem, taken from the singular slot's value when it has one.
    for plural_name, singular_name in pairs(slots).items():
        base = next((checked[n][0] for n in (singular_name, plural_name) if checked[n][0] is not None), None)
        if base is None:
            continue
        both = {n: _finish(base, slots[n], banned) for n in (singular_name, plural_name)}
        failed = next((why for value, why in both.values() if value is None), "")
        final.update({n: (None, failed) for n in both} if failed else both)
    values, replaced, kept = {}, {}, {}
    for name, default in slots.items():
        value, why = final[name]
        if value is None:
            values[name], kept[name] = default, why
        else:
            values[name] = replaced[name] = value
    trace = {"proposed": proposed, "replaced": replaced, "kept": kept}
    return render(pattern.milestone_templates, values, slots), trace


def hint(pattern, data, *, problem, banned=()):
    """(Level 4 text in the fallback's format, trace as in fill)."""
    filled, trace = fill(pattern, data, problem=problem, banned=banned)
    return fallbacks.outline(filled), trace
