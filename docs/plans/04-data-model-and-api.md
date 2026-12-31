# 04 — Data Model & API (MVP)

## Goal

Support the MVP loop (explain/correct/practice) with simple, extensible data structures.

## Storage choice (MVP)

- **Supabase Postgres** for structured data
- **Supabase Storage** for uploaded images/canvas snapshots
- Local JSON seed files in repo for curriculum/glossary/eval during planning and early dev

## Core tables

### `profiles` (optional in MVP, useful early)
- `id` uuid pk
- `display_name` text
- `level` text default `2BAC`
- `filiere` text default `PC`
- `language_mode` text default `darija_fr` (`darija_fr|fr`)
- `darija_script` text default `latin` (`latin|arabic`)
- `created_at` timestamptz

### `chapters`
- `id` uuid pk
- `code` text unique (`M1`)
- `level` text
- `filiere` text
- `subject` text
- `slug` text
- `title_fr` text
- `order_no` int
- `status` text (`mvp|next|later`)

### `objectives`
- `id` uuid pk
- `chapter_id` uuid fk -> chapters.id
- `code` text unique (`D1.2`)
- `slug` text
- `title_fr` text
- `description` text
- `order_no` int

### `mistake_patterns`
- `id` uuid pk
- `chapter_id` uuid fk
- `objective_id` uuid fk nullable
- `code` text unique (`D-PWR-01`)
- `title` text
- `signal` text
- `wrong_example` text
- `correct_rule` text
- `feedback_darija_latin` text
- `feedback_darija_arabic` text

### `sessions`
- `id` uuid pk
- `profile_id` uuid fk nullable
- `chapter_id` uuid fk
- `objective_id` uuid fk nullable
- `mode` text (`explain|correct|practice`)
- `language_mode` text
- `darija_script` text
- `created_at` timestamptz

### `attempts`
- `id` uuid pk
- `session_id` uuid fk
- `input_type` text (`text|image|canvas|mixed`)
- `problem_text` text
- `student_attempt_text` text nullable
- `image_path` text nullable
- `extracted_text` text nullable
- `extraction_confidence` numeric nullable
- `created_at` timestamptz

### `corrections`
- `id` uuid pk
- `attempt_id` uuid fk
- `verdict` text (`correct|partial|incorrect|unclear`)
- `confidence` numeric
- `mistake_code` text nullable
- `mistake_step_ref` text nullable
- `needs_confirmation` boolean default false
- `plan_json` jsonb
- `model_name` text
- `latency_ms` int nullable
- `created_at` timestamptz

### `mistake_events`
- `id` uuid pk
- `profile_id` uuid fk nullable
- `session_id` uuid fk
- `attempt_id` uuid fk
- `chapter_id` uuid fk
- `objective_id` uuid fk nullable
- `mistake_code` text
- `created_at` timestamptz

### `feedback`
- `id` uuid pk
- `session_id` uuid fk
- `attempt_id` uuid fk nullable
- `helpful` boolean
- `note` text nullable
- `created_at` timestamptz

## API (MVP)

All endpoints return JSON. AI-generated teaching payloads must validate against schemas.

### `POST /api/tutor/explain`
Request:
```json
{
  "chapter_code": "M1",
  "objective_code": "D1.2",
  "prompt": "Chrah lia kifach n7seb la dérivée dyal 3x^2+2x",
  "language_mode": "darija_fr",
  "darija_script": "latin"
}
```
Response: `LessonPlan`

### `POST /api/tutor/correct`
Request (multipart or JSON with image URL):
```json
{
  "chapter_code": "M1",
  "objective_code": "D1.2",
  "problem_text": "7seb la dérivée dyal f(x)=3x^2+2x",
  "student_attempt_text": "f'(x)=3x+2",
  "image_path": null,
  "language_mode": "darija_fr",
  "darija_script": "latin",
  "mode": "full"
}
```
`mode`: `hint1|hint2|hint3|full`
Response: `CorrectionPlan`

### `POST /api/tutor/practice`
Request:
```json
{
  "chapter_code": "M1",
  "objective_code": "D1.2",
  "based_on_mistake_code": "D-PWR-01",
  "language_mode": "darija_fr",
  "darija_script": "latin"
}
```
Response:
```json
{
  "type":"practice_exercise",
  "prompt":"...",
  "expected_answer":"...",
  "hint_ladder":[]
}
```

### `POST /api/tutor/confirm-extraction`
Used when handwriting extraction is uncertain.
Request:
```json
{ "attempt_id":"...", "confirmed_text":"...", "confirmed": true }
```
Response: updated attempt + next action.

## Validation rules

- `darija_script` must be `latin` or `arabic`
- `language_mode` must be `darija_fr` or `fr`
- `chapter_code` must exist in seeded curriculum
- AI output must pass JSON schema validation before returning to UI
- If `needs_confirmation=true`, UI must show confirmation step before final correction

## Security/privacy notes (MVP)

- Treat uploaded student images as private.
- Do not log raw images in plain logs; log paths/ids.
- Add deletion path for uploaded attempts later.
- Keep API keys server-side only.

## Minimal local-first alternative (if no DB day 1)

- Use JSON files in `data/` for curriculum/glossary
- Store session logs as local JSON lines in `.local-data/` (gitignored)
- Swap to Supabase once flow is validated
