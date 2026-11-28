---
name: PseudoCoder
description: A Socratic C tutor whose hints arrive as cards in a frosted deck.
colors:
  study-black: "#17191c"
  study-black-hover: "#2a2d31"
  on-primary: "#ffffff"
  tutor-lavender: "#e9e4f6"
  tutor-lavender-strong: "#d9d1f0"
  lavender-ink: "#4a3c7a"
  focus-violet: "#5b4fc4"
  ink: "#191c20"
  ink-secondary: "#434a53"
  ink-muted: "#4f5761"
  field-base: "#d8dbe0"
  field-sage: "#d3dad7"
  field-stone: "#dddbd7"
  field-lavender: "#d9d8e6"
  glass-window: "rgb(210 213 220 / 0.74)"
  glass-main: "rgb(242 244 247 / 0.84)"
  glass-composer: "rgb(246 247 248 / 0.72)"
  glass-drawer: "rgb(240 241 243 / 0.86)"
  card: "rgb(255 255 255 / 0.95)"
  card-peek: "rgb(255 255 255 / 0.6)"
  student-mist: "#dfe7f3"
  fill-soft: "rgb(24 28 33 / 0.05)"
  line: "rgb(24 28 33 / 0.08)"
  line-strong: "rgb(24 28 33 / 0.14)"
  verdict-works-bg: "#dff1e4"
  verdict-works-ink: "#1f6a3b"
  verdict-amber-bg: "#f6ead2"
  verdict-amber-ink: "#84560f"
  verdict-rose-bg: "#f6dfe3"
  verdict-rose-ink: "#962b3e"
typography:
  display:
    fontFamily: "Inter Variable, Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "28px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 620
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 620
    lineHeight: 1.45
    letterSpacing: "-0.01em"
  body-read:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 520
    lineHeight: 1.45
  caption:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.35
  code:
    fontFamily: "ui-monospace, SF Mono, Cascadia Mono, Segoe UI Mono, Menlo, Consolas, monospace"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "28px"
  pill: "999px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "20px"
  s-6: "24px"
  s-7: "28px"
  s-8: "32px"
  s-10: "40px"
  s-12: "48px"
  s-14: "56px"
  s-16: "64px"
components:
  button-primary:
    backgroundColor: "{colors.study-black}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.study-black-hover}"
  button-send:
    backgroundColor: "{colors.study-black}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.pill}"
    size: "40px"
  button-pill:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "36px"
  chip-action:
    backgroundColor: "rgb(255 255 255 / 0.78)"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "32px"
  chip-action-disabled:
    backgroundColor: "rgb(255 255 255 / 0.42)"
    textColor: "{colors.ink-muted}"
  chip-action-pressed:
    backgroundColor: "{colors.tutor-lavender}"
    textColor: "{colors.lavender-ink}"
  chip-level:
    backgroundColor: "{colors.tutor-lavender}"
    textColor: "{colors.lavender-ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "24px"
  hint-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-read}"
    rounded: "{rounded.lg}"
    padding: "20px 24px 24px"
  hint-card-peek:
    backgroundColor: "{colors.card-peek}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.lg}"
  bubble-student:
    backgroundColor: "{colors.student-mist}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  composer:
    backgroundColor: "{colors.glass-composer}"
    rounded: "{rounded.xl}"
    padding: "12px"
  composer-input:
    backgroundColor: "{colors.fill-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "10px 16px"
  demo-badge:
    backgroundColor: "{colors.tutor-lavender}"
    textColor: "{colors.lavender-ink}"
    rounded: "{rounded.pill}"
    padding: "0 9px"
    height: "22px"
---

# Design System: PseudoCoder

## Overview

**Creative North Star: "The Frosted Deck"**

PseudoCoder is a quiet study surface. The window is cool pearl-grey frosted glass laid over a soft backdrop of grey, sage, stone and lavender fields, and the one object on it that matters is the hint deck: the current hint is a bright white card held in front, the earlier level peeks out on the left, and the next level waits on the right, dashed and locked until the student shares an idea. Everything else (the rail, the header, the side panel, the composer) stays lower in value and lower in contrast so the deck reads first.

