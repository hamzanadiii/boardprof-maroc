# AGENTS.md — BoardProf Maroc

This file guides coding agents working in this repository.

## Project summary

BoardProf Maroc is a Moroccan-curriculum AI tutor with a whiteboard-first UX.
MVP target: **2BAC PC Math** (4 chapters), with explanations/corrections in **Darija + French scientific terms**. Darija script must be user-selectable: **Latin** or **Arabic**.

## Non-negotiables

- **Board-first UX:** the canvas is the main surface; avoid chat-wall UI.
- **Correction quality over flash:** the core value is detecting the exact student mistake and explaining why.
- **Structured AI outputs:** model responses must conform to JSON schemas (`LessonPlan`, `CorrectionPlan`) before rendering.
- **Language policy:**
  - Explanation in Darija.
  - Scientific terms remain in French (e.g., `dérivée`, `limite`, `continuité`, `suite`, `fonction`).
  - Math notation stays standard/LaTeX.
  - Support both Darija scripts: `latin` and `arabic`.
- **Scope discipline (MVP):** 2BAC PC Math only, 4 chapters only. No broad platform features.
- **Trust & safety:** if handwriting is unclear, ask for confirmation; do not guess. Show confidence.

## Recommended stack

- Frontend: Next.js + TypeScript + Tailwind + tldraw (whiteboard) + KaTeX
- Backend (MVP): Next.js route handlers
- AI/data services (when needed): Python (FastAPI/scripts) for eval, RAG, data processing
- DB/Storage: Supabase (Postgres + Storage)
- Primary model (planned): Gemini 2.5 Pro (multimodal) with JSON schema output; fallback GPT-4.1

## Where to look first

- `docs/plans/00-vision-and-scope.md` — product decisions
- `docs/plans/01-product-ui-ux-spec.md` — screens and UX behavior
- `docs/plans/02-curriculum-model-2bac-pc-math.md` — curriculum/mistake model
- `docs/plans/03-ai-architecture-and-schemas.md` — AI pipeline and JSON schemas
- `prompts/schemas/` — schema files
- `data/` — curriculum, glossary, eval cases

## Working conventions

- Keep changes small and aligned with the MVP wedge.
- Prefer TypeScript for product code, Python for AI/data/eval tooling.
- Do not add heavy dependencies without clear need.
- When adding AI behavior, add/update eval cases in `data/eval/`.
- Any user-facing Darija copy must include both script variants when stored as content/examples.
- Validate JSON outputs against schemas before rendering to the board.

## MVP chapters (order)

1. Dérivation et étude des fonctions
2. Limites et continuité
3. Suites numériques
4. Fonctions logarithmiques

## Definition of "wow"

A student uploads a handwritten 2BAC math solution and gets:
- correct/incorrect steps marked on the board,
- the exact first key mistake circled,
- a clear Darija explanation using French scientific terms,
- corrected steps,
- one similar practice exercise.
