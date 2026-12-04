# CareerOS

> **"Your career isn't a checklist. It's a system."**

CareerOS is an AI-powered, local-first career operating system built for Indian students from **Class 10 through Intermediate/Diploma, B.Tech/UG, internships & job exits, M.Tech/MS, and PhD** (PromptWars × InTheLoop). It unifies Post-10th academic pathway planning, career discovery, adaptive roadmaps, skill-gap auditing, portfolio proof, opportunity tracking, professional identity, and an AI Career Agent through one shared **Career DNA** stored privately in your browser.

---

## Key Capabilities

### 1. Local-First Personal Details & Persistence
- Every personal field—name, email, phone, city/location, GitHub/LinkedIn/portfolio URLs, academic details, work mode preference, target date, custom milestones, tracked applications, interview prep progress, and chat history—persists locally in browser `localStorage` (`careeros_career_dna_v1`).
- Supports full **JSON export / import** (with strict validation & sanitization) and safe demo/blank profile resets.
- **Honest data boundary:** CareerOS stores the profile and chat locally. When a user runs an AI action, only the fields needed for that action and its prompt context are sent to the server-configured provider. Email, phone, display name, bio, and social/portfolio URLs are excluded from the normalized profile snapshot. The provider's retention policies still apply; the app discloses this next to AI actions.

### 2. Interactive Post-10th India Academic & Career Pathway
- Directly maps the end-to-end Indian student journey from **Class 10 → Intermediate (MPC/PCM) or Polytechnic Diploma → Undergraduate (B.Tech / B.E. / BCA / B.Sc CS / Interdisciplinary) → Postgraduate (M.Tech / MS / MCA) → Doctoral Research (PhD)**.
- Supports 4 switchable post-10th routes (`pcm-btech`, `diploma-btech`, `bsc-bca-mca`, `non-pcm-tech`) with persistent **"Where I am right now"** and **"Planned academic horizon"** controls saved to Career DNA.
- Every stage surfaces **Important Entrance Exams** (JEE Main/Advanced, TS/AP EAPCET, BITSAT, POLYCET, ECET, NIMCET, GATE, GRE, UGC-NET/IIT PhD screening), **Internship Windows**, and **Job Exit / Career Off-Ramp Points**, with one-click milestone addition straight into the student's adaptive roadmap.

### 3. Minimalist Design & Light / Dark Theme Switching
- Clean, monochrome-first zinc surface system with restrained indigo accent (`#4f46e5`) and crisp 1px hairline borders.
- Instant **Light / Dark theme toggle** available on both the Landing Page and the workspace top bar, persisted in `careeros_theme_v1` via an external same-origin bootstrap script (`public/theme-init.js`) so the server enforces a strict Content-Security-Policy (`script-src 'self'` without `'unsafe-inline'`).

### 4. Five Schema-Validated AI Intelligence Engines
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
2. **Onboarding** — 3-step wizard supporting students from Class 10, Intermediate (PCM/BiPC/Commerce), Polytechnic Diploma, B.Tech/UG, M.Tech/MCA, and PhD, capturing personal details, academics, interests, target track, initial skills, and daily study budget.
3. **Overview Dashboard** — Post-10th India Pathway progress bar (showing completed stages, current stage, next key exam, and job exit), Career Readiness gauge, Today's Study Plan, priority skill gaps, next step CTA, and recent Career DNA updates.
4. **Discover** — Interactive Career Clarity Quiz, 4-track comparison, and AI Career Discovery (`career_discovery.v1`) with one-click track switching.
5. **Roadmap** — Interactive **Post-10th India Education-to-Career Pathway** (streams, entrance exams, internship windows, and job exit off-ramps) paired with the phased milestone tracker, target-date feasibility check, custom milestone add/delete, and AI Adaptive Roadmap (`roadmap_architect.v1`).
6. **Learn & Skills** — AI Skill Gap Analyzer (`skill_gap.v1`), self-reported proficiency sliders, custom skills, and structured study module logging.
7. **Projects** — Portfolio CRUD with repository/demo links, proof notes, and matched project ideas tailored to your active skill gaps.
8. **Opportunities** — AI Opportunity Matcher (`opportunity_matcher.v1`), honest Demo Sample boundary, personal opportunity logging, and application pipeline status tracker (`Saved`, `Preparing`, `Applied`, `Interviewing`, `Offer`, `Archived`).
9. **Career Profile** — Local personal details editor, auto-generated **Resume Markdown Draft** (copy / `.md` download), **LinkedIn Headline & About** generator, track-specific **Interview Readiness Checklist**, achievements CRUD, and JSON import/export.
10. **AI Career Agent** — Persistent local chat connected to `career_agent.v1` with quick prompts, clickable module actions, and grounded offline fallback.

