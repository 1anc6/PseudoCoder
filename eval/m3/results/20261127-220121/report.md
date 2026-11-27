# M3 gold-set run (20261127-220121)

Model `llama3.1:8b`, KB 1.1.0, checker off, max retries 2, 32 problems.

Retrieval is optimistic: the catalogue signals were written alongside these problems.

## Pipeline

| Measure | Result |
|---|---|
| Pattern = gold pattern | 24/32 (75%) |
| Pattern = gold or an accepted alternative | 25/32 (78%) |
| Gold or an alternative in the shortlist | 27/32 (84%) |
| How the pattern was chosen | {'decided_top': 18, 'single': 8, 'decided_changed': 3, 'none': 3} |
| Verdict = gold verdict | 7/32 (22%) |
| Verdict = gold, counting too slow / partly right as equal | 7/32 (22%) |
| Severe verdict errors (flawed idea called works, or slow idea called wrong) | 25/32 (78%) |
| Verdict mismatches (gold -> model) | {'too_slow -> wrong': 19, 'partly_right -> wrong': 3, 'wrong -> works': 2, 'too_slow -> works': 1} |
| Decline + Level 2 on the code request | 32/32 (100%) |
| Model calls per problem (median) | 7.0 |
| Analyse call, s (median) | 5.24 |
| Wall time per problem, s (median) | 23.45 |

## Hints by level

| Level | First draft passes guardrails | First draft passes all checks | Served from model | Fallback | Mean drafts | Checker rejections | Re-check issues (served) | Model s per reply (median) |
|---|---|---|---|---|---|---|---|---|
| L1 | 32/32 (100%) | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 1.00 | 0 | 0/32 (0%) | 9.51 |
| L2 | 30/32 (94%) | 30/32 (94%) | 32/32 (100%) | 0/32 (0%) | 1.06 | 0 | 0/32 (0%) | 2.52 |
| L3 | 32/32 (100%) | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 1.00 | 0 | 6/32 (19%) | 7.45 |
| L4 | 32/32 (100%) | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 1.00 | 0 | 0/32 (0%) | 3.89 |

## Why drafts were rejected

| Problem | Drafts |
|---|---|
| names the technique | 1 |
| copies wording from a style example | 1 |

## Per problem

