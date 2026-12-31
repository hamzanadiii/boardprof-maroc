# 03 — AI Architecture & Schemas

## Goal

Make the AI reliable, visual, and pedagogically useful by separating:
1. **reasoning/tutoring** (model)
2. **structured plan** (JSON)
3. **board rendering** (deterministic app)

This is the core technical concept of BoardProf.

## High-level architecture

```text
User input
  - question / exercise text
  - canvas snapshot
  - uploaded notebook photo
  - selected chapter/objective + language settings
        |
        v
API Orchestrator (Next.js route handler, MVP)
  - validate request
  - load language policy + glossary
  - load curriculum context (chapter/objective/mistake patterns)
  - route intent: explain | correct | hint | practice
        |
        v
Model Layer
  - Multimodal LLM (primary: Gemini 2.5 Pro)
  - Structured JSON output (schema constrained)
  - Optional fallback: GPT-4.1
        |
        v
Post-processing
  - JSON schema validation
  - safety/uncertainty checks
  - math sanity checks (lightweight)
  - normalization (script/language policy)
        |
        v
Board Renderer (frontend)
  - render board actions (write/draw/highlight/circle/box)
  - animate step-by-step
  - show prof panel (diagnosis/hints/confidence)
        |
        v
Persistence / Eval
  - save session/attempt/correction
  - log mistake events
  - feed eval dataset
```

## MVP components

### Frontend (Next.js)
- `BoardCanvas` (tldraw)
- `ProfPanel` (diagnosis/hints/actions)
- `LessonPlayer` (step playback)
- `LanguageToggle` (Latin/Arabic)
- `UploadAndConfirm` (handwriting extraction confirmation)

### Backend (MVP)
- `POST /api/tutor/explain` -> returns `LessonPlan`
- `POST /api/tutor/correct` -> returns `CorrectionPlan`
- `POST /api/tutor/practice` -> returns exercise + optional mini-plan
- `POST /api/tutor/transcribe-board` (optional) -> extracted attempt text/latex

### AI/data (Python, phase 1.5+)
- eval runner scripts
- prompt regression tests
- mistake analytics
- PDF ingestion/RAG (phase 2)

## Intent routing

| Intent | Trigger | Output |
|---|---|---|
| `explain` | "Chrahli..." / lesson mode | `LessonPlan` |
| `correct` | "S7e7 lia..." / image or solution submission | `CorrectionPlan` |
| `hint` | user asks for hint / hint level | `CorrectionPlan` partial (hint only) |
| `practice` | "3tini exercice kif bhalou" | `PracticePlan` (or simple exercise payload) |

## Language policy (enforced)

### Rules
- Explain in Moroccan Darija.
- Keep scientific terms in French.
- Keep math in LaTeX/standard notation.
- Script must follow `darija_script`:
  - `latin` (default): readable Latin (`khassek`, `n7sbo`, `daba`, `ghadi`), allow user numbers style but normalize to readable Latin in outputs.
  - `arabic`: Arabic script Darija (`خاصك`, `نحسبو`, `دابا`, `غادي`) while keeping French scientific terms as-is.
- Never shame the student.
- If uncertain about handwriting, set `needs_confirmation=true` or low confidence and ask confirmation.

### Glossary policy
A glossary file maps concepts to canonical FR terms to avoid drift:
- derivative -> `dérivée`
- limit -> `limite`
- continuity -> `continuité`
- sequence -> `suite`
- domain -> `domaine de définition`

## JSON Schema contracts

### 1) LessonPlan (board explanation)

Required top-level fields:
- `type`: `"lesson_plan"`
- `meta`: level/filiere/subject/chapter/objective/language_mode/darija_script
- `title`
- `steps[]`
- `final_answer` (optional but recommended)
- `common_mistakes[]`
- `practice` (optional)

Step fields:
- `id`
- `kind` (`intro|rule|compute|check|warning|summary`)
- `content_darija`
- `board_actions[]`
- `narration_hint` (optional, phase 2 voice)

Board action types (MVP):
- `write_text` `{text, x, y, size?, color?}`
- `write_latex` `{latex, x, y, size?, color?}`
- `draw_arrow` `{from:{x,y}, to:{x,y}, color?}`
- `draw_box` `{x,y,w,h,color?,target?}`
- `circle` `{x,y,r,color?,target?}`
- `highlight` `{target, color?}`
- `strike` `{target, color?}`
- `note` `{text, x, y, color?}`
- `pause` `{ms}`

### 2) CorrectionPlan (the hero)

