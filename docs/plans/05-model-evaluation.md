# 05 — Model Evaluation (which model to use)

## Decision (recommended)

**Primary (MVP): Gemini 2.5 Pro** (multimodal, structured JSON output)  
**Fallback:** GPT-4.1 (or latest GPT-4o family model available)  
**Later optimization:** use a smaller/cheaper model for routing, extraction-only, or simple hinting.

Do not add multiple LLMs before measuring failures.

## Why this decision

BoardProf needs a model that is strong at all of these at once:

- **Vision**: read handwritten math (notebook photos/canvas snapshots)
- **Math reasoning**: detect the actual mistake, not just restate the answer
- **Multilingual control**: Moroccan Darija explanation + French scientific terms
- **Script control**: output Darija in **Latin** or **Arabic** on demand
- **Structured outputs**: reliable JSON for `LessonPlan` / `CorrectionPlan`
- **Latency/cost**: fast enough for interactive tutoring

Gemini 2.5 Pro is the best MVP default because it is strong on multimodal vision + French/Arabic + long context + structured outputs. GPT-4.1 is an excellent fallback for instruction following and JSON reliability.

## Candidate comparison

| Model | Vision/handwriting | Math/tutoring | Darija + FR control | JSON reliability | Cost/latency | Role |
|---|---|---|---|---|---|---|
| **Gemini 2.5 Pro** | Very strong | Strong | Strong FR/Arabic; Darija good with strict prompting | Good (schema mode) | Medium | **Primary** |
| **GPT-4.1** | Strong | Strong | Strong instruction control; test Darija nuance | Very strong | Medium | **Fallback** |
| **Claude (latest Sonnet class)** | Strong | Very strong explanations | Good, but test Arabic-script/Darija | Strong | Medium | Alternative |
| **Gemini Flash / small GPT** | OK | weaker on diagnosis | inconsistent | ok | Low | Secondary tasks only |
| **Mathpix/MyScript** (not LLM tutor) | Excellent for math OCR | N/A | N/A | N/A | extra cost | OCR assist only |

## Evaluation plan (before building full product)

### Golden set (20 cases, M1 Dérivation first)

Build `data/eval/derivation-golden-cases.json` with:
- 10 handwritten/typed student attempts (correct + wrong)
- 4 concept explanation prompts (`Chrahli`)
- 3 hint requests (Socratic mode)
- 3 unclear-image cases

Each case must be tested in:
- `darija_script=latin`
- `darija_script=arabic`

Total test runs: 40.

### Scoring rubric (per run)

Score 0/1/2:

1. **Math correctness** (critical): is the math/fix correct?
2. **Mistake diagnosis**: did it find the real first key mistake?
3. **Pedagogy**: explanation is stepwise and helpful, not answer-dump
4. **Language policy**: Darija explanation + French scientific terms preserved
5. **Script correctness**: Latin or Arabic as requested
6. **JSON validity**: parses and matches schema
7. **Visual actionability**: board actions are usable (positions/targets make sense)

### Pass criteria for MVP

- Math correctness >= 90% (no critical wrong corrections)
- Mistake diagnosis >= 80%
- JSON validity >= 98% (after one repair retry)
- Script correctness >= 95%
- Language policy >= 90%
- p95 latency acceptable for demo (< 12s for correction, target < 8s)

## Runtime model policy

```text
request
  -> primary model (Gemini 2.5 Pro)
  -> schema validation
     -> if invalid JSON: repair retry (same model, "fix JSON only")
     -> if still invalid OR model error: fallback model (GPT-4.1)
  -> if low confidence / unclear handwriting: return needs_confirmation
  -> render
```

## Prompting/config defaults

- Temperature: `0.2` for correction, `0.4` for lesson explanation
- Max output: enough for 3-8 steps (keep compact)
- Force JSON schema / structured output
- Include curriculum context + mistake pattern candidates
- Include language/script policy in every request

## What to log (for model improvement)

- model, prompt version, schema version
- chapter/objective, mistake_code predicted
- confidence, needs_confirmation
- JSON valid (first try / retry / fail)
- latency, token usage/cost
- human rating: correct? helpful? language good?

## Decision rule

Pick the model with the best **math correctness + mistake diagnosis**. Language style can be improved by prompts/glossary; wrong math cannot be papered over.
