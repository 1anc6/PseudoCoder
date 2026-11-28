# PseudoCoder frontend (prototype)

A clickable prototype of the PseudoCoder web chat. The FastAPI service (milestone M5) is not built
yet, so the app runs on a mock tutor that copies the routing rules and fixed texts of
`backend/app/pipeline/tutor.py` and `prompts.py`, with hints and verdicts from four problems in
`eval/gold/gold_set.json`. The header's **Demo** badge says so to the student.

## Run it

Node 22.12 or newer (developed on Node 24).

```sh
cd frontend
npm install
npm run dev        # http://localhost:5173 (strict port)
npm test           # vitest: mockTutor rules and fixture checks
npm run typecheck  # tsc -b --noEmit
npm run build      # tsc -b && vite build, output in dist/
npm run preview    # serve dist/ on http://localhost:4173
```

## Query parameters

Parameters combine, for example `/?state=queue&demo=chat`.

| Parameter | Effect |
|---|---|
| *(none)* | Opens on the landing screen. History is whatever this browser stored (empty on a first visit). |
| `?state=offline` | Health check reports the tutor as down: offline banner with **Try again** (re-checks health, stays offline). Sending, **Next hint** and **Get the first hint** are paused with the reason; typing, **Review my approach** and attaching a file stay available, so a draft can be ready for when the tutor is back. |
| `?state=waking` | The first reply of the page load shows "Waking the tutor up…" for about 6 s before the stages. |
| `?state=queue` | The first reply waits in the queue at positions 3, 2, 1 ("3 people ahead of you"). |
| `?state=error` | The first reply fails: "That hint didn't arrive." with **Retry**. Retry succeeds. |
| `?state=invite` | Landing shows the invite field. Any code of 4 or more characters works, except `wrong` (shorter codes are rejected too): "That code didn't work. Check it with whoever invited you." An accepted code is saved in this browser. |
| `?speed=fast` | Every delay drops to about 50 ms. |
| `?demo=chat` | Opens a seeded conversation on the first sample at L2 with no idea shared, so L3 shows as locked, plus 3 past conversations (one starred). |
| `?demo=review` | Same history, but the active conversation has the sample's gold idea, its verdict and the L3 hint. |

Demo seeds (`?demo=…`) live in memory only: they never read or overwrite the history this browser
keeps under the `pseudocoder.v1` localStorage key, and they reset on reload.

Normal replies take about 4 to 6 s (reading, choosing, checking). Replies with no hint in them
(a gate, the end text, out of scope) only show "Reading the problem" and arrive in about a second,
because the real pipeline makes no hint call for them.

## How the mock decides

`src/api/mockTutor.ts` is pure and synchronous; `src/api/mock.ts` adds timing and storage and
implements the `TutorApi` interface in `src/api/client.ts`, which is all the UI talks to.

- "next" words (`NEXT_WORDS`, trailing `.!?` ignored) serve the next level. Levels 3 and 4 need an
  idea first; without one the reply is the `NEED_ATTEMPT` gate and the level stays.
- A code request or a rules override gets `DECLINE`, then the next level (or the gate).
- Under 4 words gets `TOO_SHORT`.
- Anything else is an idea: a verdict, then the next level; after L4, `END_TEXT`.
  - At least 50% of the idea's content words appear in the gold idea: the gold verdict and its reason.
  - Otherwise, the idea names the L3 technique: "works", lead sentence only.
  - Otherwise: "partly right", lead sentence only (no invented reason).
- A problem under 8 words with no digit gets `OUT_OF_SCOPE`. Any other pasted problem gets the
  hints of the sample with the most shared content words.

## Contrast

Ratios are WCAG 2 contrast, computed on the real composited colours: each glass layer blended over
the backdrop fields (the window pane's `saturate(110%)` included), using the darkest one (sage
`#d3dad7`) as the worst case. The window pane composites to `#d2d6db`–`#d5d7db` across the fields
(blue the highest channel) and the main card to `#edeff2`; `--ink-3` stays at 5.0:1 or more on
every pane.

| Text | Background | Ratio |
|---|---|---|
| Body `--ink` `#191c20` | Main card `#edeff2` | 14.9:1 |
| Body `--ink` | Hint card `#fefefe` | 17.0:1 |
| Body `--ink` | Student bubble `#dfe7f3` | 13.7:1 |
| Secondary `--ink-2` `#434a53` | Window pane (rail, side panel) `#d2d6db` | 6.2:1 |
| Secondary `--ink-2` | Composer glass `#f3f5f6` | 8.2:1 |
| Secondary `--ink-2` (peek edge) | Peek card `#f8f9fa` | 8.5:1 |
| Secondary `--ink-2` (locked next card) | Locked card `#f6f7f9` | 8.4:1 |
| Muted and placeholder `--ink-3` `#4f5761` | Input pill `#e8eaec` | 6.1:1 |
| Muted `--ink-3` | Window pane (rail, side panel) `#d2d6db` | 5.0:1 |
| Muted `--ink-3` | Student bubble `#dfe7f3` | 5.9:1 |
| Muted `--ink-3` (disabled chip) | Disabled chip `#f8f9fa` | 7.0:1 |
| Muted `--ink-3` (waiting next card) | Next card `#f8f9fa` | 6.9:1 |
| Lavender ink `#4a3c7a` (level chips, Demo badge) | Lavender `#e9e4f6` | 7.6:1 |
| Verdict "works" `#1f6a3b` | `#dff1e4` | 5.6:1 |
| Verdict "partly right" / "too slow" `#84560f` | `#f6ead2` | 5.3:1 |
| Verdict "wrong" `#962b3e` | `#f6dfe3` | 6.1:1 |
| White | Primary black `#17191c` | 17.6:1 |
| Send arrow at rest, white | Send button `#17191c` | 17.6:1 |
| Send arrow while blocked, white at 50% (`#8b8c8e`) | Send button `#17191c` (it stays black) | 5.2:1 |
| White | Disabled primary pill on landing `#6f7378` | 4.8:1 |
| White | Tooltip `#1d2024` | 16.4:1 |
| Focus ring `#5b4fc4` (non-text, needs 3:1) | Main card `#edeff2` | 5.4:1 |
| Focus ring `#5b4fc4` | Window pane `#d2d6db` | 4.3:1 |

## Layout

- 1180 px and wider: rail, main card, 280 px side panel (toggled by the header's chevron or the
  rail's Conversations button).
- 760 to 1179 px: rail and main card; the side panel opens as a drawer.
- Under 760 px: edge to edge with a top bar, a four-segment level indicator, and a drawer that also
  holds How hints work, Settings and the anonymous note.
