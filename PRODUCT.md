# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Frontend: Vite + React + TypeScript, served as a static build (Vercel proposed). Backend: Python, with a FastAPI service planned for M5 around the existing pipeline in `backend/app/`. Source: ARCHITECTURE.md sections 1 and 8.

## Users

The owner and their friends: college students working on DSA/DAA coursework (assignments and lab problems) in C. Section 7 of ARCHITECTURE.md says they mostly use phones. More users may come later, so nothing should assume a fixed group.

## Product Purpose

PseudoCoder helps a student find the approach to a data structures and algorithms problem themselves, then write the C code on their own. It works if the student reaches a working idea and writes the code without being handed a solution.

## Positioning

A Socratic tutor that never writes the code. A four-level hint ladder: L1 orients, L2 gives the key observation and the target complexity without naming the technique, L3 names the technique with why it fits and a C note, and L4 gives at most three plain-English milestones. L3 and L4 unlock only after the student describes their own idea, and that idea gets one of four verdicts (works, partly right, too slow, wrong). Every hint is grounded in a reviewed knowledge base of 32 patterns and checked by deterministic guardrails before the student sees it.

## Operating Context

- The student pastes a problem statement, ideally with its input limits, and gets a first hint.
- After that, each turn is "next hint", the student's own idea (which gets a verdict and then the next level), or a request for code (declined with a short line, then the next level).
- Replies take seconds, not milliseconds. Locally, a four-turn session takes about 22 s over 7 model calls. The free API host sleeps when idle, so the first request can take tens of seconds, and requests queue when the model is busy.
- There are no accounts: an anonymous browser ID, an invite code and rate limits. History is cached on the device, with a copy on the server.

## Capabilities and Constraints

- C only, and data structures and algorithms problems only. Anything else gets the fixed out-of-scope reply.
- Tutor replies never contain code. C code pasted by a student is shown as a code block.
- Model output is not streamed token by token, because the guardrails need the full reply first. The UI shows progress steps instead, such as "reading the problem" and "choosing a hint".
- The fixed reply texts live in `backend/app/pipeline/prompts.py`: DECLINE, NEED_ATTEMPT, TOO_SHORT, END_TEXT, OUT_OF_SCOPE and FEEDBACK_LEAD.
- The technique name must not appear anywhere in the UI before L3, including titles, tags and history entries.
- The draft API is in ARCHITECTURE.md section 5: sessions, messages, job events over SSE, and health.
- Not decided yet: whether hint ratings are stored, whether the invite gate is on by default, and the deploy host. The API itself is not built yet (M5).

## Brand Commitments

- Name: **PseudoCoder** (confirmed 2026-11-27).
- Visual reference: `docs/design/reference-ui.jpg`, which the user made binding ("this is the reference UI for our project"). A close match was confirmed on 2026-11-27: the three-pane layout, frosted glass, pill controls and spacing. Only the content changes for the tutor. The reference's "aero" name and logo are not ours, so do not use them.

## Evidence on Hand

- `eval/gold/gold_set.json`: 32 real problems, each with gold L1 to L4 hints, a sample student attempt and its verdict. Use these for demo content.
- `backend/kb/patterns.json`: the 32-pattern knowledge base (v1.1.1).
- There are no users, testimonials, usage numbers or ratings yet. Do not invent any.

## Product Principles

1. The student does the thinking. The interface never brings the answer closer than the hint ladder allows.
2. Be honest about waiting. Show what the tutor is doing, and never imply that a reply is instant.
3. Design for the phone first. Desktop gets the full three panes, but the phone is not a cut-down afterthought.
4. Keep feedback plain. Verdicts say exactly what is wrong, with no praise for a slow or wrong idea.