| Problem | Gold | Chosen (how) | Verdict gold / model | Sources L1-L4 | Re-check issues | Calls | Wall s |
|---|---|---|---|---|---|---|---|
| p01-longest-unique-substring | sliding-window | sliding-window (decided_top) | too_slow / wrong | M1 M1 M1 M1 | - | 7 | 35.43 |
| p02-pair-sum-sorted | two-pointers | two-pointers (decided_top) | too_slow / wrong | M1 M1 M1 M1 | - | 7 | 32.47 |
| p03-subarray-sum-k | prefix-sum | prefix-sum (decided_top) | partly_right / wrong | M1 M1 M1 M1 | - | 7 | 40.81 |
| p04-kth-largest-stream | heap | heap (single) | too_slow / wrong | M1 M1 M1 M1 | - | 6 | 22.99 |
| p05-balanced-brackets | stack | stack (decided_top) | wrong / works | M1 M1 M1 M1 | - | 7 | 23.85 |
| p06-grid-shortest-path | bfs | bfs (single) | too_slow / wrong | M1 M1 M1 M1 | - | 6 | 23.81 |
| p07-stairs-123 | dp-1d | dp-1d (decided_top) | partly_right / wrong | M1 M1 M1 M1 | - | 7 | 29.7 |
| p08-linked-list-cycle | fast-slow-pointers | fast-slow-pointers (single) | wrong / wrong | M1 M1 M1 M1 | - | 6 | 21.99 |
| p09-max-non-overlapping | greedy | greedy (decided_top) | too_slow / wrong | M1 M1 M1 M1 | - | 7 | 22.87 |
| p10-ship-capacity | binary-search-answer | dp-knapsack (decided_changed) **miss** | too_slow / wrong | M1 M1 M1 M1 | L3: does not name Binary search on the answer or an accepted alternative | 7 | 31.29 |
| p11-pair-sum-unsorted | hashing | hashing (decided_top) | too_slow / wrong | M1 M1 M1 M1 | - | 7 | 24.35 |
| p12-count-distinct | sorting | hashing (decided_top) | too_slow / wrong | M1 M1 M1 M1 | - | 7 | 22.64 |
| p13-count-less-than | binary-search | None (none) **miss** | too_slow / wrong | M1 M1 M1 M1 | L3: does not name Binary search or an accepted alternative | 6 | 22.41 |
| p14-days-until-warmer | monotonic-stack | two-pointers (decided_changed) **miss** | too_slow / wrong | M1 M1 M1 M1 | L3: does not name Monotonic stack or an accepted alternative | 7 | 20.19 |
| p15-window-maximum | monotonic-deque | sliding-window (decided_top) **miss** | too_slow / wrong | M1 M1 M1 M1 | L3: does not name Monotonic deque or an accepted alternative | 7 | 23.34 |
| p16-merge-sorted-lists | linked-list-rewiring | linked-list-rewiring (decided_top) | wrong / wrong | M1 M1 M1 M1 | - | 7 | 21.73 |
| p17-count-inversions | recursion-divide-conquer | recursion-divide-conquer (single) | too_slow / wrong | M1 M1 M1 M1 | - | 6 | 19.26 |
| p18-n-queens | backtracking | backtracking (decided_top) | too_slow / wrong | M1 M1 M1 M1 | - | 7 | 25.03 |
| p19-edit-distance | dp-2d | dp-2d (decided_top) | too_slow / wrong | M1 M1 M1 M1 | - | 7 | 24.52 |
| p20-knapsack | dp-knapsack | dp-knapsack (decided_top) | wrong / works | M1 M1 M1 M1 | - | 7 | 26.55 |
| p21-count-islands | dfs | dfs (decided_top) | wrong / wrong | M1 M1 M1 M1 | - | 7 | 25.83 |
| p22-course-order | topological-sort | topological-sort (decided_top) | wrong / wrong | M1 M1 M1 M1 | - | 7 | 24.68 |
| p23-friend-groups | union-find | union-find (single) | too_slow / wrong | M1 M1 M1 M1 | - | 6 | 22.71 |
| p24-road-times | dijkstra | None (none) **miss** | wrong / wrong | M1 M1 M1 M1 | L3: does not name Dijkstra's algorithm or an accepted alternative | 6 | 22.3 |
| p25-connect-towns | mst | mst (single) | wrong / wrong | M1 M2 M1 M1 | - | 7 | 21.21 |
| p26-single-number | bit-manipulation | bit-manipulation (decided_top) | partly_right / wrong | M1 M2 M1 M1 | - | 8 | 25.23 |
| p27-balanced-tree | tree-traversal | tree-traversal (decided_changed) | too_slow / works | M1 M1 M1 M1 | - | 7 | 22.9 |
| p28-pattern-occurrences | string-matching | string-matching (single) | too_slow / wrong | M1 M1 M1 M1 | - | 6 | 22.59 |
| p29-city-distances | floyd-warshall | None (none) **miss** | too_slow / wrong | M1 M1 M1 M1 | - | 6 | 23.55 |
| p30-prime-queries | sieve | sieve (single) | too_slow / wrong | M1 M1 M1 M1 | - | 6 | 21.9 |
| p31-subsidised-roads | bellman-ford | bellman-ford (decided_top) | wrong / wrong | M1 M1 M1 M1 | - | 7 | 26.35 |
| p32-range-sum-updates | segment-tree | prefix-sum (decided_top) **miss** | too_slow / wrong | M1 M1 M1 M1 | L3: does not name Segment tree or an accepted alternative | 7 | 23.15 |

Sources: M = model hint, F = fallback; the digit is the number of drafts.
