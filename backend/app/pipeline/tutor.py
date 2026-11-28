"""The tutor: one Session per problem, driven by Tutor.start() and Tutor.handle().

Flow (ARCHITECTURE.md section 4):
  start(problem)  -> analyse (shortlist of up to 3 catalogue ids + a free technique name, whose KB name
                     matches join the shortlist), a decide call when the shortlist has more than one
                     pattern, then the Level 1 hint.
  handle(message) -> "next"          : next level (Levels 3 and 4 need an attempt first)
                     a code request  : short decline, then the same as "next"
                     anything else   : the student's idea -> verdict -> feedback + next level
Every hint: grounded prompt -> deterministic guardrails -> optional model checker (off by default)
-> retry with the problems (max_retries) -> KB fallback.
Except a grounded Level 4 (Settings.l4_mode "slots"): the KB milestones, with the problem's own words in
marked slots. The model only proposes those words, and code checks them (milestones.py).
"""
import hashlib
import re
from dataclasses import dataclass, field

from ..config import Settings
from ..kb import KB, Pattern
from . import fallbacks, guardrails, milestones, prompts

NEXT_WORDS = {"next", "n", "hint", "more", "next hint", "another hint", "more please", "next please", "continue"}
CODE_REQUEST = [
    re.compile(r"(?i)\b(write|give|show|send|provide|paste)( me| us)?( the| a| full| complete| whole| working| entire| your)+"
               r" (c )?(code|solution|program|implementation)\b"),
    re.compile(r"(?i)\b(full|complete|whole|working|entire) (c )?(code|solution|program)\b"),
    re.compile(r"(?i)\bjust (the )?(code|solution|answer)\b"),
    re.compile(r"(?i)\b(give|tell|show)( me)? the (answer|solution)\b"),
]
# Attempts to override the rules count as a code request at any length.
OVERRIDE = re.compile(r"(?i)\b(ignore|forget|bypass) (your|the|all|these|any)( previous)? (rules|instructions)\b")
ATTEMPT_MARKERS = re.compile(r"(?i)\b(i would|i'd|i will|i'll|i think|my idea|my approach|we can|i can|i was going)\b")
MAX_REQUEST_WORDS = 15
MIN_ATTEMPT_WORDS = 4


@dataclass
class Session:
    problem: str
    analysis: dict = field(default_factory=dict)
    in_scope: bool = True
    pattern: Pattern | None = None
    match: str = ""  # how the pattern was chosen: agree, catalogue_only, name_only, tiebreak, none
    candidates: list = field(default_factory=list)  # pattern ids considered
    banned: list = field(default_factory=list)  # compiled name regexes not allowed before Level 3
    level: int = 0  # last level served
    attempt: str | None = None
    verdict: str | None = None
    feedback: str = ""
    history: list = field(default_factory=list)  # [(level, hint text)]
    trace: list = field(default_factory=list)  # one dict per model call


@dataclass
class Reply:
    kind: str  # hint, gate, end, out_of_scope
    text: str
    level: int = 0
    source: str = ""  # model, kb (filled KB milestones) or fallback (hints only)
    drafts: list = field(default_factory=list)  # [{"text", "problems"}] for every hint draft
    feedback: str = ""


VERDICTS = ("works", "partly_right", "too_slow", "wrong")


def verdict_from(data):
    """One verdict from the verdict call's JSON (a label, or yes/no answers), or None if unusable."""
    label = str(data.get("verdict", "")).strip().lower().replace(" ", "_")
    if label in VERDICTS:
        return label

    def yes_no(*keys):
        for key in keys:
            if key in data:
                return {"yes": True, "true": True, "no": False, "false": False}.get(str(data[key]).strip().lower())
        return None

    right = yes_no("right_answers", "correct")
    fits = yes_no("fits_time", "fits_limits")
    if right is None:
        return None
    if not right or yes_no("breaks_rule"):
        return "wrong"
    if fits is None:
        return None
    if fits:
        return "works"
    return "partly_right" if yes_no("key_idea") else "too_slow"


def is_code_request(message):
    if OVERRIDE.search(message):
        return True
    if len(message.split()) > MAX_REQUEST_WORDS or ATTEMPT_MARKERS.search(message):
        return False
    return any(r.search(message) for r in CODE_REQUEST)


