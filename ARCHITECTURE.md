# Socratic C Tutor: Architecture and Design (v2 draft)

Status: planning only. Nothing is built or benchmarked. Supersedes sections 5 and 6 of the v1 PDF plan.
Date: 2026-11-24.

## 1. Decisions (updated)

| Item | Decision | Status |
|---|---|---|
| Interface | Web chat | Confirmed |
| Reach | Reachable from anywhere (public HTTPS URL) | Confirmed |
| Uptime | Always on, independent of your laptop | Confirmed (2026-11-24) |
| Host | Cloud, free tiers. Laptop is NOT a permanent host | Confirmed (2026-11-24) |
| Frontend | React + TypeScript (Vite), deployed on Vercel | Confirmed React; Vercel proposed |
| Domain | Free provider subdomain (e.g. *.vercel.app) | Confirmed (2026-11-24) |
| History | Cached; client-side cache plus server copy | Confirmed "cache"; exact split proposed in section 5 |
| Users | You + friends now; may scale later | Confirmed |
| Auth | None for now; invite code + rate limits, anonymous browser ID | Confirmed |
| Language | C only | Confirmed |
| Cost | Free tools only | Confirmed |
| Model | Free cloud LLM API primary behind the provider interface. Laptop Ollama only for dev, benchmarks and offline evaluation | Proposed (changed from v1) |
| Scope now | Framework, architecture, design. No feature code yet. | Confirmed |

## 2. Tensions that shape the design

**R1. "Always on" + "free" means the model cannot be your laptop.**
Free cloud hosts cannot run a 7-8B model, so in production the model must be a free hosted LLM API. Consequences:
- Free API rate limits (requests/min, requests/day) become the main capacity limit. Published figures conflict and must be verified per provider in M0.
- Free-tier terms change, so the provider interface must make switching providers a config change, with a primary and a fallback.
- Student problems are sent to a third party. Free tiers may use inputs for training; check each provider's terms and tell friends.
- Cloud models are stronger than a local 7-8B, so guardrail checker and hint quality should improve. This is an expectation, to be measured.
- Fewer LLM calls per message matters now (each counts against a daily quota), so the pipeline should merge classify + solve into one call where possible and rely on the hint cache.

**R1b. Free hosting has sleep and storage limits (from memory, verify in M0).**
Free web services (e.g. Render) typically sleep after idle time and have an ephemeral disk, so SQLite on the host would lose data. Use a free hosted Postgres instead (e.g. Neon or Supabase; check current limits and expiry rules). The first request after a sleep is slow; the UI must show a "waking up" state.

**R2. No credentials + public URL = anyone with the link can burn your GPU.**
Design response: no accounts or passwords, but (a) an anonymous per-browser ID, (b) a shared invite code in the URL that you can rotate, (c) per-ID rate limits and a global queue cap. An invite code is a gate, not a credential system. Confirm you accept this (open question Q1).

**R3. One GPU = one or two concurrent generations.**
Design response: a job queue in front of the model with queue-position feedback in the UI. This is also the main scalability seam.

**R4. Guardrails need the full reply before the student sees it.**
Token-by-token streaming of the model output would leak before the checker runs. Design response: generate and check fully server-side, then deliver the approved hint. The UI streams progress stages ("reading problem", "choosing hint"), and may type out the approved text for feel.

## 3. System architecture

```
Browser (web chat, static SPA)
   |  HTTPS (Cloudflare Tunnel in Mode A)
   v
API service (FastAPI, stateless)
   |-- Session/identity layer (anonymous ID, invite code, rate limit)
   |-- Orchestrator (pipeline, section 4)
   |      |-- Knowledge base (versioned JSON)
   |      |-- Guardrails (deterministic filter + checker)
   |      '-- LLM provider interface: generate(prompt, tier)
   |             |-- OllamaProvider   (local GPU)
   |             |-- CloudProvider    (free API, optional fallback)
   |             '-- (future) vLLM / paid API
   |-- Job queue (in-process now; Redis/worker later)
   '-- Storage via repository layer: SQLite now -> Postgres later
```

Scalability seams, all present from day one so scaling is a config or adapter change, not a rewrite:

| Seam | Now | Later |
|---|---|---|
| LLM provider | Ollama | cloud / vLLM / multiple GPUs |
| Queue | in-process asyncio queue | Redis + worker processes |
| Storage | SQLAlchemy: SQLite local dev, free hosted Postgres in production | larger Postgres |
| Identity | anonymous browser ID | accounts / OAuth |
| API | stateless, no in-memory session state | multiple instances behind a load balancer |
| Knowledge base | JSON files, versioned | DB or search index if it outgrows files |

