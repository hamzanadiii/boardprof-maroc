# BoardProf Maroc

BoardProf Maroc is an AI tutor for the Moroccan curriculum that teaches on a digital whiteboard like a real professor.

The first wedge is **2BAC PC / Math** with a bilingual tutoring experience:

- **Darija + French scientific terms** (default)
- User-selectable Darija script: **Latin** (`n7sbo`, `khassek`) or **Arabic** (`نحسبو`, `خاصك`)
- Core hero flow: **S7e7 lia** (correct my handwritten/board solution) + step-by-step replay
- Secondary flow: **Chrahli** (explain a concept on the board)

## MVP focus

- Level: `2BAC`
- Filiere: `PC`
- Subject: `Math`
- Chapters:
  1. Dérivation et étude des fonctions (first)
  2. Limites et continuité
  3. Suites numériques
  4. Fonctions logarithmiques

## Product principle

The board is the product. The AI does not dump walls of text; it teaches through progressive board steps, visual annotations, and misconception-focused correction.

## Repo structure

```text
boardprof-maroc/
  apps/
    web/                    # Next.js app (whiteboard UI + API routes)
  services/
    ai/                     # AI/eval/rag work (Python-friendly)
  data/
    curriculum/             # Moroccan curriculum maps
    eval/                   # Golden evaluation cases
    glossary/               # Darija/FR term rules
  prompts/
    system/                 # System prompts / language policy
    schemas/                # JSON schemas (LessonPlan, CorrectionPlan)
  docs/
    plans/                  # Product/UX/tech planning docs
    design/                 # Design references
    research/               # Notes and references
  scripts/                  # Utility scripts
```

## Planning docs

Start here:

1. [`docs/plans/00-vision-and-scope.md`](docs/plans/00-vision-and-scope.md)
2. [`docs/plans/01-product-ui-ux-spec.md`](docs/plans/01-product-ui-ux-spec.md)
3. [`docs/plans/02-curriculum-model-2bac-pc-math.md`](docs/plans/02-curriculum-model-2bac-pc-math.md)
4. [`docs/plans/03-ai-architecture-and-schemas.md`](docs/plans/03-ai-architecture-and-schemas.md)
5. [`docs/plans/04-data-model-and-api.md`](docs/plans/04-data-model-and-api.md)
6. [`docs/plans/05-model-evaluation.md`](docs/plans/05-model-evaluation.md)
7. [`docs/plans/06-tech-stack-and-setup.md`](docs/plans/06-tech-stack-and-setup.md)
8. [`docs/plans/07-build-backlog.md`](docs/plans/07-build-backlog.md)

## Status

Planning/modelisation phase. No production code yet.