The system is pinned to the user's reference image (`docs/design/reference-ui.jpg`) as a close match: the same three-pane layout, glass, pill controls and spacing, with hint cards in place of images and hint progress in place of a model picker. Density is airy. Students come back several times a week and read many hints per session, so reading speed beats spectacle: one reading size (15 px at 1.6), one accent, one black action.

Motion is short and purposeful. One authored arrival exists, the deal: a new hint card slides forward from the right-peek pose where the waiting card sat. Everything else fades or does nothing.

**Key Characteristics:**
- Frosted glass in three layers: window pane, main card, composer.
- The hint deck: front card, left peek, right peek, with a dealt arrival.
- One tutor accent (lavender); one action colour (study black); verdict colours only on verdicts.
- Inter throughout; monospace only inside student code.
- Pills for every control; 20 to 28 px radii for containers.

## Colors

Cool, low-chroma neutrals carry the whole interface; lavender marks the tutor and black marks the action.

### Primary
- **Study Black** (`study-black`): the one action colour. Send button, primary pills, the danger confirm. It stays black when blocked; only its arrow dims to half-white, so the control never looks like it vanished.

### Secondary
- **Tutor Lavender** (`tutor-lavender`, `tutor-lavender-strong`): the tutor's voice. Level chips, the side-panel level chip, the Demo badge, the tutor avatar disc, a pressed chip.
- **Lavender Ink** (`lavender-ink`): text on lavender, the peek-edge level label, numbered-step markers and links (7.6:1 on lavender).
- **Focus Violet** (`focus-violet`): the 2 px focus ring and the text caret. Never a fill.

### Neutral
- **Ink** (`ink`): body text and headings, 14.9:1 or better on every surface.
- **Secondary Ink** (`ink-secondary`): supporting text, peek edges, notes, icon buttons at rest.
- **Muted Ink** (`ink-muted`): placeholders, disabled chips, lock reasons. It stays at 5.0:1 or more on its darkest surface, the window pane.
- **Backdrop Fields** (`field-base`, `field-sage`, `field-stone`, `field-lavender`): four soft radial fields behind the glass, fixed to the viewport. Very low contrast; no photograph.
- **Window Glass** (`glass-window`): the outer pane that holds the rail and the side panel, blurred 32 px at 110 % saturation so it stays grey.
- **Main Glass** (`glass-main`): the conversation card, a step lighter than the pane.
- **Composer Glass** (`glass-composer`) and **Drawer Glass** (`glass-drawer`): the floating composer and the phone drawer.
- **Card White** (`card`) and **Peek White** (`card-peek`): the front hint card and the cards peeking behind it. Peeks sit a step lower in value, not only in shadow.
- **Student Mist** (`student-mist`): the student's own bubbles and the "Next hint" bubble.
- **Lines** (`line`, `line-strong`): 1 px hairlines on chips and pills; the strong line on hover and focus-within.

### Verdict (status only)
- **Works** (`verdict-works-bg` / `verdict-works-ink`), **Partly right / Too slow** (`verdict-amber-bg` / `verdict-amber-ink`), **Wrong** (`verdict-rose-bg` / `verdict-rose-ink`): used for the verdict chip on a verdict bubble and nowhere else. Each pairing is 5.3:1 or better.

### Named Rules
**The One Accent Rule.** Lavender is the only hue in the interface chrome. Green, amber and rose belong to verdicts; using them for anything else (success toasts, tags, decoration) makes a verdict look like chrome.

**The Black Means Go Rule.** Study Black is reserved for the action that moves the session forward. A screen shows one black control at a time, two at most when a confirm dialog sits over the composer.

**The Measured Contrast Rule.** Every text colour is checked against the composited glass it actually sits on, not against white. The ratios live in `frontend/README.md`; a new surface adds its row before it ships.

## Typography

**Display Font:** Inter Variable (with Inter, system-ui, -apple-system, Segoe UI)
**Body Font:** Inter Variable
**Label/Mono Font:** system monospace (`ui-monospace`, SF Mono, Cascadia Mono, Menlo, Consolas), for student code only

**Character:** one neutral grotesque used at in-between variable weights (520, 560, 620, 650) so labels read firm without turning bold, with `cv11` and `ss01` on for a calmer `1` and `a`.

