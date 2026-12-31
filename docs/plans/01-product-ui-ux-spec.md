# 01 — Product UI/UX Spec (MVP)

## UX goal

Make the student feel: "I have a real Moroccan prof next to me on a whiteboard."

The UI should be **calm, visual, and obvious**. The board is the hero.

## Design principles

- **Board-first:** canvas is 70%+ of the screen.
- **One primary action per moment:** `S7e7 lia` or `Chrahli`.
- **Progressive reveal:** steps appear one by one.
- **Trust by design:** show correct parts, exact mistake, reason, fix, confidence.
- **Bilingual without confusion:** Darija explanation + French scientific terms.
- **Script respect:** support `Latin` and `Arabic` Darija scripts everywhere.
- **No shame:** encouraging, precise feedback.
- **Fast recovery:** unclear photo? ask to confirm/retry.

## Visual direction

- Inspiration: Excalidraw clean whiteboard feel.
- Canvas: off-white/paper tone, subtle grid optional.
- Strokes: ink-dark; annotation colors semantic (green correct, red mistake, blue focus).
- UI typography: clean sans; Arabic-script friendly (e.g., Cairo/Noto Sans Arabic) + Inter.
- Math: KaTeX (always standard notation).
- Motion: subtle step-by-step playback (150-300ms), no flashy animations.

## Information architecture

```text
Home / Chapter Picker
  -> Correction Board (default MVP)
  -> Lesson Board
Correction Board
  -> Confirm extracted handwriting (conditional)
  -> Correction result (annotated board)
  -> Hint ladder
  -> Practice exercise
```

## Screen S0 — Home / Chapter Picker

### Purpose
Get the student into a useful session in under 10 seconds.

### Content
- Fixed: `2BAC` / `PC` / `Math`
- Chapter cards (M1-M4)
- Objective chips per chapter
- Script toggle: `Latina | عربية`
- Language mode: `Darija + FR termes` (default), `Français`
- CTAs: `S7e7 lia` (primary), `Chrahli` (secondary)

### States
- Default: M1 selected (Dérivation)
- No objective selected -> prompt to choose
- Coming soon chapters (disabled, visible roadmap)

## Screen S1 — Correction Board (MVP main)

### Layout (desktop/tablet)
- **Top bar:** brand, level/filière/subject/chapter, script toggle, language mode
- **Left rail:** chapters/objectives, tool palette, upload
- **Center:** whiteboard canvas (primary)
- **Right rail (Prof panel):** diagnosis, why, fix steps, hints, confidence, next action
- **Bottom bar:** problem/answer input + `S7e7 lia` button

### Primary user actions
- Upload notebook photo
- Draw/write solution on board
- Type the problem/steps
- Click `S7e7 lia`
- Use hint ladder
- Request similar exercise

### Board tools (MVP)
- Select/move
- Pen
- Eraser
- Text
- Arrow/box/highlight (AI uses these; user optional)
- Undo/redo
- Zoom/pan
- Upload image to canvas
- Clear board (confirm)

## Screen S2 — Handwriting confirmation (conditional)

Shown when image is uploaded and extraction confidence is medium/low.

### UI
- Original image preview
- Extracted text/LaTeX (editable)
- Message:
  - Latin: `Hadi hiya lktaba li qrit? 7a99e9ha 9bel ma nse7e7.`
  - Arabic: `هادي هي الكتابة لي قريت؟ حققها قبل ما نصحح.`
- Actions: `S7i7, kml` / `Beddel` / `Re-upload`

### Rules
- High confidence: skip confirmation
- Low confidence: block grading and ask for clearer photo

## Screen S3 — Correction result (same board)

### Result sequence
1. Keep student's attempt visible.
2. Mark correct steps (green checks).
3. Circle first key mistake (red).
4. Show short diagnosis in Prof panel.
5. Animate corrected steps.
6. Box final answer.
7. Offer similar exercise.

### Prof panel structure
- `L7ukm:` correct / partial / incorrect
- `Chno s7i7:`
- `Fin lghalat:`
- `3lach:` (Darija explanation, FR scientific term preserved)
- `Kifach nse7ho:` step list
- `Confidence:` high/medium/low
- Actions: `Hint`, `Chowiya l7al kaml`, `3tini tamrin kif bhalou`, `Replay`

### Example copy (Latin)
- `Qrib bzaf! Ghir khssek t3awd had l'étape.`
- `Hna drti ghalat f la dérivée dyal x^n. Khassk tderb f l'exposant: (x^n)' = n*x^(n-1).`

### Example copy (Arabic script)
- `قريب بزاف! غير خاصك تعاود هاد l'étape.`
- `هنا درتي غلط ف la dérivée ديال x^n. خاصك تضرب ف l'exposant: (x^n)' = n*x^(n-1).`

## Screen S4 — Lesson Board (`Chrahli`)

### Purpose
Explain concept step by step from the selected chapter/objective.

### UI
- Same layout as correction board
- Left: lesson step list
- Center: board draws lesson progressively
- Right: summary, prerequisites, common mistakes, mini practice
- Controls: previous / next / play / pause / replay / speed

## Screen S5 — Practice

- AI gives one similar exercise (same objective, close difficulty)
- Student solves on board or types
- `S7e7 lia` reuses correction flow
- Show "same mistake repeated?" indicator (later)

## Global UI states

| State | Behavior |
|---|---|
| Empty | Friendly prompt + sample problem button |
| Loading | Skeleton in Prof panel, board shows "Prof kayfekker..." |
| Streaming/steps | Steps appear progressively |
| Unclear handwriting | Confirmation/retry UI |
| Error | Human message + retry, preserve user input |
| Low confidence | Show warning and ask confirmation |
| Success | Annotated board + next action |

## Accessibility & usability

- Keyboard shortcuts: undo/redo, next/prev step, submit
- Large click targets (mobile/tablet)
- Color is not the only signal (icons/labels for correct/wrong)
- Readable contrast on paper canvas
- Arabic script rendering tested (line height, font fallback)
- Avoid tiny side-panel text

## UX metrics (instrument)

- Time to first useful output
- Correction completion rate
- Hint usage rate
- "Helpful" rating
- Repeat same mistake rate
- Unclear-handwriting rate
- Return sessions (manual MVP tracking ok)
