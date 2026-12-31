# 00 — Vision & Scope (BoardProf Maroc)

## Vision

Build an AI professor for Moroccan students that teaches on a **digital whiteboard** like a real prof: explains step by step, watches the student's work, and corrects the exact misconception.

The experience should feel human, calm, and visual (Excalidraw-like), not like a chat wall.

## Problem

Students (2BAC) often know the lesson "a bit" but fail on method, steps, and common exam mistakes. Existing tools usually:
- give final answers too quickly,
- explain in generic language,
- do not understand handwritten Moroccan notebook work,
- do not adapt to the local curriculum.

## Product promise

> "Sift lia lmochkil, w ana nghadi nchrah lik w nse7e7 lik b Darija, b termes scientifiques b Français, b7al prof f tableau."

## Locked decisions (v0)

- **Name (working):** BoardProf Maroc
- **Market:** Morocco
- **First wedge:** 2BAC > Filière PC > Math
- **MVP chapters (4):**
  1. Dérivation et étude des fonctions (start here)
  2. Limites et continuité
  3. Suites numériques
  4. Fonctions logarithmiques
- **Language mode default:** Darija + French scientific terms
- **Darija script:** user-selectable `Latin` or `Arabic`
- **Hero flow:** `S7e7 lia` (correct my handwritten/board solution)
- **Secondary flow:** `Chrahli` (explain concept step by step)
- **Platform:** Web app (desktop/tablet first)
- **Build stack direction:** TypeScript (Next.js) + Python (AI/data/eval tooling)

## Why this wedge

- Fits the creator's AI/data background and daily environment (students/classmates).
- High-value exam context (2BAC national exam).
- Derivation/limits/suites/logarithms produce clear step-by-step mistakes that are easy to visualize and correct.
- "Correct my handwritten solution" is a strong, demoable wow.

## Target users (MVP)

- Primary: 2BAC PC students preparing for exams.
- Secondary: 2BAC students in other filières needing Math help (later).
- Early adopters: creator + classmates/friends.

## Core user jobs

1. "Chrah lia had lconcept b tariqa sahla." (understand)
2. "S7e7 lia had l'exercice w werini fin ghalet." (correct)
3. "3tini exercice kif bhalou bach netmernen." (practice)

## MVP scope

### In scope
- Chapter picker (2BAC PC Math, 4 chapters)
- Whiteboard UI (draw, text, shapes, upload image)
- Lesson generation as step-by-step board plan (`Chrahli`)
- Handwritten/board correction as annotated board plan (`S7e7 lia`)
- Darija+FR language with script toggle (Latin/Arabic)
- Hint ladder (Socratic) before full solution
- One similar practice exercise after correction
- Basic session history + mistake logging (local/db)

### Out of scope (for now)
- All filières/levels/subjects
- Real-time voice conversation
- Full student accounts/social/classroom features
- Payments
- Perfect OCR for every messy photo
- Auto-grading official exams end-to-end
- RAG from full textbooks (phase 2)

## Success criteria (MVP)

- A student can go from problem -> correction in under ~30 seconds (excluding model latency spikes).
- In a 20-case eval set, the system identifies the main mistake correctly in >= 80% of cases.
- Darija explanations are rated "clear" by testers.
- French scientific terms remain consistent (no random term drift).
- 5 real students/classmates complete at least one correction flow and 3 return.

## Product principles

- **Pen before voice:** explanation/correction quality first.
- **Narrow but excellent:** 4 chapters done well.
- **Show the reasoning:** steps visible on board.
- **Diagnose, don't judge:** supportive prof tone.
- **Be honest:** ask for confirmation when input is unclear.

## Risks

- Math hallucinations / wrong correction
- Inconsistent Darija style across scripts
- Poor handwriting/photo quality
- Curriculum mismatch with official programme
- Scope creep

## Mitigations

- Structured JSON outputs + schema validation
- Golden eval set from real 2BAC mistakes
- Handwriting confirmation step
- Manual curriculum seed/validation
- Strict MVP non-goals
