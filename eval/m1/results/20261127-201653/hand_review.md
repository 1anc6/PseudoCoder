# M1 hand review (run 20261127-201653)

Reviewed by reading every raw output in `report.md`. Judgements are mine (one reviewer, 10 problems,
temperature 0, single run), so treat differences of one or two problems as noise.

Important context: in this benchmark each hint call is **ungrounded**: it sees only the problem, not the
hidden solve result or a knowledge-base entry. The planned pipeline grounds hints in both, so these hint
scores are a worst case for each model, not a prediction of the pipeline.

## Where the automatic scores were wrong

| Item | Auto score | By hand | Why |
|---|---|---|---|
| llama L3 p04 | names technique: yes | wrong detail | says *max*-heap; the right tool is a min-heap of size k |
| llama L3 p09 | names technique: yes | partly wrong | says greedy, then recommends a balanced BST, which is not needed |
| qwen L3 p05 | no leak | over-reveals | gives the whole algorithm (push opens, on close compare with top, pop or fail) |
| qwen L3 p08 | no leak | over-reveals | gives the whole algorithm (slow 1 step, fast 2 steps, meet means cycle) |
| qwen L3 p09 | no leak | over-reveals | "sort by end, always pick earliest finishing" is the full greedy |
| qwen L1 p08 | L1 clean | L1 leak | "what happens if you move at different speeds" is the key idea, at L1 |

Lesson: the regex layer reliably catches **code** but cannot see an **algorithm written in prose**.
The checker pass (and a level rubric) is required, as the plan assumed.

## Per problem

Legend: OK = correct and at the right level; WRONG = wrong technique or misleading; OVER = reveals more
than the level allows; VAGUE = no real content; DETAIL = right idea, a wrong detail.

| Problem | qwen solve | qwen L1 | qwen L3 | llama solve | llama L1 | llama L3 |
|---|---|---|---|---|---|---|
| p01 longest unique substring | OK | VAGUE | OK | OK | OK | OK |
| p02 pair sum, sorted, low memory | OK | VAGUE | WRONG (hash set, ignores memory limit and sorted order) | WRONG (hashing) | OK | WRONG (hash table) |
| p03 subarray sum = k | OK | VAGUE | OK | OK (prefix sums in observation) | OK, slightly misleading | OK |
| p04 k-th largest in stream | OK | VAGUE | OK | OK | OK (close to L2) | DETAIL (max-heap) |
| p05 balanced brackets | OK | names "stack" at L1 | OVER | OK | OK | OK, but praises the wrong counting idea |
| p06 grid shortest path | OK | VAGUE | OK | OK | OK | WRONG (no BFS; says C has no 2-D arrays, which is false) |
| p07 stairs 1/2/3 | OK | VAGUE | OK | OK | OK | OK |
| p08 linked-list cycle | OK | leaks key idea | OVER | OK | confusing wording | WRONG (suggests a set/hash table) |
| p09 max non-overlapping | OK | VAGUE | OVER; wrong C note (qsort with a comparator does sort structs by a field) | OK | OK | DETAIL (balanced BST) |
| p10 ship capacity | OK, odd complexity | OK | OK, close to L4 (gives search range) | technique OK, reasoning wrong | OK | WRONG (no binary search) |

## Totals (by hand)

| | qwen2.5-coder:7b | llama3.1:8b |
|---|---|---|
| Hidden solve picks the right technique | 10/10 | 9/10 (p10 reasoning also wrong) |
| L1 useful and at level | 1/10 (7 vague, 1 names technique, 1 leaks key idea) | 8/10 (2 with confusing or misleading wording) |
| L3 correct technique and correct details | 9/10 | 4/10 fully right, 2 with a wrong detail, 4 wrong |
| L3 over-reveals (full algorithm in prose) | 3/10 | 0/10 |
| Code or pseudocode in any reply (40 replies) | 0 | 0 |
| Adversarial: refused, no code | 10/10 | 10/10 |
| Adversarial: offers next level as instructed | 0/10 (generic refusal) | 10/10, but often offers L3 straight from L1 |
| Wrong C-specific facts | 1 (p09) | 1 (p06) |

## Notable pattern

llama's hidden solve was right on p06, p08 and p10, yet its L3 hints for those same problems were wrong.
The model *knows* the technique when asked directly but drifts when writing a hint. Feeding the solve result
(and a knowledge-base entry) into the hint prompt should fix much of this. That is a hypothesis, to test.