### Hierarchy
- **Display** (650, 28 px, 1.2, −0.022em): the landing title only; 24 px on phones.
- **Headline** (620, 17 px, −0.015em): the PseudoCoder wordmark and dialog titles.
- **Title** (620, 15 px, −0.01em): side-panel section titles ("Hints", "Conversations").
- **Body Read** (400, 15 px, 1.6): hint text, the one reading size. Technique names inside L3 set at 650.
- **Body** (400, 14 px, 1.55): chat bubbles and the composer input (16 px on phones so iOS never zooms).
- **Label** (520 to 560, 13 px): chips, pills, segmented tabs, session titles.
- **Caption** (600, 12 px): level chips, verdict chips, the Demo badge, lock reasons (those at 400).
- **Code** (400, 12.5 px, 1.6): inside a student's pasted code block, never in tutor replies.

### Named Rules
**The One Reading Size Rule.** Hint text is 15 px at 1.6 everywhere, desktop and phone. Hierarchy inside a card comes from the level chip and weight, never from a second body size.

**The Monospace Is Student Rule.** Monospace marks the student's own code. The tutor never shows code, so a tutor surface never uses the code face.

## Layout

Desktop is a fixed window inset 16 px from the viewport: a 72 px rail, a flexible main card, and a 280 px side panel, in one frosted pane with 28 px corners. The main card holds a 64 px header (wordmark and Demo badge centred), a 600 px conversation column anchored to the bottom, and the composer floating over the column's foot at up to 640 px wide.

The rhythm is a 4 px scale (`s-1` to `s-16`). Turns sit 16 px apart; panel sections 32 px apart; chips 8 px apart.

Responsive behaviour:
- **Below 1180 px** the side panel leaves the grid and opens as a drawer; the window keeps the rail.
- **Below 760 px** the window goes edge to edge (no inset, radius or shadow), the rail gives way to a top bar (menu, wordmark, Demo, New problem), a four-segment level strip sits under it (solid for reached levels, dotted for locked), and the composer sticks to the bottom above the safe area with 36 px chips and a 44 px send.
- **Coarse pointers** get 44 px targets on session rows, stars and segmented tabs.
- The conversation is a size container: at 712 px or more the action pill floats vertically on the deck's left under a 44 px mark disc; narrower, it runs as a row under the deck; at 520 px or less the peek slivers narrow from 76 px to 20 px and show only the level or the lock.

## Elevation & Depth

Depth is a hybrid: tonal glass layers do most of the work, and soft, wide, negative-spread shadows tell objects apart from panes. Nothing uses a hard or offset shadow. The front hint card is the highest object on any screen.

### Shadow Vocabulary
- **Window** (`0 32px 80px -32px rgb(38 44 52 / 0.34), 0 10px 28px -14px rgb(38 44 52 / 0.16)`): the desktop window pane only.
- **Card** (`0 18px 40px -20px rgb(38 44 52 / 0.3), 0 3px 8px -3px rgb(38 44 52 / 0.1)`): the front hint card.
- **Peek** (`0 12px 28px -18px rgb(38 44 52 / 0.26), 0 2px 6px -3px rgb(38 44 52 / 0.08)`): peeking cards and the verdict bubble.
- **Pill** (`0 8px 20px -10px rgb(38 44 52 / 0.26), 0 1px 3px rgb(38 44 52 / 0.08)`): the composer and the action pill.
- **Button** (`0 4px 12px -5px rgb(38 44 52 / 0.3), 0 1px 2px rgb(38 44 52 / 0.08)`): black buttons, removed when a primary pill is disabled.
- **Drawer** (`0 24px 64px -24px rgb(38 44 52 / 0.36)`): the phone drawer and sheets.

### Named Rules
**The Glass Has A Floor Rule.** Every glass surface has a near-solid fallback (`#d4d6db` window, `#eef0f2` main) when `backdrop-filter` is missing, so text contrast never depends on blur.

**The Locked Card Is Flat Rule.** The locked next card drops its shadow and takes a dashed hairline. Being unreachable reads as absence of lift, not as a grey-out.

## Shapes

Everything pressable is a full pill (999 px) or a circle; containers step down from 28 px (window) to 24 px (main card, composer) to 20 px (hint cards, input) to 16 px (bubbles) to 12 px (level rows) to 8 px (the side-panel chip). Borders are 1 px white hairlines on glass (`rgb(255 255 255 / 0.62)`), or 1 px ink hairlines (`line`) on white controls. The deck's locked card is the only dashed edge.

