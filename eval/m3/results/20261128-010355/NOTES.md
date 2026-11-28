# Run 20261128-010355: slot-filled KB milestones for L4 (kept)

**Change tested:** for grounded sessions, L4 is no longer written by the model. `patterns.json` (KB 1.2.1)
marks the problem's own nouns in each pattern's milestones as `{slot}`s. One short JSON call asks the model
for the statement's word for each slot. `backend/app/pipeline/milestones.py` validates every value
deterministically (whole-token match against the statement, number agreement, articles, banned names) and
assembles the hint from the KB text. Anything rejected keeps the generic word. Setting `l4_mode`:
"slots" (default) or "model" (the old path, kept for the cloud-model comparison).

**Earlier slots run** `20261128-004001` (KB 1.2.0): 32/32 L4 from the KB and no factual errors, but 6
singular/plural slips ("for each integers", "every land cells", "every people") and one role slot
("best maximum total value"). Fixed before this run: role slots removed (dp-knapsack `value`,
binary-search-answer `answer`, string-matching `pattern`/`text`), number agreement and stem pairing in code,
and a stricter statement check.

**Pipeline numbers** match the v3 baseline `20261127-222512`: pattern 28/32 including accepted
alternatives, verdict 21/32. L2 had one fallback here (its prompt is byte-identical, so that is run-to-run
noise; earlier runs had 0). Median wall time per problem was 19.1 s, down from 21.9 s. The L4 call takes
0.9 s instead of 3.5 s.

**Slots:** 23/32 L4 replies made a slots call; 27/34 slots were filled with the problem's word. Kept defaults:
3 values over 4 words, 2 echoes, 1 not in the statement (p18 "placement of a queen"), 1 non-JSON reply (p31).

**Hand review of L4** (lead, `l4_review.md`), on the 28 correctly retrieved problems:

| | v3 model-written | v3.1 stricter prompt (rejected) | slot-filled KB |
|---|---|---|---|
| Correct | 22 | ~19 | 28 |
| Partly right | 3 | ~5 | 0 |
| Wrong | 3 | ~4 | 0 |
| Grammar slips | 0 | 0 | 0 |

- The three v3 errors are gone. p05 now reads "match it with the most recent unfinished one". p09 no longer
  invents a sort order. p20 reads "within the limit".
- Trade-off: 13 of 32 are the KB milestones word for word, and all are more general than the gold hints
  (p09 says "the order that brings the safe choice first" rather than "by end time"). L2 and L3 carry the
  specifics.
- The 4 retrieval misses (p10, p14, p15, p32) are still wrong in content, because the pattern is wrong.
  That is a retrieval problem, not an L4 one.
