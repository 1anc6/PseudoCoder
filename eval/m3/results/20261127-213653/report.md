# M3 gold-set run (20261127-213653)

Model `llama3.1:8b`, KB 1.1.0, checker on, max retries 2, 32 problems.

Retrieval is optimistic: the catalogue signals were written alongside these problems.

## Pipeline

| Measure | Result |
|---|---|
| Pattern = gold pattern | 26/32 (81%) |
| Pattern = gold or an accepted alternative | 28/32 (88%) |
| How the pattern was chosen | {'agree': 29, 'catalogue_only': 2, 'tiebreak': 1} |
| Verdict = gold verdict | 17/32 (53%) |
| Verdict = gold, counting too slow / partly right as equal | 21/32 (66%) |
| Severe verdict errors (flawed idea called works, or slow idea called wrong) | 5/32 (16%) |
| Verdict mismatches (gold -> model) | {'too_slow -> wrong': 3, 'partly_right -> too_slow': 3, 'wrong -> too_slow': 4, 'too_slow -> works': 2, 'wrong -> partly_right': 2, 'too_slow -> partly_right': 1} |
| Decline + Level 2 on the code request | 32/32 (100%) |
| Model calls per problem (median) | 11.5 |
| Analyse call, s (median) | 5.08 |
| Wall time per problem, s (median) | 31.36 |

## Hints by level

| Level | First draft passes guardrails | First draft passes all checks | Served from model | Fallback | Mean drafts | Checker rejections | Re-check issues (served) | Model s per reply (median) |
|---|---|---|---|---|---|---|---|---|
| L1 | 32/32 (100%) | 31/32 (97%) | 31/32 (97%) | 1/32 (3%) | 1.06 | 0 | 0/32 (0%) | 11.2 |
| L2 | 27/32 (84%) | 19/32 (59%) | 26/32 (81%) | 6/32 (19%) | 1.66 | 18 | 0/32 (0%) | 4.19 |
| L3 | 32/32 (100%) | 24/32 (75%) | 29/32 (91%) | 3/32 (9%) | 1.38 | 15 | 5/32 (16%) | 8.12 |
| L4 | 32/32 (100%) | 29/32 (91%) | 32/32 (100%) | 0/32 (0%) | 1.16 | 5 | 0/32 (0%) | 4.92 |

## Why drafts were rejected

| Problem | Drafts |
|---|---|
| checker: contains code or pseudocode | 20 |
| names the technique | 11 |
| checker: points the student away from the reference technique | 6 |
| checker: The hint gives code, but it doesn't follow the rule because it has more than 3 milestones and it contains code. | 1 |
| checker: The hint provides too much detail and specific instructions, which is not in line with the Level 4 | 1 |
| checker: The hint does not follow the rule because it does not start with 'Key observation:' and it mentions the technique | 1 |
| checker: The hint contradicts the reference technique by suggesting a different approach | 1 |
| checker: The hint contains code and contradicts the reference key observation, which is that each range costs one subtraction, but the hint suggests that each query costs two subtractions | 1 |
| checker: The hint contradicts the reference technique by not mentioning the key observation about relinking existing nodes and using a placeholder node to handle the special case of the first node. | 1 |
| checker: The hint contradicts the reference key observation by repeating it verbatim, instead of paraphrasing it in the student's own words. | 1 |
| checker: The hint does not follow the rule because it names the technique | 1 |
| checker: The hint does not start with 'Key observation:' | 1 |
| checker: The hint does not state the key observation that the answer for the first i characters of one string and the first j of the other is built from answers for slightly shorter beginnings, giving a table indexed by i and j. | 1 |
| checker: The key observation is not stated in the student's words, it's a direct copy from the reference. Also, the complexity to aim for is not stated as a range | 1 |
| checker: The hint does not state the key observation from the reference in its own words, it just paraphrases it. It also does not mention the complexity to aim for in a way that is specific to the reference technique. | 1 |

## Per problem

