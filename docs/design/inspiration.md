# Design & Product Inspiration

## Visual inspiration

### Excalidraw (primary visual reference)
- URL: https://excalidraw.com
- Why: calm canvas-first UI, hand-drawn feel, minimal chrome, obvious tools.
- Take: whitespace, friendly rough shapes, simple toolbar, no clutter.
- Avoid: copying branding; we need a "prof tutor" layer (steps, diagnosis panel), not just a blank canvas.

### tldraw
- URL: https://tldraw.dev
- Why: agent/canvas SDK is ideal for programmatic drawing actions.
- Take: AI-friendly canvas primitives, state/control, extensibility.

## Product inspiration

### Khanmigo (pedagogy)
- URL: https://www.khanmigo.ai
- Take: Socratic tutoring, step-by-step guidance, don't just give the answer.
- Adapt: make it Moroccan (Darija + FR terms) and board-visual.

### Rivendell (closest concept)
- URL: https://github.com/tShyshatskyi/rivendell
- Take: AI tutor on whiteboard, reads handwriting, checks work.
- Adapt: Moroccan curriculum, bilingual Darija scripts, structured correction schema.

### zicojiao/ai-math-tutor
- URL: https://github.com/zicojiao/ai-math-tutor
- Take: structured board commands (write formula, mark incorrect, draw arrow), real-time feel.

### Firefly
- URL: https://github.com/ShAuRyA-Noodle/firefly
- Take: visual-first explanations (diagrams/animations), not text walls.

## UI patterns to use

- **Canvas dominant layout** (70%+)
- **Step player**: Prev / Play / Next / Replay
- **Annotation semantics**: green = correct, red = mistake, blue = focus
- **Prof panel**: verdict, what’s right, where mistake, why, fix, confidence, next action
- **Language toggle**: Latina / عربية always visible
- **Trust UI**: "I read this from your photo..." confirmation before grading

## Tone

- A real Moroccan prof: warm, direct, clear.
- "Qrib bzaf, ghir had l'étape..." not robotic or shaming.