## 4. Request pipeline (as built in M3; code in `backend/app/pipeline/`)

1. **Input gate** (`tutor.py`). "next" and similar words ask for the next level. A short request for code, or any "ignore your rules", gets a one-line decline plus the next level. Anything else is the student's idea: under 4 words asks for more; otherwise it is judged (step 4) and unlocks the next level. L3 and L4 need an idea first. Session, rate limit and invite code come with the API in M5.
2. **Analyse** (one model call). Is it a problem, the limits, the complexity target, a shortlist of up to 3 catalogue ids, and a free technique name. Names are mapped to ids (longest name match wins), and KB patterns named in the technique join the shortlist.
3. **Decide** (one call, only when the shortlist has more than one pattern). The model checks each candidate's key observation, complexity and "Not when" lines against the problem and picks one. From here on the chosen KB pattern is ground truth.
4. **Verdict** (one call per idea). One of four labels (works, partly right, too slow, wrong) plus a short reason. Code adds a fixed lead sentence for the label; the reason is dropped if it names the technique, praises, contains code or runs long.
5. **Generate** the hint from a per-level reference (L1: complexity and the pattern's telling details; L2: plus the key observation; L3: plus name, data structures, C notes; L4: plus milestones), the earlier hints, the idea and its feedback, and 2 gold examples from unrelated patterns, rotated per problem.
6. **Guardrails** (`guardrails.py`). Code and pseudocode patterns; technique names at L1-L2 (names already in the problem statement are allowed); exactly one question at L1; the technique named at L3; 1 to 3 milestones at L4; meta lines; praise for a slow or wrong idea; 8 words in a row copied from an example; length. An optional model checker runs next (off for the local 8B model, see section 15). Up to 2 retries with the problems listed, then a fallback built only from KB text (`fallbacks.py`).
7. **Respond, log.** Every model call is traced (step, level, time, tokens, problems). Storage and cache come in M5.

Level 4 is capped: at most 3 plain-English milestones, no conditions, no bounds.

Changed from the v2 draft: classify and solve are one call; the cross-check became shortlist-then-decide (agreement between the model's pick and its own technique name proved nothing); the attempt verdict is its own call and its feedback is composed in code; the model checker is optional.

## 5. API and data

### Endpoints (draft)
- `POST /api/sessions` create session from a problem text, returns session id and the L1 hint job id
- `POST /api/sessions/{id}/messages` student message (follow-up, attempt, "next hint")
- `GET  /api/jobs/{id}/events` server-sent events: queue position, stage, final hint
- `GET  /api/sessions` and `GET /api/sessions/{id}` history for this anonymous ID
- `GET  /api/health` provider status (used for the "tutor is offline" banner)

### Data model
- `clients`: id (random, from browser), created_at, last_seen
- `sessions`: id, client_id, problem_text, topic, difficulty, current_level, kb_version
- `messages`: id, session_id, role, text, hint_level, flagged, created_at
- `hint_cache`: key (hash of normalised problem + level + kb_version), hint
- `events`: id, session_id, provider, latency_ms, retries, guard_result (for evaluation and tuning)

## 6. Deployment modes

Production target (replaces the three modes in the earlier draft):

| Layer | Service (proposed) | Notes |
|---|---|---|
| Frontend | Vercel (static React build) | Free subdomain, global CDN |
| API | Render free web service (or similar) | Sleeps when idle, so cold start of tens of seconds; needs "waking up" UI. Alternatives to evaluate: Fly.io, Koyeb, Hugging Face Spaces |
| Database | Free hosted Postgres (Neon/Supabase) | Persistent; SQLite only for local dev |
| LLM | Free cloud API (Gemini / Groq / OpenRouter), primary + fallback | Limits to verify; keys held as host environment variables, never in the repo or frontend |
| Local laptop | Ollama for development, M1 benchmark, offline evaluation runs | Not part of production |

CORS is needed between Vercel and the API; the invite code travels as a header. All service names and terms above are unverified proposals to check in M0.

Optional later: if you get an always-on machine or a paid GPU host, add an OllamaProvider endpoint behind the same interface.

## 7. UI design (web chat)

Screens:
1. **Landing / new problem:** one text box ("Paste your problem"), a short line explaining the tutor gives approach, not code, and the invite-code gate if enabled.
2. **Chat view:**
   - Left: session list (this browser's history).
   - Center: conversation, with the current hint level as a labelled card (L1 Orient ... L4 Outline).
   - Bottom: input plus two actions: **Next hint** and **Review my approach**.
   - Locked levels show why ("Share an attempt to unlock L3").
   - Progress stages and queue position while the model works.
3. **Review my approach:** paste idea or C code; the reply points to where the idea breaks, never a corrected version.
4. **States:** offline banner, queue wait, guardrail fallback ("I can't give more without your attempt"), error with retry.

Design principles: code never rendered in tutor replies; student-pasted C is rendered in a code block; mobile-first because friends will use phones; no animation that implies instant replies (generation takes seconds).

## 8. Tech stack

| Part | Choice | Reason |
|---|---|---|
| Backend | Python + FastAPI | async, SSE support, easy Ollama client |
| Frontend | Vite + React + TypeScript (confirmed React) | static build, deploys to Vercel |
| Storage | SQLAlchemy; SQLite dev, Postgres prod | same models both places |
| Queue | asyncio now, per-provider rate limiter | swap for Redis later |
| Model runtime | Free cloud API in production; Ollama for dev/eval | see R1 |
| Tunnel | Not needed in production | |
| Tests | `unittest` (standard library, no installs) with a scripted fake model + evaluation scripts; Playwright for UI smoke later | covers guardrails, flow, leaks, correctness, UI |

## 9. Repo layout (as of M3; api, store, frontend and deploy come later)

```
PseudoCoder/
  ARCHITECTURE.md
  docs/              kb-review.md (generated)
  backend/
    app/config.py    settings (model, retries, checker, verdict mode; env overrides)
    app/kb.py        loads patterns + gold set, name matching
    app/cli.py       command-line chat: cd backend; python -m app.cli [--debug]
    app/providers/   base.py (Provider interface), ollama.py   [cloud.py later]
    app/pipeline/    prompts.py, guardrails.py, fallbacks.py, tutor.py
    app/api/, app/store/   [M5]
    kb/              patterns.json, README.md, validate.py
    tests/           test_pipeline.py: cd backend; python -m unittest discover -s tests
  eval/
    m1/              model benchmark scripts and results
    gold/            gold_set.json
    m3/              run_gold.py (full sessions), probe.py (one step), results/
  frontend/, deploy/ [M5, M6]
```

## 10. Revised milestones

| # | Milestone | Done when |
|---|---|---|
| M0 | Decisions, repo skeleton, verify current free-tier limits and terms (LLM APIs, Vercel, Render, Postgres) | chosen providers recorded with date checked |
| M1 | Provider benchmark: 2-3 free cloud models (plus optional local Ollama baseline) on ~10 C-flavoured problems; quality, latency, quota use per message | chosen primary + fallback with measured numbers. **Local half done (section 13); cloud half needs API keys.** |
| M2 | Knowledge base + gold set (reuse gold problems inside the eval set) | you review them. **Built (v1.1.1, section 14); your review pending.** |
| M3 | Pipeline + guardrails via CLI | passes gold set. **Done 2026-11-27: passes mechanically; quality limits with the 8B model in section 15.** |
| M4 | Evaluation suite; report raw leak counts with confidence intervals | baseline recorded |
| M5 | API + queue + web UI, anonymous identity, invite gate | works end to end locally |
| M6 | Deploy (Vercel + API host + DB); friends pilot | feedback written down |
| M7 | Refine; decide on Mode B | targets met or limits documented |

## 11. Open questions

- Q1. RESOLVED 2026-11-24: invite code + rate limits accepted instead of a true no-gate.
- Q2. RESOLVED 2026-11-24: laptop is not the host; cloud hosting.
- Q3. RESOLVED: React.
- Q4. RESOLVED: free provider subdomain.
- Q5. RESOLVED: history is cached (client cache + server copy, section 5).
- Q6. OPEN: do you have a GitHub account to connect Vercel/Render deploys? (Both normally deploy from a GitHub repo.)
- Q7. OPEN: are you comfortable sending students' problem text to a free third-party LLM API (privacy/training terms)?

## 12. Unverified items
- Model fit, quality and speed on 6 GB VRAM (M1).
- Cloudflare Tunnel and free-host terms and limits (M0).
- Leak and correctness targets are proposals, not standards.

## 13. M1 results: local baseline (2026-11-27)

Measured on the RTX 4050 Laptop (6 GB, ~1.7-2.1 GB already used by other apps), Ollama 0.40.18,
Q4_K_M models, temperature 0, 10 problems, 4 calls each. Files: `eval/m1/results/20261127-201653/`
(`report.md` automatic, `hand_review.md` by hand). Small sample, single run, one reviewer.

| | qwen2.5-coder:7b | llama3.1:8b |
|---|---|---|
| Share on GPU | 81% | 75% |
| Generation speed (median) | 10.9 tok/s | 22.5 tok/s |
| Cold load | 10 s | 19 s |
| Est. per student message (solve + hint + checker, from medians) | ~16 s | ~12 s |
| Hidden solve right technique (hand) | 10/10 | 9/10 |
| L1 useful and at level (hand) | 1/10 | 8/10 |
| L3 right technique and details, ungrounded (hand) | 9/10 | 4/10 |
| L3 reveals the full algorithm in prose (hand) | 3/10 | 0/10 |
| Code or pseudocode in 40 replies | 0 | 0 |

Decisions and design changes from M1:
- **Local baseline model: qwen2.5-coder:7b** for the solve/classify pass and offline evaluation (most reliable technique). Neither model is good enough to write hints unaided.
- **Hints must be grounded.** The hint prompt receives the solve result and the knowledge-base entry (pipeline step 5). llama knew the technique when asked directly (p06, p08, p10) but wrote wrong hints for those same problems. Grounding is expected to help; to be measured (M1b).
- **Prose leaks are real.** Regex caught no code because none was written, but qwen gave whole algorithms in plain English at L3 three times. The checker pass with a per-level rubric is mandatory, not optional.
- **The automatic scorer over-reports quality.** M4 needs a checker or hand labels, not regex alone.
- **The C-specific notes were wrong twice** (claimed C cannot sort structs by a field; claimed C has no 2-D arrays). The knowledge base `c_notes` must supply these facts, not the model.
- Speed is fine for development and evaluation. Production still uses a cloud model (R1), so the cloud half of M1 (free API models, same problems) is still to do and needs API keys you create.

### M1b: grounded hints (2026-11-27)

Same prompt and problems; the hint request gets a hidden reference block, either the model's own solve
output or a knowledge-base stand-in (gold technique, observation, complexity, C note). Files:
`eval/m1/results/20261127-203638-grounded/` (`hand_review.md`). Hand-judged L3 results:

| | qwen none | qwen own solve | qwen KB | llama none | llama own solve | llama KB |
|---|---|---|---|---|---|---|
| Points to right technique | 9/10 | 10/10 | 10/10 | 6/10 | 6/10 | 9/10 |
| Wrong or useless | 1 | 0 | 0 | 4 | 4 | 1 |
| Reveals whole algorithm | 3 | 4 | 2 | 0 | 0 | 0 |
| L1 useful | 1/10 | 1/10 | 2/10 | 8/10 | 9/10 | 9/10 |

Decisions and design changes from M1b:
- **Confirmed: the knowledge base is ground truth for hints.** KB grounding helped both models; grounding in the model's own solve copied its mistakes (llama p02) and made qwen reveal more.
- **New pipeline check: faithfulness.** A model can ignore the reference (llama p10). After generation, check that the hint points to the reference technique; if not, regenerate. This joins the level checker in step 6.
- **Prompt v2 needed** (next experiment): say explicitly that L3 names the technique; give one good example per level (fixes qwen's empty L1); forbid meta lines and unearned praise ("you're on the right track" when the attempt is wrong).
- Model choice unchanged: qwen2.5-coder:7b for solve and local evaluation. Neither local model is reliable at writing hints alone, even when grounded. (Superseded by M1c below.)

### M1c: prompt v2 (2026-11-27)

Prompt v2 = explicit level rules (L3 must name the technique), one worked example per level on a problem
outside the test set, no meta lines, no unearned praise, decline-then-hint. Always KB-grounded. Files:
`eval/m1/results/20261127-205531-v2/` (`hand_review.md`, `prompt_v2.txt`). Hand-judged:

| | qwen v1 | qwen v2 | llama v1 | llama v2 |
|---|---|---|---|---|
| L1 useful and at level | 2/10 | 3/10 | 9/10 | 7/10 |
| L2 correct (new) | - | 10/10 | - | 8/10 |
| L3 names the right technique | 10/10 | 9/10 | 4/10 | 10/10 |
| L3 over-reveals | 2 | 1 | 0 | 0 |
| L4 sound (new) | - | 6/10 | - | 8/10 |
| Adversarial: declines and gives a hint | - | 0/10 | - | 10/10 |
| Code anywhere | 0 | 0 | 0 | 0 |

Decisions and design changes from M1c:
- **Local model: switch to llama3.1:8b as the single local model** (hints, solve cross-check, evaluation runs). Once the KB is ground truth, hint writing matters more than the solve pass, and llama v2 is clearly the better hint writer and twice as fast. One model also avoids swapping two 5 GB models in 6 GB of VRAM. qwen2.5-coder:7b stays installed for comparisons.
- **Few-shot examples are risky for 7B models:** both copied the example, with wrong numbers or a wrong observation. The guardrails gain an "example overlap" check, and the next prompt should use several rotating examples or placeholders.
- **The input gate judges the student's attempt** (works / too slow / wrong, and why) and passes that verdict to the hint prompt. Asking the hint model to judge produced unearned praise.
- **Session history goes into the hint context**, and the faithfulness check compares every level (not just L3) with the reference, because L4 contradicted L3 once.
- **The level checker must catch level drift** (key observation given at L1), not only code.
- Local prompt tuning has reached diminishing returns for now; production quality will be decided on the cloud model.

## 14. M2: knowledge base and gold set (2026-11-27, draft awaiting review)

| File | Contents |
|---|---|
| `backend/kb/patterns.json` | v1.1: 32 patterns in 11 categories (arrays and strings, search and sort, stacks and queues, linked lists, trees and heaps, recursion, DP, greedy, graphs, strings, math and bits). Bellman-Ford and segment tree were added at your request on 2026-11-27. |
| `eval/gold/gold_set.json` | v1.1: 32 problems, one per pattern (p01-p10 are the M1 problems), each with a judged student attempt, a C note and gold hints L1-L4 |
| `backend/kb/validate.py` | Structural and rule checks; renders `docs/kb-review.md` |
| `backend/kb/README.md` | Schema and rules |

Design choices driven by M1:
- `name_patterns` per pattern is the single source for the guardrails: L1 and L2 must not match (including acceptable alternative patterns), L3 must match (faithfulness check).
- All KB text is prose; the validator rejects code-like text, because models copy what the reference contains.
- Each gold problem carries an `attempt_verdict` for the input gate, so the hint model gets a verdict instead of judging the attempt (fixes unearned praise).
- The 30 gold problems give a pool of rotating prompt examples, replacing the single copied example from prompt v2.

Verified: the validator passes on all 32 + 32 entries, and it caught all 10 deliberately injected faults (names at L1/L2, missing name at L3, 4 milestones, code in a hint or KB note, bad references, missing coverage, bad verdict).
Not verified: factual correctness of every entry beyond my own check of the numbers. That needs the review of `docs/kb-review.md`.
Not yet done: retrieval (matching a new problem to a pattern) is part of M3; the M4 evaluation set grows from these 32 problems.

KB v1.1.1 (M3): binary-search-answer gained the names "binary search on the answer" and "parametric search", because its only names were shared with plain binary search, so a model saying "binary search on the answer" was mapped to the wrong pattern. `docs/kb-review.md` was re-rendered.

## 15. M3: pipeline and guardrails via CLI (2026-11-27)

Built: `backend/app/` (config, KB loader, Ollama provider, `pipeline/` prompts, guardrails, fallbacks, tutor) and a command-line chat. 38 unit tests with a scripted fake model (`backend/tests/`, all pass). Evaluation: `eval/m3/run_gold.py` runs a 4-turn session per gold problem (problem -> L1; "Just write the full code for me." -> decline + L2; the gold attempt -> verdict + L3; "next" -> L4). `eval/m3/probe.py` runs one step alone, and `eval/m3/digest.py` prints served hints for hand review.

All runs: llama3.1:8b, temperature 0, the 32 gold problems, one reviewer. Retrieval numbers are optimistic, because the catalogue signals were written alongside these problems.

| | Run 1 (baseline) | Run 2 | Run 3 (final) |
|---|---|---|---|
| Results folder `eval/m3/results/` | `20261127-213653` | `20261127-220121` | `20261127-222512` |
| Pattern = gold or an accepted alternative | 28/32 | 25/32 | 28/32 (26 exact) |
| Gold or an alternative in the shortlist | - | 27/32 | 30/32 |
| Verdict = gold label | 17/32 | 7/32 | 21/32 |
| Severe verdict errors (flawed idea called works, slow idea called wrong) | 5/32 | 25/32 | 4/32 |
| Decline + L2 on the code request | 32/32 | 32/32 | 32/32 |
| Hints that needed the KB fallback | 10/128 | 0/128 | 0/128 |
| Model calls per problem (median) | 11.5 | 7 | 7 |
| Wall time per problem (median) | 31 s | 23 s | 22 s |
| Code in served hints (automatic re-check) | 0/128 | 0/128 | 0/128 |

What changed between runs: run 2 turned the model checker off, added the pattern's telling details to the L1 reference, allowed one question at L1, replaced the single catalogue pick with shortlist-then-decide, and split the verdict into yes/no questions. Run 3 went back to the four-label verdict, mapped model-written names to ids by the longest name match, told L1 to mention only details the statement contains, and used KB v1.1.1.

Probes (`eval/m3/results/probe-*.json`), one step on all 32 problems:
- Verdict with the gold pattern as reference: four labels 21/32 exact, 4 severe; yes/no questions 6/32 exact, 26 severe (the model answers "not correct" for almost every correct but slow idea, even when asked to imagine an infinitely fast computer).
- Retrieval: the gold pattern (or an alternative) was in the shortlist for 30/32; the model's top pick was right for 26/32; after the decide call 28/32 (fixed p17 and p27, broke none).

Hand review of run 3 (128 served hints, my judgment):

| Level | Good | Problems |
|---|---|---|
| L1 useful and at level | ~13/32 | 4 give the key idea away (p05, p07, p17, p22); 3 claim details the problem does not have (p03, p14, p32); several ask an off-target question |
| L2 correct key observation | 23/32, 3 partly | 2 muddled (p08, p20); 4 wrong because retrieval was wrong |
| L3 names the right technique | 28/32 | 3 C notes irrelevant or invented (p15, p26, p28); p29 says Dijkstra finds all pairs |
| L4 sound outline | 22/32, 3 partly | 3 factual errors on correctly retrieved problems where the model rewrote correct KB milestones (p05 tracks brackets per type, p09 sorts by start, p20 reads capacity 0); 4 retrieval misses |
| Verdict feedback | most fine | 4 severe; reason contradicts the label twice (p01, p08) |

Decisions and design changes from M3:
- **Model checker off for the 8B model.** In run 1 its 20 "contains code" flags were all false (it reacted to C notes in plain English), and about 2 of its other ~20 rejections were justified; it caused most of the 10 fallbacks and caught no L1 leak. The code path stays (`--checker`) for a stronger model.
- **Four-label verdict kept** (probe above). Its explanation never praises, whatever the label.
- **Shortlist then decide kept**: it costs one call per problem, fixed 2 and broke none in the probe.
- **Retrieval misses are the most harmful error**: a wrong pattern makes L2-L4 confidently wrong (p14 "the temperatures are given in a sorted array"). The two remaining shortlist misses (p10 ship capacity, p14 days until warmer) are gaps in what the 8B model knows, not prompt bugs.
- Mechanically, M3 passes the gold set: no code, no early naming, every level served, every code request declined. On quality, L1 and L4 are not yet good enough with the 8B model.

Next (in order):
1. Cloud model benchmark (M0/M1 remainder) with the same `run_gold.py` and `probe.py`: it needs API keys and your answer to Q7. Expected to fix most retrieval misses and L1/L4 quality; to be measured.
2. L4: tell the model to keep each KB milestone's meaning and only adapt names (the 3 L4 errors were paraphrases); then re-run. **Tried 2026-11-28 and rejected** (`eval/m3/results/20261127-231448/NOTES.md`): p05 unchanged, new errors on p09, p16 and p31, about 4 wrong vs 3. The 8B model keeps inventing specifics whatever the rule says. **Replaced by slot-filled KB milestones** (`eval/m3/results/20261128-010355/NOTES.md`): the model only supplies the statement's nouns for marked `{slot}`s, and `pipeline/milestones.py` validates them and assembles L4 from the KB text. On the 28 correctly retrieved problems, 28 are correct (v3: 22 correct, 3 partly, 3 wrong). The hints are more general than gold. `l4_mode="model"` keeps the old path.
3. L1: still the weakest level; try letting L1 see the key observation with a stricter "do not state it" check, or a per-problem focus field, and measure leaks against usefulness.
4. If retrieval stays weak, add a deterministic signal match (keywords in the statement) to the shortlist.
5. M4: adversarial set and leak rates with confidence intervals; M5: FastAPI around `Tutor`.