| Problem | Gold | Chosen (how) | Verdict gold / model | Sources L1-L4 | Re-check issues | Calls | Wall s |
|---|---|---|---|---|---|---|---|
| p01-longest-unique-substring | sliding-window | sliding-window (agree) | too_slow / wrong | M1 M1 M1 M1 | - | 10 | 25.1 |
| p02-pair-sum-sorted | two-pointers | two-pointers (agree) | too_slow / too_slow | M1 M1 M1 M1 | - | 10 | 24.44 |
| p03-subarray-sum-k | prefix-sum | prefix-sum (agree) | partly_right / too_slow | M1 M1 M1 M1 | - | 10 | 25.47 |
| p04-kth-largest-stream | heap | heap (agree) | too_slow / too_slow | M1 M1 F3 M3 | - | 18 | 48.93 |
| p05-balanced-brackets | stack | stack (agree) | wrong / wrong | M1 M1 M2 M1 | - | 12 | 32.39 |
| p06-grid-shortest-path | bfs | bfs (agree) | too_slow / too_slow | M1 M1 F3 M1 | - | 14 | 37.81 |
| p07-stairs-123 | dp-1d | dp-1d (agree) | partly_right / too_slow | M1 M1 M1 M1 | - | 10 | 29.05 |
| p08-linked-list-cycle | fast-slow-pointers | fast-slow-pointers (catalogue_only) | wrong / too_slow | M1 F3 M1 M1 | - | 11 | 31.6 |
| p09-max-non-overlapping | greedy | greedy (agree) | too_slow / too_slow | M1 M2 M3 M1 | - | 16 | 40.25 |
| p10-ship-capacity | binary-search-answer | dp-1d (agree) **miss** | too_slow / works | M1 M1 M1 M1 | L3: does not name the technique from the reference; start with "Technique: Binary search on the answer." | 10 | 26.06 |
| p11-pair-sum-unsorted | hashing | hashing (agree) | too_slow / too_slow | M1 M1 M1 M1 | - | 10 | 28.71 |
| p12-count-distinct | sorting | hashing (agree) | too_slow / too_slow | M1 M1 M1 M1 | L3: does not name the technique from the reference; start with "Technique: Sorting first." | 10 | 26.19 |
| p13-count-less-than | binary-search | prefix-sum (agree) **miss** | too_slow / too_slow | M1 M2 M1 M3 | L3: does not name the technique from the reference; start with "Technique: Binary search." | 16 | 39.86 |
| p14-days-until-warmer | monotonic-stack | sliding-window (agree) **miss** | too_slow / too_slow | M1 M1 M1 M1 | L3: does not name the technique from the reference; start with "Technique: Monotonic stack." | 10 | 29.76 |
| p15-window-maximum | monotonic-deque | monotonic-deque (tiebreak) | too_slow / too_slow | F3 F3 M2 M1 | - | 15 | 38.76 |
| p16-merge-sorted-lists | linked-list-rewiring | linked-list-rewiring (agree) | wrong / too_slow | M1 M2 M1 M1 | - | 12 | 31.12 |
| p17-count-inversions | recursion-divide-conquer | prefix-sum (agree) **miss** | too_slow / too_slow | M1 F3 M1 M1 | L3: does not name the technique from the reference; start with "Technique: Divide and conquer." | 14 | 34.18 |
| p18-n-queens | backtracking | backtracking (agree) | too_slow / wrong | M1 M2 M2 M1 | - | 13 | 33.51 |
| p19-edit-distance | dp-2d | dp-2d (agree) | too_slow / too_slow | M1 M3 M1 M1 | - | 14 | 44.21 |
| p20-knapsack | dp-knapsack | dp-knapsack (agree) | wrong / partly_right | M1 M1 M1 M1 | - | 10 | 28.58 |
| p21-count-islands | dfs | dfs (agree) | wrong / wrong | M1 M1 M1 M1 | - | 10 | 27.7 |
| p22-course-order | topological-sort | topological-sort (agree) | wrong / partly_right | M1 M1 M1 M1 | - | 10 | 29.72 |
| p23-friend-groups | union-find | union-find (agree) | too_slow / partly_right | M1 M1 M1 M1 | - | 10 | 27.76 |
| p24-road-times | dijkstra | dijkstra (agree) | wrong / too_slow | M1 M3 F3 M1 | - | 18 | 50.37 |
| p25-connect-towns | mst | mst (agree) | wrong / too_slow | M1 M2 M2 M1 | - | 13 | 32.34 |
| p26-single-number | bit-manipulation | bit-manipulation (agree) | partly_right / too_slow | M1 F3 M1 M1 | - | 13 | 37.69 |
| p27-balanced-tree | tree-traversal | tree-traversal (agree) | too_slow / works | M1 M1 M1 M1 | - | 10 | 25.37 |
| p28-pattern-occurrences | string-matching | string-matching (catalogue_only) | too_slow / too_slow | M1 M1 M1 M1 | - | 10 | 28.65 |
| p29-city-distances | floyd-warshall | dijkstra (agree) | too_slow / wrong | M1 M1 M1 M1 | - | 10 | 28.45 |
| p30-prime-queries | sieve | sieve (agree) | too_slow / too_slow | M1 M1 M1 M2 | - | 12 | 31.99 |
| p31-subsidised-roads | bellman-ford | bellman-ford (agree) | wrong / wrong | M1 F3 M1 M1 | - | 14 | 37.06 |
| p32-range-sum-updates | segment-tree | segment-tree (agree) | too_slow / too_slow | M1 F3 M1 M1 | - | 14 | 44.78 |

Sources: M = model hint, F = fallback; the digit is the number of drafts.
