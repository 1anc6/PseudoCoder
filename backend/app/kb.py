"""Load the knowledge base (patterns) and the gold set."""
import json
import re
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PATTERNS_FILE = ROOT / "backend" / "kb" / "patterns.json"
GOLD_FILE = ROOT / "eval" / "gold" / "gold_set.json"


def names_in(text, regexes):
    """Distinct substrings of text matched by any of the compiled regexes."""
    found = set()
    for r in regexes:
        m = r.search(text)
        if m:
            found.add(m.group(0))
    return sorted(found)


@dataclass
class Pattern:
    id: str
    name: str
    category: str
    name_patterns: list
    signals: list
    not_when: list
    key_observation: str
    complexity: str
    data_structures: list
    pitfalls: list
    c_notes: list
    related: list
    milestones: list
    # The milestones with the problem's things marked as {slot}, and each slot's default text (KB v1.2).
    # Defaults keep older KB files loading; a pattern without templates gets a model-written Level 4.
    milestone_templates: list = field(default_factory=list)
    slots: dict = field(default_factory=dict)
    regexes: list = field(default_factory=list, repr=False)

    def __post_init__(self):
        self.regexes = [re.compile(p, re.I) for p in self.name_patterns]

    def named_in(self, text):
        return names_in(text, self.regexes)


class KB:
    def __init__(self, patterns, gold, version):
        self.patterns = patterns  # id -> Pattern
        self.gold = gold  # list of gold problem dicts
        self.version = version

    @classmethod
    def load(cls, patterns_file=PATTERNS_FILE, gold_file=GOLD_FILE):
        p = json.loads(Path(patterns_file).read_text(encoding="utf-8"))
        g = json.loads(Path(gold_file).read_text(encoding="utf-8"))
        patterns = {d["id"]: Pattern(**d) for d in p["patterns"]}
        return cls(patterns, g["problems"], p["version"])

    def catalogue(self):
        """One line per pattern, for the analysis prompt."""
        return "\n".join(
            f"- {p.id}: {p.name}. Use when: {'; '.join(p.signals)}. Not when: {'; '.join(p.not_when)}."
            for p in self.patterns.values()
        )

    def matching(self, text):
        """Ids of patterns whose names appear in text, in catalogue order."""
        return [p.id for p in self.patterns.values() if p.named_in(text or "")]

    def best_match(self, text):
        """The id whose name match in text is longest (most specific), or None.
        "Floyd-Warshall algorithm" matches both fast-slow-pointers ("Floyd") and floyd-warshall; the
        longer match wins."""
        best, best_len = None, 0
        for p in self.patterns.values():
            longest = max((len(m) for m in p.named_in(text or "")), default=0)
            if longest > best_len:
                best, best_len = p.id, longest
        return best
