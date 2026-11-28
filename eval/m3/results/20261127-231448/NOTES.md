# Run 20261127-231448: L4 prompt v3.1 experiment (rejected)

**Change tested** (`prompt-v3.1.patch`, now reverted): a stricter L4 rule ("one milestone per reference
milestone, keep each meaning, only adapt names, add no unstated details, take the steps from the reference
not the earlier hints") and the KB milestones listed one per line. The verdict, checker and L1-L3 prompts
were byte-identical to v3, so only the grounded L4 hint changed.

**Pipeline numbers** were identical to the v3 baseline `20261127-222512` (pattern 28/32 incl. alternatives,
verdict 21/32), so the L4 comparison is clean. Temperature 0, seed 42. One L4 fallback (p10, a retrieval miss,
3 drafts too long).

**Hand review of L4** (lead, from `l4_compare.md`; 28 correctly retrieved problems, one run each):

| | v3 baseline | v3.1 |
|---|---|---|
| Sound | 22 | ~19 |
| Partly right | 3 | ~5 (p06, p11, p17, p20, p29) |
| Wrong | 3 (p05, p09, p20) | ~4 (p05, p09, p16, p31) |

- Fixed: p20 no longer reads capacity 0; p09 step 1 now orders by end time.
- Not fixed: p05 is word for word the same ("for each type of bracket").
- New errors: p09 step 2 keeps intervals that "end after the previously chosen one"; p16 detaches nodes
  "from the end of the first list"; p31 sets "the distance from city 1 to each city as 0".
- Weaker: p17 suggests checking pairs across halves directly; p11 looks up "its sum"; p29 mixes all-pairs
  and single-source steps.

**Conclusion:** the 8B model does not follow "add no details"; it keeps inventing specifics, just different
ones. Not kept. Remaining L4 options: serve the KB milestones with deterministic name substitution only
(no invented specifics, but generic, like the fallback), or re-test L4 on a stronger cloud model.
