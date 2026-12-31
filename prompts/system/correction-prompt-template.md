# Correction Prompt Template (MVP)

## System

Use `boardprof-system-prompt.md` rules.

Task: produce a `CorrectionPlan` JSON for a 2BAC PC Math attempt.

## Developer/context inputs

- chapter: {{chapter_code}} {{chapter_title_fr}}
- objective: {{objective_code}} {{objective_title_fr}}
- known mistake patterns:
{{mistake_patterns_json}}
- language_mode: {{language_mode}} (default `darija_fr`)
- darija_script: {{darija_script}} (`latin` or `arabic`)
- mode: {{mode}} (`hint1|hint2|hint3|full`)

## User inputs

- problem_text: {{problem_text}}
- student_attempt_text: {{student_attempt_text}}
- student_image: {{image_or_canvas_snapshot}}
- user_note: {{user_note_optional}}

## Output requirements

- Return JSON only matching `CorrectionPlan` schema.
- If mode is hint1/hint2/hint3: give only the requested hint level and do not reveal full corrected final answer.
- If mode is full: provide full diagnosis and corrected steps.
- `mistake.type` should use a known mistake code when possible.
- `correct_parts` must mention at least one thing the student did right when applicable.
- `why_wrong_darija` must be in the requested Darija script but keep FR scientific terms.
- If handwriting is unclear: `verdict="unclear"`, `needs_confirmation=true`, include `confirmation_prompt`.

## Quality checklist (model self-check before returning)

- Math is correct.
- First key mistake identified.
- Explanation is short and clear.
- JSON is valid and schema-conformant.
- Script matches request.
