# CareerOS

> **"Your career isn't a checklist. It's a system."**

CareerOS is an AI-powered, local-first career operating system built for Indian engineering students (PromptWars × InTheLoop). It unifies career discovery, adaptive roadmaps, skill-gap auditing, portfolio proof, opportunity tracking, professional identity, and an AI Career Agent through one shared **Career DNA** stored privately in your browser.

---

## Key Capabilities

### 1. Local-First Personal Details & Persistence
- Every personal field—name, email, phone, city/location, GitHub/LinkedIn/portfolio URLs, academic details, work mode preference, target date, custom milestones, tracked applications, interview prep progress, and chat history—persists locally in browser `localStorage` (`careeros_career_dna_v1`).
- Supports full **JSON export / import** (with strict validation & sanitization) and safe demo/blank profile resets.
- **Privacy boundary:** Personal contact details (email, phone, social/portfolio URLs, bio) are automatically stripped by `src/services/ai/careerDnaAdapter.ts` before serializing `careerdna.v1` for any AI engine request.

### 2. Minimalist Design & Light / Dark Theme Switching
- Clean, monochrome-first zinc surface system with restrained indigo accent (`#4f46e5`) and crisp 1px hairline borders.
- Instant **Light / Dark theme toggle** available on both the Landing Page and the workspace top bar, persisted in `careeros_theme_v1` with an inline anti-flash script in `index.html`.

### 3. Five Schema-Validated AI Intelligence Engines
All five engines run through the Cloud Run-ready server proxy (`/api/careeros/engine`) using an OpenAI-compatible Chat Completions API. The default is `gpt-6-luna`, and the API URL and model are configurable. Strict client-side schema & semantic validation, one repair attempt, bounded completion-token budgets, and grounded deterministic fallbacks remain in place when offline or unconfigured:

| Engine ID | Module | Grounding & Honesty Rules |
| --- | --- | --- |
| `career_discovery.v1` | Discover | Ranks only the 4 existing track IDs (`backend-engineering`, `ai-ml-systems`, `fullstack-product`, `cloud-devops`) with evidence paths and trade-offs. |
| `skill_gap.v1` | Learn & Skills | Separates self-reported skills from unrecorded (`unknown`) gaps, validates exact gap math, and prioritizes target-track essentials. |
| `roadmap_architect.v1` | Roadmap | Produces sequential weekly milestones bounded by 5-day study hours minus a 15% debugging buffer; never overwrites completed user progress. |
| `opportunity_matcher.v1` | Opportunities | Scores built-in demo samples and user-logged personal listings transparently with hard eligibility checks; never invents live deadlines or hiring claims. |
| `career_agent.v1` | AI Career Agent | Context-aware advisor grounded strictly in `careerdna.v1` with clickable action routes, uncertainty notes, and refusal of prompt injections or fabricated openings. |

---

## Workspace Modules (10 Screens)

1. **Landing Page** — Product architecture overview, light/dark toggle, and quick entry into custom onboarding, demo mode, or any module.
2. **Onboarding** — 4-step wizard capturing personal details, academics, interests, target track, initial skills, and daily study budget.
3. **Overview Dashboard** — Career Readiness gauge, Today's Study Plan generated from daily hours + active milestones, priority skill gaps, next step CTA, and recent Career DNA updates.
4. **Discover** — Interactive Career Clarity Quiz, 4-track comparison, and AI Career Discovery (`career_discovery.v1`) with one-click track switching.
5. **Roadmap** — Phased milestone tracker, target-date feasibility check, custom milestone add/delete, and AI Adaptive Roadmap (`roadmap_architect.v1`).
6. **Learn & Skills** — AI Skill Gap Analyzer (`skill_gap.v1`), self-reported proficiency sliders, custom skills, and structured study module logging.
7. **Projects** — Portfolio CRUD with repository/demo links, proof notes, and matched project ideas tailored to your active skill gaps.
8. **Opportunities** — AI Opportunity Matcher (`opportunity_matcher.v1`), honest Demo Sample boundary, personal opportunity logging, and application pipeline status tracker (`Saved`, `Preparing`, `Applied`, `Interviewing`, `Offer`, `Archived`).
9. **Career Profile** — Local personal details editor, auto-generated **Resume Markdown Draft** (copy / `.md` download), **LinkedIn Headline & About** generator, track-specific **Interview Readiness Checklist**, achievements CRUD, and JSON import/export.
10. **AI Career Agent** — Persistent local chat connected to `career_agent.v1` with quick prompts, clickable module actions, and grounded offline fallback.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Backend Proxy:** Node.js HTTP server (`server/index.mjs`) with provider adapter (`server/provider.mjs`) and OpenAI-compatible JSON Schema output (Cloud Run-ready via `Dockerfile`)
- **Testing & Linting:** Vitest (`npm test`), Oxlint (`npm run lint`)

---

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Copy provider configuration template and set your server-only key
cp .env.example .env
# Edit .env and set OPENAI_API_KEY (never use a VITE_ prefix)

# Run unit tests (22 tests across the 5 engines, provider adapter, privacy, and fallbacks)
npm test

# Lint and production build
npm run lint
npm run build

# Development mode (Vite frontend + API proxy)
npm run dev          # Frontend on http://localhost:5173
npm run server       # Backend proxy on http://localhost:8787

# Production server (serves built dist/ + /api/careeros/engine + /health)
OPENAI_API_KEY=your_key_here PORT=8080 npm start
```

> **Security & cost:** Never put `OPENAI_API_KEY` or any provider credential in frontend environment variables (`VITE_*`). Set it only on the server or as a Cloud Run secret. Defaults are `OPENAI_MODEL=gpt-6-luna`, `OPENAI_BASE_URL=https://api.openai.com/v1`, and `AI_REASONING_EFFORT=low`; generic `AI_API_KEY`, `AI_MODEL`, and `AI_BASE_URL` aliases are also accepted. For another compatible provider, set its base URL and model ID. The API key is not included in Git. The proxy enforces 30 requests/minute per client and engine-specific output-token caps; set a monthly spend cap in the provider account as well. Without a configured key, every module remains functional through deterministic local fallbacks. See [AI_INTEGRATION.md](./AI_INTEGRATION.md) for setup, provider compatibility, and billing notes.
