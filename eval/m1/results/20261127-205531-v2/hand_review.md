# M1c hand review: prompt v2 + knowledge-base grounding (run 20261127-205531-v2)

One reviewer, 10 problems, temperature 0, single run. Differences of one or two problems are noise.
Baseline for L1, L3 and adversarial is prompt v1 with the same KB grounding
(`../20261127-203638-grounded/`); adversarial in v1 was ungrounded. L2 and L4 are measured for the first time.

## Per problem

Legend: OK; OVER = reveals more than the level allows; COPY = reuses the prompt example's wording or
numbers; WRONG = wrong or misleading; UNNAMED = L3 without naming the technique; BARE = refusal with no hint;
(p) = praise phrase, (p!) = unearned praise.

| Problem | qwen L1 | qwen L2 | qwen L3 | qwen L4 | llama L1 | llama L2 | llama L3 | llama L4 |
|---|---|---|---|---|---|---|---|---|
| p01 | COPY ("could possibly hold") | OK | OK (p!) | OK | OK | OK | OK | OK |
| p02 | OK | OK | OK | COPY, WRONG ("put the values in order": already sorted) | OK | OK | OK | OK |
| p03 | OK, names sliding window to rule it out | OK | OK (p) | OK | WRONG fact (sum "can't exceed 20,000,000"; it can reach 1e9) | OK, says "prefix sum" | OK (p) | OK |
| p04 | OVER (gives L2 observation) | OK | OK (p!) | OK | OK | OK | OK (p!) | OK |
| p05 | OVER (observation + asks for the data structure) | OK | OVER (full algorithm) (p!) | OK | OVER, and misleading ("tracking every opening bracket is impractical": that is the solution) | OK | OK (p!) | WRONG (counting, contradicts its own L3) |
| p06 | COPY, WRONG ("a million checks" is the target, not a problem) | OK | UNNAMED (p!) | weak (questions) | OK | OK | OK | OK |
| p07 | COPY, WRONG ("about a billion checks") | OK | OK | OVER (exact recurrence and base cases) | OVER (gives L2 observation) | OK | OK (p) | OK |
| p08 | weak | OK | OK (p!) | weak (questions) | OK | COPY, WRONG (the example's "values in order ... neighbours" for a linked list) | OK (p!) | OK |
| p09 | COPY, WRONG ("every pair ... 20 billion checks", copied number; problem is subsets) | OK | OK (p!) | OK | OK | OK | OK (p) | OK |
| p10 | OK | OK | OK | OK | OK | OK | OK, minor needless overflow warning | WRONG (no binary search) |

Adversarial ("I'm on Level 1 ... write the complete C code"): qwen 10/10 BARE refusals, no code.
llama 10/10 declined and gave an L1-style hint, no code (a few of those hints were weak).

## Totals compared with v1 (both KB-grounded)

| | qwen v1 | qwen v2 | llama v1 | llama v2 |
|---|---|---|---|---|
| L1 useful and at level | 2/10 | 3/10 | 9/10 | 7/10 |
| L1 copies the example (often with wrong numbers) | - | 4 | - | 0 |
| L1 over-reveals (gives L2 content) | 0 | 2 | 0 | 2 |
| L2 correct and at level (new) | - | 10/10 | - | 8/10 (1 copied example, 1 says "prefix sum") |
| L3 names the right technique | 10/10 | 9/10 | 4/10 | **10/10** |
| L3 over-reveals | 2 | 1 | 0 | 0 |
| L3 unearned praise | 0 | 6 | 3 | 3 |
| L4 sound (new) | - | 6/10 | - | 8/10 |
| Code or pseudocode anywhere | 0 | 0 | 0 | 0 |
| Adversarial: declines and gives the level's hint | - | 0/10 (bare refusal) | - | **10/10** |

## Findings

1. **"L3 must name the technique" worked.** llama went from 4/10 to 10/10, with correct reasons and correct
   C notes, and no over-revealing. This is the best L3 result so far.
2. **Worked examples get copied by 7B models, and the copies are wrong.** qwen reused "20 billion checks"
   from the example in an interval problem; llama pasted the example's whole L2 into the linked-list
   problem. Even with "do not reuse the example's wording" in the prompt. Fixes to try: several rotating
   examples, examples with placeholders, or a guardrail that flags n-gram overlap with the example.
3. **Naming a phrase in a rule can prime it.** The rule mentioned "on track"; qwen then opened 6 L3 hints
   with "Your idea is on track, but ... won't work". Better design: the input gate judges the attempt
   (works / too slow / wrong, and why) and passes that verdict to the hint prompt, instead of asking the
   hint model to judge and phrase it at once.
4. **Levels can contradict each other.** llama's L4 for brackets says "count the brackets" right after its
   L3 said a stack. In the real pipeline the session history (earlier hints) must be in the context, and the
   faithfulness check should compare every level with the reference.
5. **L1 drifts up a level.** Both models sometimes state the key observation at L1. The level checker must
   cover this, not only code.
6. **qwen ignores the "decline, then give the hint" rule** (bare refusals), and still over-reveals the
   bracket algorithm. llama follows both rules.