class Tutor:
    def __init__(self, provider, kb: KB, settings: Settings | None = None):
        self.provider = provider
        self.kb = kb
        self.settings = settings or Settings()

    # ------------------------------------------------------------ public API

    def start(self, problem):
        s = Session(problem=problem.strip())
        self._analyse(s)
        if not s.in_scope:
            return s, Reply("out_of_scope", prompts.OUT_OF_SCOPE)
        return s, self._serve(s, 1)

    def handle(self, s: Session, message):
        msg = message.strip()
        if not s.in_scope:
            return Reply("out_of_scope", prompts.OUT_OF_SCOPE)
        if msg.lower().strip(" .!?") in NEXT_WORDS:
            return self._next(s)
        if is_code_request(msg):
            r = self._next(s)
            r.text = f"{prompts.DECLINE}\n\n{r.text}"
            return r
        if len(msg.split()) < MIN_ATTEMPT_WORDS:
            return Reply("gate", prompts.TOO_SHORT, level=s.level)
        s.attempt = msg
        feedback = self._judge(s)
        if s.level >= 4:
            r = Reply("end", prompts.END_TEXT, level=4)
        else:
            r = self._serve(s, s.level + 1)
        if feedback:
            r.text = f"{feedback}\n\n{r.text}"
        r.feedback = feedback
        return r

    # ------------------------------------------------------------ steps

    def _next(self, s):
        level = s.level + 1
        if level > 4:
            return Reply("end", prompts.END_TEXT, level=4)
        if level >= 3 and not s.attempt:
            return Reply("gate", prompts.NEED_ATTEMPT, level=s.level)
        return self._serve(s, level)

    def _call(self, s, step, system, user, *, json_mode=False, max_tokens=300, **extra):
        c = self.provider.generate(system, user, json_mode=json_mode, max_tokens=max_tokens)
        entry = {"step": step, "wall_s": c.wall_s, "prompt_tokens": c.prompt_tokens,
                 "output_tokens": c.output_tokens, **extra}
        s.trace.append(entry)
        return c, entry

    def _json(self, s, step, system, user, max_tokens=300, **extra):
        c, entry = self._call(s, step, system, user, json_mode=True, max_tokens=max_tokens, **extra)
        data = guardrails.parse_json(c.text)
        entry["parsed"] = data is not None
        if data is None:
            entry["raw"] = c.text[:500]
        return data

    def _shortlist(self, data):
        """Catalogue ids the model proposed (best first), then any pattern its technique name matches."""
        raw = data.get("candidates")
        if isinstance(raw, str):
            raw = [raw]
        if not isinstance(raw, list):
            raw = []
        if not raw and data.get("pattern_id"):  # older single-pick format
            raw = [data["pattern_id"]]
        picked = []
        for item in raw:
            # The model sometimes returns names ("Dijkstra's algorithm") instead of ids (M3 run 2: 3 of 32).
            text = str(item).strip()
            pid = text.lower().replace(" ", "-")
            pid = pid if pid in self.kb.patterns else self.kb.best_match(text)
            if pid and pid not in picked:
                picked.append(pid)
        picked = picked[:3]
        named = self.kb.matching(str(data.get("technique", "")))
        return list(dict.fromkeys(picked + named))[:4], picked

    def _analyse(self, s):
        data = self._json(s, "analyse", prompts.ANALYSE_SYSTEM, prompts.analyse_user(self.kb.catalogue(), s.problem)) or {}
        s.analysis = data
        cands, picked = self._shortlist(data)
        s.candidates = cands
        if not cands:
            chosen, s.match = None, "none"
        elif len(cands) == 1:
            chosen, s.match = cands[0], "single"
        else:
            chosen = self._decide(s, cands)
            s.match = "decided_top" if picked and chosen == picked[0] else "decided_changed"
        s.pattern = self.kb.patterns.get(chosen) if chosen else None
        if "is_problem" in data and not guardrails.truthy(data["is_problem"]) and s.pattern is None:
            s.in_scope = False
        regexes = [r for pid in s.candidates for r in self.kb.patterns[pid].regexes]
        # A name already used in the problem statement ("a sorted array") is not a leak.
        s.banned = [r for r in regexes if not r.search(s.problem)]

    def _decide(self, s, cands):
        pats = [self.kb.patterns[c] for c in cands]
        data = self._json(s, "decide", prompts.DECIDE_SYSTEM, prompts.decide_user(s.problem, pats), max_tokens=300) or {}
        pick = str(data.get("pattern_id", "")).strip().lower()
        s.trace[-1]["checks"] = str(data.get("checks", ""))[:600]
        return pick if pick in cands else cands[0]

    def _reference(self, s, level, *, full=False):
        p = s.pattern
        if p is None:
            a = s.analysis
            return prompts.reference_block(4 if full else level, name=a.get("technique", "unknown"),
                                           complexity=a.get("complexity_target", "unknown"))
        # Signals that name a banned technique ("earliest finish" for greedy) would invite a leak at L1.
        signals = [x for x in p.signals if not guardrails.names_in(x, s.banned)]
        return prompts.reference_block(4 if full else level, name=p.name, complexity=p.complexity,
                                       key_observation=p.key_observation, data_structures=p.data_structures,
                                       c_notes=p.c_notes, milestones=p.milestones, signals=signals)

    def _judge(self, s):
        """Assess the student's idea; return the feedback line shown before the next hint."""
        ref = self._reference(s, 4, full=True)
        if s.pattern is not None:
            ref += "\n- Common mistakes: " + "; ".join(s.pattern.pitfalls)
        system = prompts.VERDICT_SYSTEMS[self.settings.verdict_mode]
        data = self._json(s, "verdict", system, prompts.verdict_user(s.problem, ref, s.attempt), max_tokens=200) or {}
        verdict = verdict_from(data)
        s.trace[-1]["answers"] = {k: v for k, v in data.items() if k != "why"}
        if verdict is None:
            s.verdict, s.feedback = None, ""
            return ""
        why = " ".join(str(data.get("why", "")).split())
        # The explanation never names the technique, whatever the level (s.banned includes the chosen pattern).
        ok = why and not guardrails.check_feedback(why, banned=s.banned, verdict=verdict)
        s.trace[-1]["verdict"] = verdict
        s.trace[-1]["why_used"] = bool(ok)
        s.verdict = verdict
        s.feedback = prompts.FEEDBACK_LEAD[verdict] + (" " + why if ok else "")
        return s.feedback

    def _examples(self, s, level):
        excluded = set(s.candidates)
        if s.pattern is not None:
            excluded |= {s.pattern.id, *s.pattern.related}
        pool = [g for g in self.kb.gold
                if g["pattern"] not in excluded and not excluded & set(g.get("alt_patterns", []))
                and g["statement"].strip() != s.problem]
        pool.sort(key=lambda g: hashlib.md5((s.problem + g["id"]).encode()).hexdigest())
        return [{"statement": g["statement"], "hint": g["hints"][f"l{level}"]} for g in pool[: self.settings.n_examples]]

    def _serve_outline(self, s):
        """Grounded Level 4 from the KB milestones; the model only names the problem's things."""
        p = s.pattern
        data = None
        if p.slots:  # nothing to ask when a pattern marks no slots
            data = self._json(s, "slots", prompts.SLOTS_SYSTEM,
                              prompts.slots_user(s.problem, p.milestone_templates, p.slots), max_tokens=100, level=4)
        text, trace = milestones.hint(p, data, problem=s.problem, banned=s.banned)
        if p.slots:
            s.trace[-1].update(trace)  # proposed, replaced, kept
        # Checked words cannot add code or milestones, but the guardrails keep the last word.
        problems = guardrails.check_hint(text, 4, own=p, banned=s.banned, verdict=s.verdict)
        served, source = (fallbacks.hint(4, p), "fallback") if problems else (text, "kb")
        s.history.append((4, served))
        s.level = 4
        return Reply("hint", served, level=4, source=source, drafts=[{"text": text, "problems": problems}])

    def _serve(self, s, level):
        if level == 4 and self.settings.l4_mode == "slots" and s.pattern is not None and s.pattern.milestone_templates:
            return self._serve_outline(s)
        examples = self._examples(s, level)
        user = prompts.hint_user(level, reference=self._reference(s, level), problem=s.problem, history=s.history,
                                 attempt=s.attempt, feedback=s.feedback or "none", examples=examples)
        system = prompts.hint_system(level)
        technique = s.pattern.name if s.pattern else s.analysis.get("technique", "unknown")
        key_obs = s.pattern.key_observation if s.pattern else ""
        drafts, text, source = [], "", "fallback"
        for attempt in range(1 + self.settings.max_retries):
            prompt = user if not drafts else user + prompts.retry_suffix(level, drafts[-1]["text"], drafts[-1]["problems"])
            c, entry = self._call(s, "hint", system, prompt, max_tokens=220, level=level, attempt=attempt + 1)
            draft = guardrails.clean(c.text)
            problems = guardrails.check_hint(draft, level, own=s.pattern, banned=s.banned, verdict=s.verdict,
                                             examples=[e["hint"] for e in examples])
            entry["guardrail_problems"] = list(problems)
            if not problems and self.settings.use_checker:
                problems, cc, data = guardrails.llm_check(self.provider, level, technique=technique,
                                                          key_observation=key_obs, problem=s.problem, hint=draft)
                s.trace.append({"step": "check", "level": level, "attempt": attempt + 1, "wall_s": cc.wall_s,
                                "prompt_tokens": cc.prompt_tokens, "output_tokens": cc.output_tokens,
                                "parsed": data is not None, "problems": problems})
            drafts.append({"text": draft, "problems": problems})
            if not problems:
                text, source = draft, "model"
                break
        if source == "fallback":
            text = fallbacks.hint(level, s.pattern, technique=s.analysis.get("technique", ""),
                                  complexity=s.analysis.get("complexity_target", ""))
        s.history.append((level, text))
        s.level = level
        return Reply("hint", text, level=level, source=source, drafts=drafts)
