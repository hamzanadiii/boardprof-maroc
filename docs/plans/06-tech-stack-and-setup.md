# 06 — Tech Stack & Setup

## Stack decision

### Recommended (MVP)

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Whiteboard:** `tldraw` SDK (React) for agent-friendly canvas actions
- **Math rendering:** KaTeX
- **Backend (MVP):** Next.js Route Handlers (`app/api/...`)
- **AI SDK layer:** Vercel AI SDK or direct provider SDKs (server-side only)
- **DB/Auth/Storage:** Supabase (Postgres + Storage; Auth later)
- **AI/data tooling:** Python 3.11+ scripts for evals, data prep, RAG experiments
- **Validation:** Zod (TS) + JSON Schema files
- **Observability:** basic structured logs first; Langfuse later

### Why TypeScript + Python (not Rust)

- **TypeScript** is best for the product: Next.js UI, whiteboard interactions, fast iteration.
- **Python** is best for AI/data work: evals, dataset processing, RAG, analysis.
- **Rust** is great for systems/perf/infra, but overkill here. The bottleneck will be model quality/latency, not CPU.
- Recommended combo for this project: **TS for app, Python for AI/data**.

## System prerequisites (developer machine)

Needed:
- Node.js LTS (>= 20)
- npm (or pnpm)
- Git
- Python 3.11+ (for eval/scripts)
- A code editor (VS Code / Cursor)
- A Google AI API key (Gemini) for MVP model tests

Optional:
- Supabase project/CLI
- pnpm
- uv (Python package manager)

## Windows install commands (winget)

Run in PowerShell:

```powershell
winget install --id OpenJS.NodeJS.LTS --exact --accept-source-agreements --accept-package-agreements
winget install --id Git.Git --exact --accept-source-agreements --accept-package-agreements
winget install --id Python.Python.3.12 --exact --accept-source-agreements --accept-package-agreements
```

After install, open a new terminal and verify:

```powershell
node --version
npm --version
git --version
python --version
```

## Project bootstrap (when Node is available)

From `boardprof-maroc/`:

```powershell
# create Next.js app in apps/web
npx create-next-app@latest apps/web --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm

# install UI/whiteboard/math deps
cd apps/web
npm install tldraw katex zod

# optional (AI/provider SDKs - choose what you use)
npm install @google/genai ai
```

## Python environment (for eval/data scripts)

From `boardprof-maroc/`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install pydantic python-dotenv jsonschema httpx
```

## Environment variables

Create `.env` (or `apps/web/.env.local`) from `.env.example`:

```env
# Primary model
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-pro

# Fallback model (optional)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1

# Supabase (phase 1+)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# App
APP_ENV=local
```

## Suggested package structure (target)

```text
apps/web/src/
  app/
    page.tsx                 # chapter picker / home
    board/page.tsx           # correction board
    api/tutor/explain/route.ts
    api/tutor/correct/route.ts
    api/tutor/practice/route.ts
  components/
    board/
    prof-panel/
    language/
    upload/
  lib/
    ai/
    schemas/
    curriculum/
    i18n/
  types/
```

## Skills / agent setup (for quality)

Project-level guidance:
- `AGENTS.md` (created) — project rules for coding agents
- `docs/plans/*` — source of truth for scope and specs
- `prompts/schemas/*` — output contracts

Recommended OpenCode/agent workflow skills to use when implementing:
- `frontend-design` / UI skill (for polished whiteboard UX)
- `browser` skill (for UI QA once app runs)
- `browse:browse` (for using the installed Chrome extension during testing)

Optional future local skills to add in `.opencode/skills/`:
- `curriculum-authoring` (how to add chapters/mistakes)
- `eval-runner` (how to run golden tests)
- `darija-style` (language/script consistency rules)

## Setup status (this machine)

Detected during planning:
- `winget`: available
- `node/npm`: not installed
- `git`: not installed
- `python`: Microsoft Store alias only (real Python not installed)

Action taken: attempted winget installs for Node.js LTS and Git (background). Verify with `node --version`, `git --version`, `python --version` in a new terminal.
