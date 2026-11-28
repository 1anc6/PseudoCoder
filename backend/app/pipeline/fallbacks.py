"""Safe hints built only from KB text, served when every model draft was rejected.

They are plainer than model hints but follow every level rule, so a student never sees a
rejected draft. backend/tests checks that each one passes the guardrails for all patterns.
"""

GENERIC_L1 = ("Start with the input limits. At the largest size, how many basic steps would trying every "
              "possibility take, and how many steps can your program afford?")


def _sentence(text):
    text = text.strip()
    text = text[:1].upper() + text[1:]
    return text if text.endswith((".", "!", "?")) else text + "."


def hint(level, pattern=None, *, technique="", complexity=""):
    """The fallback hint for a level. `pattern` is the grounded KB Pattern; without one, the
    model's own analysis (technique, complexity) is all there is."""
    if level == 1:
        return GENERIC_L1
    if pattern is None:
        aim = f" Aim for {complexity}." if complexity else ""
        if level == 2:
            return ("Key observation: look for work that a direct approach repeats, and ask what you could "
                    "remember or reorder to avoid it." + aim)
        if level == 3:
            return (f"Technique: {technique}. Check how it removes the repeated work you found, and which "
                    "data you need to keep between steps." if technique else
                    "Compare a few standard techniques against the limits and keep the one that fits." + aim)
        return ("1. Solve a tiny example by hand. 2. Write down what you track at each step. "
                "3. Check the slowest part against the limits.")
    if level == 2:
        return f"Key observation: {_sentence(pattern.key_observation)} Aim for {pattern.complexity}."
    if level == 3:
        return (f"Technique: {pattern.name}. Why it fits: {_sentence(pattern.key_observation)} "
                f"C note: {_sentence(pattern.c_notes[0])}")
    return outline(pattern.milestones)


def outline(milestones):
    """Milestones as one numbered Level 4 hint: "1. ... 2. ... 3. ..." (at most 3)."""
    return " ".join(f"{i}. {_sentence(m)}" for i, m in enumerate(milestones[:3], 1))