Required top-level fields:
- `type`: `"correction_plan"`
- `meta`
- `problem`
- `student_attempt_summary`
- `verdict` (`correct|partial|incorrect|unclear`)
- `confidence` (0-1)
- `correct_parts[]`
- `mistake` (nullable when correct/unclear)
- `fix_steps[]`
- `hint_ladder[]` (3 levels preferred)
- `similar_exercise`
- `needs_confirmation` (bool)
- `confirmation_prompt` (nullable)

Mistake object:
- `step_ref`
- `type` (code from curriculum mistake patterns when possible)
- `what_is_wrong`
- `why_wrong_darija`
- `correct_rule_fr`

## Example: CorrectionPlan (Latin script)

```json
{
  "type": "correction_plan",
  "meta": {
    "level": "2BAC",
    "filiere": "PC",
    "subject": "Math",
    "chapter": "Dérivation et étude des fonctions",
    "objective": "D1.2",
    "language_mode": "darija_fr",
    "darija_script": "latin"
  },
  "problem": "7seb la dérivée dyal f(x)=3x^2+2x",
  "student_attempt_summary": "f'(x)=3x+2",
  "verdict": "partial",
  "confidence": 0.93,
  "correct_parts": [
    {"step_ref": "term_2", "note": "(2x)' = 2 s7i7a."}
  ],
  "mistake": {
    "step_ref": "term_1",
    "type": "D-PWR-01",
    "what_is_wrong": "ktebti (3x^2)' = 3x",
    "why_wrong_darija": "Nsit tderb f l'exposant. La règle dyal la dérivée: (x^n)' = n*x^(n-1).",
    "correct_rule_fr": "(x^n)' = n*x^(n-1)"
  },
  "fix_steps": [
    {"id":"f1","content_darija":"Nchoufou lghalat f had l'étape.","board_actions":[{"action":"circle","x":320,"y":180,"r":34,"color":"#dc2626"}]},
    {"id":"f2","content_darija":"N appliquiw la règle dyal la dérivée:","board_actions":[{"action":"write_latex","latex":"(3x^2)' = 2\\cdot 3x^{2-1}=6x","x":140,"y":260,"color":"#1d4ed8"}]},
    {"id":"f3","content_darija":"Donc la réponse s7i7a hiya:","board_actions":[{"action":"write_latex","latex":"f'(x)=6x+2","x":140,"y":320,"color":"#166534"},{"action":"draw_box","x":130,"y":310,"w":190,"h":48,"color":"#166534"}]}
  ],
  "hint_ladder": [
    {"level":1,"hint":"Rje3 l la règle dyal la dérivée dyal x^n."},
    {"level":2,"hint":"F 3x^2, chno ndirou b l'exposant 2?"},
    {"level":3,"hint":"Khassek tderb 2*3 w tn9es 1 mn l'exposant."}
  ],
  "similar_exercise": {
    "prompt": "7seb la dérivée dyal g(x)=4x^3 + x",
    "expected_answer": "g'(x)=12x^2 + 1"
  },
  "needs_confirmation": false,
  "confirmation_prompt": null
}
```

## Prompting strategy (MVP)

System prompt layers (in order):
1. **Role:** Moroccan 2BAC math prof, supportive, precise.
2. **Language policy:** Darija explanation + French scientific terms + script mode.
3. **Task contract:** output valid JSON only (matching schema).
4. **Curriculum context:** chapter/objective + known mistake patterns.
5. **Pedagogy:** diagnose first key mistake, explain why, then fix.

User payload:
- problem text
- student attempt text (or extracted text)
- image/canvas snapshot (multimodal)
- requested mode (`explain|correct|hint|practice`)

## Validation and guardrails

- Reject/repair invalid JSON (one retry with "fix JSON only" prompt).
- If `needs_confirmation=true`, do not present a confident correction.
- If math confidence is low, show warning and partial guidance.
- Log model output + validation failures for eval.
- Never execute arbitrary code from model output; only whitelisted board actions.

## Observability (minimum)

Log per request:
- request id, mode, chapter/objective
- language/script settings
- model name + latency + token/cost (if available)
- schema valid? (yes/no)
- verdict/confidence/mistake_type
- user feedback (`helpful` boolean)

## Phase 2/3 extensions

- RAG: official course notes/PDF chunks cited in steps
- Voice: TTS per step (`narration_hint`) + captions
- Realtime conversation: interruptible voice + board pointing
- Student mastery model: spaced repetition based on mistake events
