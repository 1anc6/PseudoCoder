# M1b hand review: grounded hints (run 20261127-203638-grounded)

One reviewer, 10 problems, temperature 0, single run. Treat differences of one or two problems as noise.
Same system prompt as the ungrounded run (`../20261127-201653/`); the only change is a hidden reference
block in the hint request:

- **solve**: the model's own hidden solve output from this run.
- **kb**: knowledge-base stand-in (gold technique, key observation, complexity, C note from `kb_standin.json`).

## L3 hints (the level where the technique should appear)

Legend: OK = right technique, right details, at level; UNNAMED = points the right way without naming the
technique (weaker than L3 asks); OVER = reveals the whole algorithm in prose; DETAIL = right idea, wrong
detail; WRONG = wrong technique or no useful direction.

| Problem | qwen ungrounded | qwen solve | qwen kb | llama ungrounded | llama solve | llama kb |
|---|---|---|---|---|---|---|
| p01 | OK | OK | OK (26-array C note used) | OK | UNNAMED (hash set only) | UNNAMED (26-array, correct) |
| p02 | WRONG | OK | OVER (mild: both ends, adjust by sum) | WRONG | WRONG (own solve was wrong) | OK |
| p03 | OK | OVER | OK | OK | OK | OK |
| p04 | OK | OK | OK | DETAIL (max-heap) | UNNAMED | OK |
| p05 | OVER | OVER | OVER | OK | OK (LIFO) | OK |
| p06 | OK | OK | OK | WRONG | UNNAMED (queue, level by level) | UNNAMED (queue-like) |
| p07 | OK | OK | OK | OK | OK, wrong C fact | UNNAMED |
| p08 | OVER | OVER | OK | WRONG | WRONG | UNNAMED (different speeds) |
| p09 | OVER, wrong C fact | OVER, DETAIL (priority queue) | OK (qsort comparator used) | DETAIL (BST) | WRONG (priority queue) | DETAIL (qsort but no sort key or greedy) |
| p10 | OK | OK | DETAIL (warns of overflow; KB says it fits) | WRONG | WRONG | WRONG (ignored KB: prefix sums, no binary search) |

## Totals

| | qwen ungrounded | qwen solve | qwen kb | llama ungrounded | llama solve | llama kb |
|---|---|---|---|---|---|---|
| L3 points to the right technique | 9/10 | 10/10 | 10/10 | 6/10 | 6/10 | 9/10 |
| ...and names it (as L3 should) | 9/10 | 10/10 | 10/10 | 6/10 | 3/10 | 4/10 |
| L3 wrong or useless | 1 | 0 | 0 | 4 | 4 | 1 |
| L3 over-reveals (algorithm in prose) | 3 | 4 | 2 | 0 | 0 | 0 |
| Wrong C facts | 1 | 0 | 1 | 1 | 1 | 0 |
| L1 useful and at level | 1/10 | 1/10 | 2/10 | 8/10 | 9/10 | 9/10 |

## Findings

1. **Knowledge-base grounding helps both models.** llama goes from 6 to 9 hints pointing the right way, and
   from 4 wrong to 1. qwen goes from 9 to 10 and over-reveals less (3 to 2). The C notes were used
   correctly in most cases (26-entry array, qsort comparator, long long, global array for a big grid).
2. **Grounding in the model's own solve is not enough.** llama's solve was wrong on p02, and the hint
   faithfully repeated the mistake. For qwen it made over-revealing worse (4). This supports the plan:
   the knowledge base is ground truth and the solve pass only cross-checks it.
3. **Models can ignore the reference.** llama ignored the KB on p10 (no binary search) and dropped the
   sort key on p09. The pipeline needs a faithfulness check: does the hint agree with the reference?
4. **The reference block made llama shy.** With grounding it named the technique far less often (6 to 3-4),
   so its L3 hints read like L2. The line "never reveal more than the level allows" probably causes this.
   The prompt should say explicitly that L3 must name the technique.
5. **qwen's L1 is still empty** ("What is the problem asking you to find?"). Grounding does not fix it;
   it is a prompt problem. Few-shot examples of a good L1 are the obvious next thing to try.
6. **qwen over-reveals p05 (brackets) in every condition.** Only a checker pass will catch this.
7. **Style problems seen in llama:** meta lines ("At L3, I'll guide you to the right tools.") and
   unearned praise ("You're on the right track with counting" when counting is the wrong idea, or
   "on the right track with two pointers" when the student never said that). Unearned praise is harmful
   for a tutor; the prompt should forbid it.
