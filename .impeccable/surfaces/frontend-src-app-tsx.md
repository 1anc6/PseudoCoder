---
version: 1
slug: "frontend-src-app-tsx"
primary_target: "frontend/src/App.tsx"
related_targets: []
---

# Surface: tutor chat (landing + chat view)

Mode: Operate. Build path: code-led (Operate surfaces are always code-led).

## Scope

The whole web app shell for the M5 prototype: landing / new problem, chat view with the hint ladder, the session list, and every state in ARCHITECTURE.md section 7 (waking up, queue, progress steps, offline, locked level, decline, too short, out of scope, end, error with retry). Runs on a mock tutor that follows the section 5 API draft and the rules in `backend/app/pipeline/tutor.py`; demo content comes from `eval/gold/gold_set.json`.

## Audience and task

College DSA/DAA students, mostly on phones. Task: paste a problem, read a hint, ask for the next one or describe an idea, get an honest verdict, and reach L4 without ever seeing code. They come back several times a week, so the chat screen is used tens of times a session: speed of reading beats spectacle.

## Constraints

- Close match to `docs/design/reference-ui.jpg` (confirmed). Swap content, keep the layout, glass, pills and spacing. No "aero" name or logo.
- No technique name anywhere before L3, including session titles. No code in tutor replies. No token streaming; show progress steps.
- Phone first. No horizontal scroll at 360 px.

## Unresolved

Whether ratings are stored server-side; invite gate default; a dark theme (not in the reference, not requested).

## Direction contract

THESIS: The hint ladder is the thing in your hand. Every hint arrives as a card in a frosted deck: earlier levels fan out behind it on the left, and the next level waits at the right edge, locked until you try. This rejects the category default, a flat chat transcript with grey bubbles and a model picker.

OWN-WORLD: Pinned to docs/design/reference-ui.jpg. Cool pearl-grey frosted glass over a soft sage-and-stone backdrop, white glass cards, pale blue student bubbles, and a lavender tutor accent. The primary action is a black pill. Green, amber and rose appear only for verdicts. Inter for the UI, and system monospace only for student code. Airy spacing, fully rounded pills, 20 to 28 px corner radii.

STORY: A student pastes a problem and reads L1. They ask for the next hint or describe an idea, then see a plain verdict and the next level. They can see L3 behind a lock until they try.

FIRST VIEWPORT: On desktop, a 72 px rail with New problem first and a centred main card under a PseudoCoder header. A 600 px conversation column holds the hint deck at the latest turn, with the action pill on its left. The composer is pinned at the bottom with Next hint and Review my approach chips. A 280 px side panel shows hint progress and Conversations (Recent / Favorite). On a phone: a top bar, the conversation, the deck, and a sticky composer, with the side panel as a drawer. The primary action is send / Next hint in the composer.

FORM: Pinned whole by the user's reference image. seed: none (pinned). In the user's words: "this is the reference UI for our project". The confirmed fidelity answer was "Close match (Recommended): Same three-pane layout, frosted glass, pill controls and spacing. Only the content changes for the tutor: hint-level cards in place of images, and hint progress in place of the model picker."

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
