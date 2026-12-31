# 07 — Build Backlog (step by step)

## Rule

Build one killer loop first: **upload/write solution -> get annotated correction on board**.

## Phase 0 — Planning & modelisation (current)

- [x] Vision + scope locked
- [x] UI/UX spec drafted
- [x] Curriculum model drafted (M1-M4)
- [x] AI architecture + schemas drafted
- [x] Data model + API drafted
- [x] Model evaluation plan drafted
- [x] Project folder structure created
- [ ] Validate M1-M4 against official 2BAC PC Math programme
- [ ] Finalize M1 seed (objectives + 20 mistakes + 10 examples)
- [ ] Finalize 20-case golden eval set for Dérivation

## Phase 1 — MVP foundation (project setup)

- [ ] Install Node.js LTS, Git, Python
- [ ] Bootstrap `apps/web` with Next.js + TS + Tailwind
- [ ] Install `tldraw`, `katex`, `zod`
- [ ] Add env config (`.env.example` -> local env)
- [ ] Create base layout/theme (paper board style)
- [ ] Add language/script toggle state (Latin/Arabic)

## Phase 2 — Board + Lesson renderer

- [ ] Implement `BoardCanvas` (tldraw wrapper)
- [ ] Define TS types from JSON schemas
- [ ] Build `LessonPlan` renderer (text/latex/arrow/box/highlight)
- [ ] Build step player (next/prev/play/replay)
- [ ] Seed M1 concept: dérivée de `x^n`
- [ ] Implement `POST /api/tutor/explain`

**Milestone:** user can ask for a Dérivation explanation and see step-by-step board output.

## Phase 3 — Correction hero flow (S7e7 lia)

- [ ] Upload image / capture board snapshot
- [ ] Build extraction confirmation UI (when low confidence)
- [ ] Implement `POST /api/tutor/correct` (multimodal)
- [ ] Render `CorrectionPlan` annotations (green correct, red mistake, fix steps)
- [ ] Add confidence + “why wrong” panel
- [ ] Add hint ladder mode (`hint1/hint2/hint3/full`)

**Milestone:** user uploads handwritten derivative solution and gets correct mistake diagnosis + fix.

## Phase 4 — Practice + memory

- [ ] Generate similar exercise endpoint
- [ ] “Try again on board” loop
- [ ] Save sessions/attempts/corrections (Supabase or local JSON first)
- [ ] Track mistake events (`D-PWR-01`, etc.)
- [ ] Simple progress view per chapter/objective

## Phase 5 — Quality & trust

- [ ] Run 20-case M1 eval (Latin + Arabic)
- [ ] Fix top failure modes (math, script, JSON)
- [ ] Add “helpful / not helpful” feedback
- [ ] Add unclear-photo guidance and retake flow
- [ ] Tune prompts/glossary for Darija consistency

## Phase 6 — Expand content

- [ ] M2 Limites et continuité
- [ ] M3 Suites numériques
- [ ] M4 Fonctions logarithmiques
- [ ] Add more exam-style exercises per objective

## Phase 7 — “Real prof” enhancements

- [ ] Step-synced voice narration (TTS) + captions + mute/speed
- [ ] Teach-from-my-notes (PDF upload + RAG + citations)
- [ ] Student mastery dashboard and spaced repetition
- [ ] Real-time voice interaction (interruptible)

## Suggested 2-week execution plan

### Week 1
- Day 1: install/setup + Next.js bootstrap
- Day 2: board UI + layout + language toggle
- Day 3: LessonPlan schema/types + renderer
- Day 4: explain endpoint + Gemini integration
- Day 5: M1 lesson demo polish

### Week 2
- Day 6: image upload + confirmation UI
- Day 7: correction endpoint + schema validation
- Day 8: correction rendering/annotations
- Day 9: hint ladder + similar exercise
- Day 10: test with 5 students + fix failures

## Definition of done (MVP demo)

- Works for M1 Dérivation on 5 real examples.
- Supports Darija script toggle (Latin/Arabic).
- Shows board steps + circled mistake + why + corrected solution.
- No schema-invalid responses reach the renderer.
- At least 3 testers say explanation was clear.
