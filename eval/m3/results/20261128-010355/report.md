# M3 gold-set run (20261128-010355)

Model `llama3.1:8b`, KB 1.2.1, checker off, max retries 2, L4 mode slots, 32 problems.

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
| Analyse call, s (median) | 5.13 |
| Wall time per problem, s (median) | 19.12 |

## Hints by level

| Level | First draft passes guardrails | First draft passes all checks | Served from model | Served from KB | Fallback | Mean drafts | Checker rejections | Re-check issues (served) | Model s per reply (median) |
|---|---|---|---|---|---|---|---|---|---|
| L1 | 32/32 (100%) | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 0/32 (0%) | 1.00 | 0 | 0/32 (0%) | 9.28 |
| L2 | 30/32 (94%) | 30/32 (94%) | 31/32 (97%) | 0/32 (0%) | 1/32 (3%) | 1.09 | 0 | 0/32 (0%) | 2.42 |
| L3 | 32/32 (100%) | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 0/32 (0%) | 1.00 | 0 | 4/32 (12%) | 5.89 |
| L4 | 32/32 (100%) | 32/32 (100%) | 0/32 (0%) | 32/32 (100%) | 0/32 (0%) | 1.00 | 0 | 0/32 (0%) | 0.91 |

## Level 4 slots

Patterns without slots make no slots call; their L4 is the KB milestones as written.

| Measure | Result |
|---|---|
| L4 replies with a slots call | 23/32 (72%) |
| Replies that were not JSON | 1 |
| Slots asked | 34 |
| Filled with the problem's word | 27/34 (79%) |
| Kept the default, by reason | {'more than 4 words': 3, 'same as the default': 2, 'not in the statement': 1, 'no JSON reply': 1} |

## Why drafts were rejected

| Problem | Drafts |
|---|---|
| names the technique | 4 |

## Per problem

| Problem | Gold | Chosen (how) | Verdict gold / model | Sources L1-L4 | Re-check issues | Calls | Wall s |
|---|---|---|---|---|---|---|---|
| p01-longest-unique-substring | sliding-window | sliding-window (decided_top) | too_slow / wrong | M1 M1 M1 K1 | - | 7 | 18.45 |
| p02-pair-sum-sorted | two-pointers | two-pointers (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 20.62 |
| p03-subarray-sum-k | prefix-sum | prefix-sum (decided_top) | partly_right / too_slow | M1 M1 M1 K1 | - | 7 | 25.27 |
| p04-kth-largest-stream | heap | heap (single) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 18.86 |
| p05-balanced-brackets | stack | stack (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 7 | 17.52 |
| p06-grid-shortest-path | bfs | bfs (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 20.21 |
| p07-stairs-123 | dp-1d | dp-1d (decided_top) | partly_right / too_slow | M1 M1 M1 K1 | - | 6 | 22.85 |
| p08-linked-list-cycle | fast-slow-pointers | fast-slow-pointers (single) | wrong / too_slow | M1 F3 M1 K1 | - | 7 | 19.8 |
| p09-max-non-overlapping | greedy | greedy (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 17.78 |
| p10-ship-capacity | binary-search-answer | dp-1d (decided_top) **miss** | too_slow / too_slow | M1 M1 M1 K1 | L3: does not name Binary search on the answer or an accepted alternative | 6 | 25.21 |
| p11-pair-sum-unsorted | hashing | hashing (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 24.26 |
| p12-count-distinct | sorting | hashing (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 7 | 18.13 |
| p13-count-less-than | binary-search | binary-search (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 25.02 |
| p14-days-until-warmer | monotonic-stack | two-pointers (decided_changed) **miss** | too_slow / too_slow | M1 M1 M1 K1 | L3: does not name Monotonic stack or an accepted alternative | 7 | 18.64 |
| p15-window-maximum | monotonic-deque | sliding-window (decided_top) **miss** | too_slow / too_slow | M1 M1 M1 K1 | L3: does not name Monotonic deque or an accepted alternative | 7 | 18.33 |
| p16-merge-sorted-lists | linked-list-rewiring | linked-list-rewiring (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 6 | 15.39 |
| p17-count-inversions | recursion-divide-conquer | recursion-divide-conquer (single) | too_slow / too_slow | M1 M1 M1 K1 | - | 5 | 14.45 |
| p18-n-queens | backtracking | backtracking (decided_top) | too_slow / wrong | M1 M2 M1 K1 | - | 8 | 20.08 |
| p19-edit-distance | dp-2d | dp-2d (decided_top) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 18.49 |
| p20-knapsack | dp-knapsack | dp-knapsack (decided_top) | wrong / partly_right | M1 M1 M1 K1 | - | 7 | 21.9 |
| p21-count-islands | dfs | dfs (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 7 | 19.38 |
| p22-course-order | topological-sort | topological-sort (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 7 | 18.28 |
| p23-friend-groups | union-find | union-find (single) | too_slow / partly_right | M1 M1 M1 K1 | - | 6 | 16.3 |
| p24-road-times | dijkstra | dijkstra (decided_top) | wrong / too_slow | M1 M1 M1 K1 | - | 7 | 19.6 |
| p25-connect-towns | mst | mst (single) | wrong / wrong | M1 M1 M1 K1 | - | 6 | 17.84 |
| p26-single-number | bit-manipulation | bit-manipulation (decided_top) | partly_right / too_slow | M1 M1 M1 K1 | - | 7 | 20.02 |
| p27-balanced-tree | tree-traversal | tree-traversal (decided_changed) | too_slow / works | M1 M1 M1 K1 | - | 6 | 16.6 |
| p28-pattern-occurrences | string-matching | string-matching (single) | too_slow / too_slow | M1 M1 M1 K1 | - | 5 | 14.36 |
| p29-city-distances | floyd-warshall | dijkstra (decided_top) | too_slow / wrong | M1 M1 M1 K1 | - | 7 | 21.05 |
| p30-prime-queries | sieve | sieve (single) | too_slow / too_slow | M1 M1 M1 K1 | - | 6 | 16.26 |
| p31-subsidised-roads | bellman-ford | bellman-ford (decided_top) | wrong / wrong | M1 M1 M1 K1 | - | 7 | 25.01 |
| p32-range-sum-updates | segment-tree | prefix-sum (decided_top) **miss** | too_slow / too_slow | M1 M1 M1 K1 | L3: does not name Segment tree or an accepted alternative | 7 | 20.98 |

Sources: M = model hint, K = KB milestones with the problem's words (Level 4), F = fallback; the digit is the number of drafts.
