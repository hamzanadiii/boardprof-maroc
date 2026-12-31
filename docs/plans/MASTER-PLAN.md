# MASTER PLAN — BoardProf Maroc

> **One-liner:** An AI Moroccan prof that explains and corrects 2BAC math on a whiteboard, in Darija + French scientific terms (Latin/Arabic script).

## Locked decisions

- Filière first: **2BAC PC**
- Subject: **Math**
- MVP chapters: **M1 Dérivation** (start), **M2 Limites/Continuité**, **M3 Suites**, **M4 Logarithmes**
- Language: **Darija + French scientific terms**
- Script: **Latin / Arabic** (user toggle)
- Hero flow: **S7e7 lia** (correct my solution on the board)
- Secondary: **Chrahli** (explain step-by-step)
- Stack: **TypeScript + Next.js + tldraw + KaTeX** / **Python for AI-data/eval**
- Model: **Gemini 2.5 Pro (primary)**, **GPT-4.1 (fallback)**

## Why this will win

- Real pain: 2BAC students need step-by-step correction, not just answers.
- Localized: Moroccan Darija + exam curriculum.
- Visual wow: whiteboard explanation + circled mistake + correction replay.
- Trust: shows reasoning, confidence, and confirmation when handwriting is unclear.

## The MVP loop

```text
Student uploads/writes solution
  -> AI reads attempt (vision + context)
  -> returns CorrectionPlan JSON
  -> board renders: correct marks + red circle on first key mistake + why + fix steps
  -> student asks for hint or similar exercise
```

## Architecture (core)

```text
UI (Next.js + tldraw)
  -> /api/tutor/* (orchestrator)
  -> LLM multimodal (structured JSON)
  -> schema validation + safety checks
  -> board renderer (deterministic)
  -> DB/logs/eval
```

## What is done now

- [x] Planning docs (vision, UX, curriculum model, AI architecture, data model, eval, stack, backlog, language guide)
- [x] Project folder structure created
- [x] Prompt templates + JSON schemas (LessonPlan/CorrectionPlan)
- [x] Curriculum seed (2BAC PC Math M1-M4) + M1 mistake patterns
- [x] Eval seed cases (Dérivation)
- [x] Next.js app scaffold (`apps/web`) with home + board + API stubs
- [x] Node.js LTS, Git, Python 3.12 installed on machine
- [x] Python venv created (`.venv`)
- [x] Git repo initialized with initial commit

## Next actions (in order)

1. **Finish dependency install**: `cd apps/web && npm install` (running/verify), then `pip install -r services/ai/requirements.txt`.
2. **Run the scaffold**: `npm run dev` and verify `/` and `/board`.
3. **Lock M1 curriculum**: validate Dérivation objectives against official 2BAC PC programme; add 20 real mistakes.
4. **Build LessonPlan renderer**: map JSON board actions to tldraw/Katex rendering.
5. **Integrate model**: implement `/api/tutor/explain` with Gemini 2.5 Pro + schema validation.
6. **Build correction flow**: image upload -> confirm extraction -> `/api/tutor/correct` -> annotated board.
7. **Eval**: run 20-case M1 golden set (Latin + Arabic script).
8. **Test with 5 students**: measure clarity, mistake-detection, and return intent.

## Definition of done (MVP)

- M1 Dérivation works end-to-end.
- A handwritten solution gets a correct diagnosis and visual correction.
- Latin/Arabic Darija script toggle works.
- Scientific terms remain in French.
- No invalid JSON reaches the renderer.
- 5 real testers complete the flow; >=3 say it was clear/helpful.
