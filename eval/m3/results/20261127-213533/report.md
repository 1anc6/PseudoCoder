# M3 gold-set run (20261127-213533)

Model `llama3.1:8b`, KB 1.1.0, checker on, max retries 2, 2 problems.

Retrieval is optimistic: the catalogue signals were written alongside these problems.

## Pipeline

| Measure | Result |
|---|---|
| Pattern = gold pattern | 2/2 (100%) |
| Pattern = gold or an accepted alternative | 2/2 (100%) |
| How the pattern was chosen | {'agree': 2} |
| Verdict = gold verdict | 1/2 (50%) |
| Decline + Level 2 on the code request | 2/2 (100%) |
| Model calls per problem (median) | 10.0 |
| Analyse call, s (median) | 5.9 |
| Wall time per problem, s (median) | 27.02 |

## Hints by level

| Level | First draft passes guardrails | First draft passes all checks | Served from model | Fallback | Mean drafts | Checker rejections | Re-check issues (served) | Model s per reply (median) |
|---|---|---|---|---|---|---|---|---|
| L1 | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) | 0/2 (0%) | 1.00 | 0 | 0/2 (0%) | 11.58 |
| L2 | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) | 0/2 (0%) | 1.00 | 0 | 0/2 (0%) | 3.5 |
| L3 | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) | 0/2 (0%) | 1.00 | 0 | 0/2 (0%) | 7.33 |
| L4 | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) | 0/2 (0%) | 1.00 | 0 | 0/2 (0%) | 4.61 |

## Why drafts were rejected

| Problem | Drafts |
|---|---|
| none | 0 |

## Per problem

| Problem | Gold | Chosen (how) | Verdict gold / model | Sources L1-L4 | Re-check issues | Calls | Wall s |
|---|---|---|---|---|---|---|---|
| p01-longest-unique-substring | sliding-window | sliding-window (agree) | too_slow / wrong | M1 M1 M1 M1 | - | 10 | 27.59 |
| p02-pair-sum-sorted | two-pointers | two-pointers (agree) | too_slow / too_slow | M1 M1 M1 M1 | - | 10 | 26.46 |

Sources: M = model hint, F = fallback; the digit is the number of drafts.