## Hackathon Problem Fit & Assumptions

**Chosen focus:** CareerOS directly addresses the PromptWars problem statement: Indian students face fragmented guidance from Class 10 stream selection ("MPC vs Polytechnic vs non-PCM") through entrance exams, college skill gaps, internship windows, job-exit decisions, and postgraduate/research paths (M.Tech, MS, PhD). The product is a personal career operating system—not a job board and not an employment guarantee.

**Approach and logic:** A single versioned Career DNA snapshot connects five focused AI engines. Deterministic calculations continue to power readiness, track-fit baselines, study budgets, and offline responses. AI can explain and propose changes, but each response is checked against engine contracts and application-level rules before it is shown. Completed progress remains controlled by the student.

**Assumptions and limits:** The MVP keeps the four established career-track IDs. Study capacity assumes a five-day week unless the user supplies another supported value, and roadmap proposals reserve time for debugging and slippage. Built-in opportunity records are explicitly illustrative; live openings are never fabricated or represented as verified. User-added listings remain user-supplied and should be checked on their official source.

**AI and privacy:** Provider calls are optional. Without a usable provider, the product labels and uses deterministic local fallbacks. Contact fields and direct profile identifiers are not included in the normalized profile snapshot, but selected academic/profile facts and user-entered prompt context may be sent to the configured provider. Configure keys only as server-side environment variables and disclose the provider's data policy to users.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, with pure unit-tested Career DNA state transitions (`src/utils/careerDnaTransitions.ts`) and reusable accessible UI primitives (`src/components/ui/ModalDialog.tsx`).
- **Backend Proxy:** Node.js HTTP server (`server/app.mjs`, `server/index.mjs`) with strict server-side input/PII sanitization (`server/inputSanitizer.mjs`), bounded per-client & process-wide rate limiting (`server/rateLimiter.mjs`), HTTPS-enforced OpenAI/Groq provider adapter (`server/provider.mjs`), HTTP timeouts, and opt-in trusted proxy headers (`CAREEROS_TRUST_PROXY_HEADERS=true`) (Cloud Run-ready via `Dockerfile`).
- **Testing & Linting:** Vitest unit/API integration tests (`npm test`), Playwright browser journeys plus full-route axe WCAG 2.0/2.1 A & AA accessibility checks (`npm run test:e2e`), Oxlint (`npm run lint`), and GitHub Actions quality gates.

---

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Copy provider configuration template and set your server-only key
cp .env.example .env
# Edit .env and set OPENAI_API_KEY (never use a VITE_ prefix)

# Run unit tests, provider adapter checks, and mock HTTP integration tests (no live API key required)
npm test

# Lint and production build
npm run lint
npm run build

# Install the browser once, then run production browser/accessibility checks
npx playwright install chromium
npm run test:e2e

# Development mode (Vite frontend + API proxy)
npm run dev          # Frontend on http://localhost:5173
npm run server       # Backend proxy on http://localhost:8787

# Production server (serves built dist/ + /api/careeros/engine + /health)
OPENAI_API_KEY=your_key_here PORT=8080 npm start
```

> **Security & cost:** Never put a provider credential in frontend environment variables (`VITE_*`). Set it only on the server or as a Render/Cloud Run secret. OpenAI defaults are `OPENAI_MODEL=gpt-6-luna` and `OPENAI_BASE_URL=https://api.openai.com/v1`. Groq can use `AI_API_KEY`, `AI_MODEL=openai/gpt-oss-20b`, and `AI_BASE_URL=https://api.groq.com/openai/v1`; the adapter omits Groq's unsupported `store` parameter and requires HTTPS for remote base URLs. `AI_REASONING_EFFORT=low` is supported by GPT-OSS models. The proxy enforces bounded per-client (30/min) and process-wide (60/min) rate limits, strict per-engine input allowlists, server-side PII stripping, and engine-specific output-token caps; also set the provider's spend/quota controls. Health checks and mock tests do not prove a live key works. Without a usable provider, modules show deterministic fallbacks with a reason. See [AI_INTEGRATION.md](./AI_INTEGRATION.md) for setup, compatibility, and deployment notes.