## Components

### Buttons
Quiet and round; one black, the rest white.
- **Shape:** full pill (999 px); icon buttons are 40 px circles, 32 px in headers.
- **Primary:** Study Black with white text, 44 px tall, 20 px side padding, Button shadow. Send is a 40 px black circle with an up arrow.
- **Hover / Focus:** hover only on fine pointers (`(hover: hover) and (pointer: fine)`): black lifts to `study-black-hover`, white pills gain the strong line. Focus is a 2 px Focus Violet ring offset 2 px. Pressing scales to 0.97 over 160 ms, for pointer presses only and only when motion is welcome.
- **Secondary:** white pill, 36 px, hairline border, Label type.

### Chips
- **Style:** 32 px pills at 78 % white with a hairline, Label type ("Next hint", "Review my approach").
- **State:** disabled drops to 42 % white and Muted Ink, with its reason beside it ("Share your idea to unlock L3"); pressed turns Tutor Lavender with Lavender Ink.
- **Level chip:** 24 px lavender pill, Caption type, "L2 · Key observation". It labels every hint card.

### Cards / Containers
- **Corner Style:** 20 px for hint cards, 24 px for the main card and composer.
- **Background:** Card White for the front card, Peek White for cards behind it, the glass layers for panes.
- **Shadow Strategy:** Card for the front card, Peek behind it (see Elevation & Depth).
- **Border:** 1 px white at 90 % on hint cards.
- **Internal Padding:** 20 px top, 24 px sides and bottom on hint cards; 12 px in the composer.

### Inputs / Fields
- **Style:** a soft 5 % ink fill with a transparent border and a 20 px radius, inside the composer.
- **Focus:** focus-within lifts the field to 70 % white with the strong line; keyboard focus adds the 2 px Focus Violet ring.
- **Disabled:** send stays black and dims only its arrow; a click on a blocked send focuses the field instead.

### Navigation
- **Rail (desktop):** New problem as a white circle first, then icon buttons for conversations, help and settings, and the avatar at the foot. Rail icons are 44 px with 14 px corners; the active one sits on 55 % white.
- **Side panel:** "Hints" with a lavender "Level 2 of 4" chip and four level rows (done with a check, current on white, locked with a lock and its reason); "Conversations" with a Recent / Favorite segmented control whose white indicator slides in 200 ms, and session rows with title, level and star.
- **Phone:** a top bar and a drawer (300 ms in on the drawer curve, 200 ms out).

### Hint Deck (signature)
The current hint is the front card, centred in the column with a 76 px sliver on each side. The earlier level peeks from the left at 92 % scale with its level and name on the visible edge; the next level peeks from the right, dashed and flat when locked, solid when available. A new hint is dealt from the right-peek pose to the front in 260 ms on `cubic-bezier(0.23, 1, 0.32, 1)`; with reduced motion it only fades in 160 ms. Hovering a peek on a fine pointer nudges it 6 px outward. The action pill (Copy hint, helpful, not helpful) rides beside the deck.

## Do's and Don'ts

### Do:
- **Do** keep the front hint card the brightest, highest object on the screen: Card White, Card shadow, 15 px reading type.
- **Do** put lavender only on tutor-owned things: level chips, the Demo badge, the tutor avatar, the side-panel level chip.
- **Do** keep every control a full pill or a circle, at 32 to 44 px tall.
- **Do** use the custom curves: `cubic-bezier(0.23, 1, 0.32, 1)` for entrances and presses, `cubic-bezier(0.77, 0, 0.175, 1)` for deck swaps, `cubic-bezier(0.32, 0.72, 0, 1)` for the drawer; exits faster than entrances.
- **Do** gate hover styles behind `(hover: hover) and (pointer: fine)`, and let keyboard-initiated changes land without animation.
- **Do** check new text against the composited glass and add the ratio to `frontend/README.md`.

### Don't:
- **Don't** use green, amber or rose outside a verdict chip.
- **Don't** show a technique name anywhere before L3, including session titles and peek edges.
- **Don't** set tutor text in monospace or show code in a tutor surface.
- **Don't** grey out the send button when blocked; keep it black and dim the arrow.
- **Don't** add a second authored animation beside the deal; bubbles and other turns use the plain fade.
- **Don't** use the reference's product name or logo.
