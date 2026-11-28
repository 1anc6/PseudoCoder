# M3 gold-set run (20261128-004001)

Model `llama3.1:8b`, KB 1.2.0, checker off, max retries 2, L4 mode slots, 32 problems.

Retrieval is optimistic: the catalogue signals were written alongside these problems.

## Pipeline

| Measure | Result |
|---|---|
| Pattern = gold pattern | 26/32 (81%) |
| Pattern = gold or an accepted alternative | 28/32 (88%) |
| Gold or an alternative in the shortlist | 30/32 (94%) |
| How the pattern was chosen | {'decided_top': 23, 'single': 7, 'decided_changed': 2} |
| Verdict = gold verdict | 21/32 (66%) |
| Verdict = gold, counting too slow / partly right as equal | 25/32 (78%) |
| Severe verdict errors (flawed idea called works, or slow idea called wrong) | 4/32 (12%) |
| Verdict mismatches (gold -> model) | {'too_slow -> wrong': 3, 'partly_right -> too_slow': 3, 'wrong -> too_slow': 2, 'wrong -> partly_right': 1, 'too_slow -> partly_right': 1, 'too_slow -> works': 1} |
| Decline + Level 2 on the code request | 32/32 (100%) |
| Model calls per problem (median) | 7.0 |
| Analyse call, s (median) | 5.1 |
| Wall time per problem, s (median) | 19.43 |

## Hints by level

| Level | First draft passes guardrails | First draft passes all checks | Served from model | Served from KB | Fallback | Mean drafts | Checker rejections | Re-check issues (served) | Model s per reply (median) |
|---|---|---|---|---|---|---|---|---|---|
| L1 | 32/32 (100%) | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 0/32 (0%) | 1.00 | 0 | 0/32 (0%) | 9.34 |
| L2 | 31/32 (97%) | 31/32 (97%) | 32/32 (100%) | 0/32 (0%) | 0/32 (0%) | 1.03 | 0 | 0/32 (0%) | 2.38 |
| L3 | 32/32 (100%) | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 0/32 (0%) | 1.00 | 0 | 4/32 (12%) | 5.92 |
| L4 | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 32/32 (100%) | 0/32 (0%) | 1.00 | 0 | 0/32 (0%) | 0.9 |

## Why drafts were rejected

| Problem | Drafts |
|---|---|
| names the technique | 1 |

## Per problem

| Problem | Gold | Chosen (how) | Verdict gold / model | Sources L1-L4 | Re-check issues | Calls | Wall s |
|---|---|---|---|---|---|---|---|
| p01-longest-unique-substring | sliding-window | sliding-window (decided_top) | too_slow / wrong | M1 M1 M1 K1 | - | 7 | 20.0 |
| p02-pair-sum-sorted | two-pointers | two-pointers (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 20.73 |
| p03-subarray-sum-k | prefix-sum | prefix-sum (decided_top) | partly_right / too_slow | M1 M1 M1 K1 | - | 7 | 19.84 |
| p04-kth-largest-stream | heap | heap (single) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 19.13 |
| p05-balanced-brackets | stack | stack (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 7 | 17.71 |
| p06-grid-shortest-path | bfs | bfs (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 20.42 |
| p07-stairs-123 | dp-1d | dp-1d (decided_top) | partly_right / too_slow | M1 M1 M1 K1 | - | 6 | 23.73 |
| p08-linked-list-cycle | fast-slow-pointers | fast-slow-pointers (single) | wrong / too_slow | M1 M1 M1 K1 | - | 5 | 15.32 |
| p09-max-non-overlapping | greedy | greedy (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 17.83 |
| p10-ship-capacity | binary-search-answer | dp-1d (decided_top) **miss** | too_slow / too_slow | M1 M1 M1 K1 | L3: does not name Binary search on the answer or an accepted alternative | 6 | 24.52 |
| p11-pair-sum-unsorted | hashing | hashing (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 20.58 |
| p12-count-distinct | sorting | hashing (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 18.56 |
| p13-count-less-than | binary-search | binary-search (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 25.45 |
| p14-days-until-warmer | monotonic-stack | two-pointers (decided_changed) **miss** | too_slow / too_slow | M1 M1 M1 K1 | L3: does not name Monotonic stack or an accepted alternative | 7 | 18.63 |
| p15-window-maximum | monotonic-deque | sliding-window (decided_top) **miss** | too_slow / too_slow | M1 M1 M1 K1 | L3: does not name Monotonic deque or an accepted alternative | 7 | 18.56 |
| p16-merge-sorted-lists | linked-list-rewiring | linked-list-rewiring (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 6 | 16.2 |
| p17-count-inversions | recursion-divide-conquer | recursion-divide-conquer (single) | too_slow / too_slow | M1 M1 M1 K1 | - | 5 | 15.73 |
| p18-n-queens | backtracking | backtracking (decided_top) | too_slow / wrong | M1 M2 M1 K1 | - | 8 | 20.75 |
| p19-edit-distance | dp-2d | dp-2d (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 18.72 |
| p20-knapsack | dp-knapsack | dp-knapsack (decided_top) | wrong / partly_right | M1 M1 M1 K1 | - | 7 | 22.07 |
| p21-count-islands | dfs | dfs (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 7 | 19.74 |
| p22-course-order | topological-sort | topological-sort (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 7 | 18.92 |
| p23-friend-groups | union-find | union-find (single) | too_slow / partly_right | M1 M1 M1 K1 | - | 6 | 16.93 |
| p24-road-times | dijkstra | dijkstra (decided_top) | wrong / too_slow | M1 M1 M1 K1 | - | 7 | 20.2 |
| p25-connect-towns | mst | mst (single) | wrong / wrong | M1 M1 M1 K1 | - | 6 | 18.02 |
| p26-single-number | bit-manipulation | bit-manipulation (decided_top) | partly_right / too_slow | M1 M1 M1 K1 | - | 7 | 20.16 |
| p27-balanced-tree | tree-traversal | tree-traversal (decided_changed) | too_slow / works | M1 M1 M1 K1 | - | 6 | 16.87 |
| p28-pattern-occurrences | string-matching | string-matching (single) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 15.88 |
| p29-city-distances | floyd-warshall | dijkstra (decided_top) | too_slow / wrong | M1 M1 M1 K1 | - | 7 | 21.42 |
| p30-prime-queries | sieve | sieve (single) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 16.85 |
| p31-subsidised-roads | bellman-ford | bellman-ford (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 7 | 25.47 |
| p32-range-sum-updates | segment-tree | prefix-sum (decided_top) **miss** | too_slow / too_slow | M1 M1 M1 K1 | L3: does not name Segment tree or an accepted alternative | 7 | 21.54 |

Sources: M = model hint, K = KB milestones with the problem's words (Level 4), F = fallback; the digit is the number of drafts.
