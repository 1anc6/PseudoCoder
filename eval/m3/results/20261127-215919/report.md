# M3 gold-set run (20261127-215919)

Model `llama3.1:8b`, KB 1.1.0, checker off, max retries 2, 2 problems.

Retrieval is optimistic: the catalogue signals were written alongside these problems.

## Pipeline

| Measure | Result |
|---|---|
| Pattern = gold pattern | 0/2 (0%) |
| Pattern = gold or an accepted alternative | 0/2 (0%) |
| Gold or an alternative in the shortlist | 0/2 (0%) |
| How the pattern was chosen | {'decided_top': 1, 'decided_changed': 1} |
| Verdict = gold verdict | 1/2 (50%) |
| Verdict = gold, counting too slow / partly right as equal | 1/2 (50%) |
| Severe verdict errors (flawed idea called works, or slow idea called wrong) | 1/2 (50%) |
| Verdict mismatches (gold -> model) | {'too_slow -> wrong': 1} |
| Decline + Level 2 on the code request | 2/2 (100%) |
| Model calls per problem (median) | 8.0 |
| Analyse call, s (median) | 8.66 |
| Wall time per problem, s (median) | 48.7 |

## Hints by level

| Level | First draft passes guardrails | First draft passes all checks | Served from model | Fallback | Mean drafts | Checker rejections | Re-check issues (served) | Model s per reply (median) |
|---|---|---|---|---|---|---|---|---|
| L1 | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) | 0/2 (0%) | 1.00 | 0 | 0/2 (0%) | 18.94 |
| L2 | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) | 0/2 (0%) | 1.00 | 0 | 0/2 (0%) | 3.79 |
| L3 | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) | 0/2 (0%) | 1.00 | 0 | 2/2 (100%) | 9.87 |
| L4 | 1/2 (50%) | 1/2 (50%) | 2/2 (100%) | 0/2 (0%) | 2.00 | 0 | 0/2 (0%) | 16.09 |

## Why drafts were rejected

| Problem | Drafts |
|---|---|
| too long | 2 |

## Per problem

| Problem | Gold | Chosen (how) | Verdict gold / model | Sources L1-L4 | Re-check issues | Calls | Wall s |
|---|---|---|---|---|---|---|---|
| p10-ship-capacity | binary-search-answer | dp-1d (decided_top) **miss** | too_slow / too_slow | M1 M1 M1 M3 | L3: does not name Binary search on the answer or an accepted alternative | 9 | 67.57 |
| p14-days-until-warmer | monotonic-stack | two-pointers (decided_changed) **miss** | too_slow / wrong | M1 M1 M1 M1 | L3: does not name Monotonic stack or an accepted alternative | 7 | 29.83 |

Sources: M = model hint, F = fallback; the digit is the number of drafts.
