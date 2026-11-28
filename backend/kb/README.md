# Knowledge base

The knowledge base (KB) is the tutor's ground truth. M1 showed that hints grounded in a KB entry are far more
accurate than hints grounded in the model's own analysis (`ARCHITECTURE.md`, section 13). The model writes
the hint; the KB decides what is true.

Files:

| File | What it holds |
|---|---|
| `patterns.json` | One entry per technique pattern (32 in v1.2). Hidden from students; fed to the hint prompt. |
| `../../eval/gold/gold_set.json` | Hand-written problems, each labelled with its pattern, a judged student attempt, and gold hints for L1-L4. Used for evaluation and as rotating prompt examples. |
| `validate.py` | Checks both files. Run it after every edit: `python backend/kb/validate.py`. |

## Pattern entry

| Field | Type | Purpose |
|---|---|---|
| `id` | kebab-case string | Stable key. Gold problems and `related` refer to it. |
| `name` | string | Display name, used in L3 hints ("Technique: ..."). |
| `category` | string | One of the categories listed in `validate.py`. |
| `name_patterns` | regex list | Ways of *naming* the technique. Used by guardrails: L1 and L2 must not match; L3 must match (faithfulness). Names only, not observations. |
| `signals` | string list | Problem features that suggest this pattern. Used for retrieval. |
| `not_when` | string list | Situations where it looks right but is not. Used for retrieval and L3 reasons. |
| `key_observation` | string | The general insight. Source for L2. |
| `complexity` | string | Typical target. Source for L2. |
| `data_structures` | string list | What to build. Source for L3. |
| `pitfalls` | string list | Common mistakes. Used by "review my approach". |
| `c_notes` | string list | C-specific facts. Written as prose, never code, because models copy them. |
| `related` | id list | Neighbouring patterns. |
| `milestones` | 1-3 strings | Generic plain-English outline. Hidden reference for L4, the verdict and the L4 fallback. |
| `milestone_templates` | strings, one per milestone | The milestones with the nouns that name the problem's own things marked as `{slot}` ("When an `{item}` closes, ..."). A grounded L4 hint is built from these (`Settings.l4_mode = "slots"`): the model only proposes the problem's word for each slot, and code checks it (`app/pipeline/milestones.py`). |
| `slots` | object | Each slot's default text, used when the model's word is rejected. Filling every slot with its default must give back `milestones` exactly. Mark things in the problem (items, cells, roads), never a role in the solution (value, answer) or words the model could swap (pattern, text). Singular and plural are separate slots (`item`, `items`); code puts every value in its default's number and gives such a pair one stem. A pattern with nothing worth marking has no markers and `{}`. |

## Gold problem

| Field | Purpose |
|---|---|
| `id`, `pattern`, `alt_patterns` | Label: the intended pattern and any acceptable alternatives. |
| `statement` | The problem as a student would paste it. |
| `attempt`, `attempt_verdict` | A typical student attempt and the gate's judgement (`works`, `partly_right`, `too_slow`, `wrong`) with a reason. M1 showed the hint model should receive this verdict instead of judging the attempt itself. |
| `c_note` | The problem-specific C note. |
| `hints.l1` ... `hints.l4` | Gold hints that follow the level rules. |

## Rules the validator enforces

- Every field present, with the right type; ids unique; `related`, `pattern` and `alt_patterns` point at real patterns.
- Every regex compiles, and each pattern's own `name` matches its `name_patterns`.
- No code anywhere (fences, `#include`, declarations, C loops, statements ending in `;`). The KB is copied into prompts, and M1 showed models copy what they are given.
- Milestone templates: one per milestone; every `{marker}` has a slot and every slot is used; filling the defaults gives back `milestones` exactly; each default is 1 to 4 plain words (letters, digits, spaces, hyphens, apostrophes).
- Gold hints: L1 and L2 do not name the pattern or its alternatives; L3 names the pattern; L4 has at most 3 numbered milestones.
- Every pattern is covered by at least one gold problem.

The validator cannot judge whether the content is *correct*. That is a human review (see `docs/kb-review.md`).
