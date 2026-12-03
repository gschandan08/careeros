# CareerOS

> **"Your career isn't a checklist. It's a system."**

CareerOS is an AI-ready career operating system built for Indian engineering students. Rather than acting as a job board, resume builder, or disconnected chatbot, it unifies a student's academic baseline, skills, learning roadmap, projects, achievements, and target opportunities inside a single shared **Career DNA** state model.

---

## Features & Modules

CareerOS includes 10 interconnected screens powered by the same live Career DNA state:

1. **Landing Page** — Product positioning, Career DNA architecture overview, and entry points for custom onboarding or the demo persona.
2. **Onboarding** — 4-step wizard capturing academic details (degree, branch, year, CGPA), career interests, target track, primary goal, initial skill proficiencies, and daily study time.
3. **Overview Dashboard** — Personalized greeting, dynamic **Career Readiness Index** gauge (`Skills`, `Roadmap`, `Projects`, `Academics`), current career goal, roadmap progress & ETA, recommended next action, skill bars, and live activity feed.
4. **Discover** — Compares 4 engineering directions (**Backend Engineering**, **Applied AI & ML Systems**, **Full-Stack Product Engineering**, **Cloud & Platform Engineering**) with suitability scores, stack coverage, and gap explanations. Switching tracks updates the Career DNA roadmap dynamically.
5. **Roadmap** — Track-aware phased learning milestones (`Foundation`, `Core Engineering`, `Projects & Proof`, `Internship Readiness`) with status controls, timeline ETA calibrated to daily study hours, filtering, and custom milestone creation.
6. **Learn & Upskill** — Priority skill gap indicators, interactive proficiency sliders, custom skill entry, and structured study module hour/status tracking.
7. **Projects** — Portfolio manager supporting project creation, editing, deletion, complexity tiers (`Beginner`, `Intermediate`, `Production`), skills demonstrated, and engineering evidence notes.
8. **Opportunities** — Illustrative **Demo Sample** internships, hackathons, scholarships, and competitions ranked by Career DNA compatibility, with match explanations, gap notes, and bookmarking.
9. **Career Profile** — Unified professional identity summary with inline profile editing, skills & projects overview, achievement logging, JSON export, and demo reset.
10. **AI Career Agent** — Chat workspace clearly labelled as a **Phase 1 Local Simulation** that generates contextual audits, study schedules, project recommendations, and track comparisons directly from live Career DNA.

---

## Technology Stack

- **Frontend:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** `lucide-react`
- **Linting:** `oxlint`
- **Persistence (Phase 1):** Browser `localStorage` (`careeros_career_dna_v1`)

---

## Architecture

Every screen reads from and mutates one shared `CareerDNA` object managed via React Context and persisted locally:

```text
src/
├── types/career.ts               # TypeScript models for CareerDNA, skills, milestones, projects, opportunities
├── data/demoPersona.ts           # Arjun Sharma demo persona, career tracks, track-specific roadmaps, demo opportunities
├── utils/
│   ├── careerCalculations.ts     # Pure functions: readiness index, track suitability, opportunity matching, timeline ETA
│   └── storage.ts                # Defensive localStorage load/save and schema sanitization
├── services/
│   └── aiAgentService.ts         # Phase 1 deterministic local advisor (async boundary ready for Phase 2 backend)
├── context/CareerDNAContext.tsx  # Shared state provider & actions (track-aware roadmap generation, CRUD, activity log)
├── hooks/useCareerDNA.ts         # Typed context consumer hook
├── components/
│   ├── ui/Card.tsx               # Reusable Card, Badge, and Button primitives
│   ├── charts/ReadinessGauge.tsx # SVG Career Readiness gauge and dimension breakdown
│   └── layout/AppShell.tsx       # Responsive desktop sidebar + mobile navigation drawer
└── pages/                        # 10 application screens (Landing, Onboarding, Overview, Discover, Roadmap, Learn, Projects, Opportunities, Profile, Agent)
```

### Track-Aware Roadmap Personalization
- Selecting or changing a career track during **Onboarding** or in **Discover** generates milestones tailored to that track (`backend-engineering`, `ai-ml-systems`, `fullstack-product`, or `cloud-devops`).
- Re-running onboarding or clicking the already-active track preserves existing milestone progress.
- Switching to a new track replaces template milestones with the new track's roadmap while preserving user-added custom milestones.

---

## Local Setup

### Prerequisites
- Node.js 20+ (tested on Node v24.17.0)
- npm 10+

### Commands

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Type-check and build for production
npm run build

# Run linter
npm run lint
```

> **Windows PowerShell note:** If script execution policy blocks `npm.ps1`, run `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run build`, and `npm.cmd run lint`.

---

## Demo Persona Instructions

CareerOS ships with a clearly labelled demo profile for **Arjun Sharma**:
- **Academics:** B.Tech CSE, Second year, CGPA `7.4`
- **Skills:** `C` (58%), `Python` basics (38%), `HTML` (65%), `CSS` (48%)
- **Interests:** Backend Development, AI
- **Projects:** 2 beginner projects (*Hostel Expense CLI Tracker*, *Semester CSE Notes Static Portal*)
- **Goal:** Secure a backend development internship (`2 hours/day` study budget)

**Ways to explore:**
- On the **Landing Page**, click **Explore Demo Persona (Arjun Sharma)** to jump straight into the populated Overview Dashboard.
- Inside the app sidebar (or **Career Profile**), click **Reset to Demo (Arjun)** / **Reset Demo** at any time to restore Arjun's baseline state.
- Click **Get Started — Build Career DNA** (or **Re-run Onboarding** in the sidebar) to create a custom student profile, with an optional **Prefill Demo (Arjun)** shortcut.

---

## Current Phase 1 Limitations

- **Client-side local persistence only:** Data is stored in browser `localStorage` without user authentication, cloud sync, or a database.
- **Simulated AI Career Agent:** No live LLM or Gemini API is connected in Phase 1; responses are deterministically generated locally from `CareerDNA`.
- **Illustrative Demo Opportunities:** Opportunity listings are clearly marked demo samples and do not contain live deadlines, external application URLs, or real-time hiring data.
- **Static study module catalog:** Learning modules represent structured Phase 1 topic guides rather than live course feeds.

---

## Future Gemini Integration Plan (Phase 2)

1. **Prompt Design in Google AI Studio:** Design and evaluate structured prompts grounded in serialized `CareerDNA` context for career audits, personalized study plans, and project architecture reviews.
2. **Backend Proxy for Cloud Run:** Deploy a lightweight backend service (e.g., Node/TypeScript or Python FastAPI on Google Cloud Run) holding the Gemini API key securely on the server — never exposing credentials in frontend code.
3. **Swap `aiAgentService.ts`:** Replace `generateSimulatedAgentReply` inside `src/services/aiAgentService.ts` with authenticated requests to the Cloud Run endpoint while keeping UI components unchanged.
4. **Dynamic Track & Milestone Generation:** Use structured JSON Gemini responses to generate semester-by-semester milestones and project briefs tailored to each student's college schedule and target roles.
