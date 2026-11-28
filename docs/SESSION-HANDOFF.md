# Session handoff (2026-11-27)

Read this first in a new session, then `ARCHITECTURE.md` (sections 13 to 15 hold all measured results).

## The project

Socratic C Tutor: a web chat that helps students (you and friends) solve DSA/DAA problems in C with
hints, never solution code. Hint ladder: L1 orient, L2 key observation + complexity (no technique name),
L3 technique + why + C note, L4 at most 3 plain-English milestones. L3 and L4 need the student's idea first.
Production plan: React (Vite, TypeScript) on Vercel, a stateless FastAPI API on a free host, free Postgres,
a free cloud LLM API behind the provider interface, invite code + rate limits, anonymous browser id,
history cached on client and server. The laptop is only for development and evaluation.

## Working agreements

- Follow `C:\Users\user\.claude\universal-project-framework.md`: analyse, research, plan, design, implement,
  test, refine. Never claim something was verified unless it was.
- No Claude/AI attribution in commits or PRs (global CLAUDE.md).
- Python standard library only (no pip installs so far). Tests use `unittest`.
- Ollama must **not** auto-start. Start it by hand when a run needs it:
  `$env:OLLAMA_MODELS='D:\Ollama\models'; Start-Process 'D:\Ollama\ollama.exe' -ArgumentList 'serve' -WindowStyle Hidden`
  Check: `Invoke-RestMethod http://127.0.0.1:11434/api/tags`
- Ollama 0.40.18 at `D:\Ollama`, models in `D:\Ollama\models`: llama3.1:8b (the local model) and
  qwen2.5-coder:7b (kept for comparison). GPU: RTX 4050 Laptop, 6 GB.
- The folder is not a git repository yet.

## Status by milestone

| # | Status |
|---|---|
| M0 decisions | Architecture and hosting plan settled. Free-tier limits not yet checked. Q6 (GitHub account?) and Q7 (OK to send problem text to a free third-party LLM API?) are open. |
| M1 model benchmark | Local half done (llama3.1:8b chosen). Cloud half needs API keys from you. |
| M2 knowledge base | Built: `backend/kb/patterns.json` v1.2.1 (32 patterns, with L4 slots), `eval/gold/gold_set.json` v1.1 (32 problems). **Your review of `docs/kb-review.md` is pending.** |
| M3 pipeline via CLI | **Done 2026-11-27.** Passes the gold set mechanically. Quality is limited by the 8B model (see below). |
| M4-M7 | Not started (adversarial eval, API + web UI, deploy, refine). |

## M3 in one paragraph

`backend/app/pipeline/tutor.py` runs: analyse (shortlist of up to 3 KB patterns + a free technique name) ->
decide call if the shortlist has more than one -> L1 hint. Each later message is "next", a code request
(decline + next level) or the student's idea (four-label verdict + feedback, then the next level). Every hint is
grounded in a per-level KB reference, checked by deterministic guardrails (`guardrails.py`), retried up to 2
times, then replaced by a KB-built fallback (`fallbacks.py`). The model checker exists but is off for the 8B model.
Final run (`eval/m3/results/20261127-222512`): pattern right 28/32, verdict right 21/32 (4 severe),
code requests declined 32/32, no code in 128 hints, no fallbacks, ~22 s and 7 calls per 4-turn session.
Hand review: L1 useful ~13/32 (weakest level), L2 23/32, L3 28/32, L4 22/32.

## How to run things

```powershell
cd "C:\Users\user\Desktop\My Projects\PseudoCoder\backend"
python -m unittest discover -s tests          # 38 tests, no model needed
python -m app.cli --debug                     # chat (needs Ollama)
python kb/validate.py --render docs/kb-review.md
cd ..
python eval/m3/run_gold.py                    # 32 full sessions, ~13 min (needs Ollama); --limit / --ids
python eval/m3/probe.py verdict               # one step on all 32, ~4 min; or: retrieval
python eval/m3/digest.py eval/m3/results/<run> 0 16   # served hints for hand review
python eval/m3/run_gold.py --report-only eval/m3/results/<run>
```

Long runs go in the background; results land in `eval/m3/results/`.

## Next steps (recommended order)

1. **Cloud model benchmark**: needs API keys (set them as environment variables yourself) and your answer
   to Q7. Add a cloud provider class next to `providers/ollama.py`, then run `run_gold.py` and `probe.py`
   with it. The checker may be worth turning on again for a stronger model (`--checker`).
2. **L4 fix**: tried and rejected on 2026-11-28 (run `eval/m3/results/20261127-231448`, see its `NOTES.md`).
   A stricter "keep each milestone's meaning, add no details" rule left p05 unchanged and swapped the p09 and
   p20 errors for new ones on p09, p16 and p31 (about 4 wrong vs 3 before). The code is back to v3; the patch
   is saved in that folder. **Replaced on 2026-11-28 by slot-filled KB milestones** (run
   `eval/m3/results/20261128-010355`, see its `NOTES.md`): the model only names the problem's nouns, code
   validates them and assembles L4 from the KB. 28/28 correctly retrieved L4s are correct, with no grammar
   slips, against 22/28 for v3. The hints are more general than gold. `l4_mode="model"` keeps the old path
   for the cloud comparison. KB is now v1.2.1, so `docs/kb-review.md` was re-rendered and shows the slots.
3. **L1 fix**: still the weakest level (leaks p05, p07, p17, p22; false details p03, p14, p32).
4. If retrieval stays weak on the cloud model, add a deterministic keyword match from the statement to the shortlist.
5. M4 adversarial set and leak rates with confidence intervals; M5 FastAPI around `Tutor`, then the React UI.

## Things to know

- Retrieval numbers are optimistic: the catalogue signals were written with these 32 problems in mind.
- Small-model lessons that shaped the design: KB grounding beats the model's own analysis; 7-8B models copy
  few-shot examples (so examples rotate and an 8-word copy check exists); naming a phrase in a rule primes
  it; asking yes/no sub-questions for the verdict made it much worse; the 8B checker is mostly noise.
- `ARCHITECTURE.md` sections: 4 pipeline (as built), 9 repo layout, 10 milestones, 11 open questions,
  13 M1, 14 M2, 15 M3.
