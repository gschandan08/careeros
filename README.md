# CareerOS

**Not sure which way to go next? Explore career options that fit your interests, compare real education routes in India, and turn a choice into practical next steps.**

[Open CareerOS](https://careeros-us.onrender.com/) · [Start the 5-minute Career Finder](https://careeros-us.onrender.com/#discover) · [View the repository](https://github.com/gschandan08/careeros)

CareerOS is a local-first career guidance workspace for students in India. You can start after Class 10, while studying, during vocational training, or after graduation. You do not need to have chosen a stream or a career first.

[MIT License](LICENSE) · [Security policy](SECURITY.md) · [GitHub Security tab](https://github.com/gschandan08/careeros/security)

## What you can do

### Find paths to explore in about five minutes

In **Discover**, choose your current stage and stream, rate eight everyday activities, and optionally add subjects and study preferences. CareerOS gives you three starting matches, explains why they appeared, and shows a main education route, duration, and relevant entrance exams. The finder is a quick first step—not a test you have to pass.

### Compare careers and study routes

Browse **29 career options across 18 domains**, including technology, healthcare, science, finance, law, design, education, public service, agriculture, hospitality, aviation, and skilled trades. Compare routes and their subject requirements, exams, qualifications, and official reference links. If you are deciding what to study after Class 10, use **What if I choose a different stream?** to compare subject combinations without changing your saved profile.

### Make a plan that follows your direction

Choose a goal to get a connected roadmap, learning suggestions, and a small role-related project to try. Education routes can include multiple stages—such as school, a degree or trade qualification, further study, and possible work exits—without assuming that every student follows the same path. Changing a goal preserves completed progress where possible.

### Keep your work and next steps together

Use **Learn & Skills** to record study progress; **Projects & Proof** to collect portfolio evidence; **Opportunities** to track listings you find; and **Career Profile** to prepare a résumé and practise interview answers. Opportunity tracking does not invent openings or submit applications for you.

### Ask for optional AI help

The AI Career Agent and other AI explanations are optional. Core discovery, route checks, and planning still work without an AI provider. When AI is configured and you choose to use it, the app sends the limited context needed for that action to the server-side provider. If AI is unavailable, CareerOS labels its local fallback. AI does not decide admission or professional eligibility.

## Built for different Indian starting points

CareerOS supports eight education stages—from completed Class 10 through Intermediate, diploma, ITI/vocational training, undergraduate and postgraduate study, research, and working professionals—and eleven stream choices, including **Undecided** and **Another combination**. A stream label does not prove which subjects you studied: enter your actual subjects so route checks can be more useful.

Recommendations are **exploration ordering**, based on information you provide. They are not an aptitude test, admission decision, promise of a job, or professional registration assessment. Eligibility and selection requirements vary by institution and year; check the linked official source before making a decision. Read the [education source policy](docs/SOURCE_POLICY.md) for how routes and sources are represented.

## Your information and privacy

Your Career DNA and progress are saved in browser storage on your device; you do not need to create an account. Use the app's backup/export option before clearing browser data or moving to a different browser or device. Local browser storage is not an encrypted vault.

AI features only run when you explicitly request them. A minimized, action-specific profile snapshot and relevant text may then be sent to the configured provider; do not include passwords, API keys, or confidential personal information. See [AI configuration and privacy](AI_INTEGRATION.md) for details.

## Technology stack

| Area | Technologies |
| --- | --- |
| User interface | React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide React |
| Career guidance | Deterministic TypeScript catalogue, ranking, route evaluation, and progress planning |
| Server and optional AI | Node.js 22 HTTP server, same-origin AI proxy, schema-validated AI engines with local fallbacks |
| Automated tests | Vitest, Playwright, and axe-core accessibility checks |
| Code quality and delivery | Oxlint, TypeScript build checks, npm audit, GitHub Actions, Docker, and Render |

## How the project addresses evaluation criteria

### Evaluation snapshot

The AI Evaluation screenshot shared by the project owner on **4 December 2026** reports **95.78/100** overall:

| Evaluation category | Reported score |
| --- | ---: |
| Code Quality | 86/100 |
| Security | 98/100 |
| Efficiency | 100/100 |
| Testing | 96/100 |
| Accessibility | 99/100 |
| Problem Statement Alignment | 99/100 |

Code Quality is the largest numerical improvement area in this snapshot. The score alone does not explain why points were deducted, so use the evaluator's detailed feedback before choosing further changes. These are results from one reported evaluation—not a promise of a repeat score or a guaranteed 100%.

### What we implemented for the criteria

The table below documents the concrete work behind the six categories; it complements, but does not replace, evaluator-specific feedback.

| Criterion | What we implemented |
| --- | --- |
| **Code quality** | Kept career ranking and route evaluation in deterministic, typed TypeScript modules, separate from React screens and the Node.js AI proxy. AI input/output contracts are bounded and validated. Oxlint is run with `--deny-warnings`; TypeScript build checks and tests run in CI. |
| **Security** | AI keys stay server-side; requests use per-engine input allowlists, bounded JSON inputs, origin/content-type checks, a 128 KiB request-body limit, timeouts, and in-memory per-client/global rate limits. Production responses include CSP and other security headers. GitHub secret scanning and push protection are enabled, and the latest `npm audit --audit-level=high` found no vulnerabilities. Browser storage is local but **not encrypted**; the GitHub private vulnerability-reporting setting is not enabled yet (see [SECURITY.md](SECURITY.md)). |
| **Efficiency** | The Discover flow targets a roughly five-minute first pass: eight quick activity ratings lead straight to three matches. Ranking and route checks run locally without AI calls; AI is optional and only runs when the student asks. Career progress is stored in the browser rather than requiring an account or database. No performance benchmark is claimed. |
| **Testing** | Vitest covers catalogue, ranking, progress, AI validation, server input handling, and HTTP behavior. Playwright exercises end-to-end journeys and axe accessibility checks. GitHub Actions runs dependency audit, lint, tests, build, and browser checks on pushes to `main` and pull requests. Current suite: 246 unit/integration tests and 18 browser tests. |
| **Accessibility** | The browser suite runs axe checks with WCAG 2.0, 2.1, and 2.2 A/AA tags. The interface includes a skip link, labelled controls, visible keyboard focus, keyboard-aware mobile navigation, responsive layouts, and light/dark themes. Automated checks are a baseline, not a substitute for assistive-technology testing. |
| **Problem-statement alignment** | CareerOS supports eight education stages and eleven stream choices, including Undecided; its catalogue spans 29 careers and 18 domains. It connects discovery to routes, exams, multi-stage roadmaps, learning, projects, opportunity tracking, career profile, and an optional AI agent through shared Career DNA. Students can explore across streams without being forced into an engineering or medicine goal. |

## Tests and quality checks

The project includes **246 unit and integration tests** and **18 browser journeys**. The Playwright suite checks real app flows on mobile and desktop and runs axe checks tagged for WCAG 2.0, 2.1, and 2.2 A/AA. These automated checks are useful safeguards, but do not replace testing with assistive technologies and people who use them.

Run the same checks locally:

```sh
npm ci
npm run lint -- --deny-warnings
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit --audit-level=high
```

GitHub Actions runs dependency audit, lint, unit/integration tests, production build, and Chromium browser/accessibility tests for pushes to `main` and pull requests targeting `main`.

## Run CareerOS locally

Use Node.js 22.12+ and npm. No API key is needed for the deterministic guidance features or tests.

```sh
npm ci
```

For the full development app, run the server and Vite in separate terminals:

```sh
# Terminal 1: app server and optional AI proxy (default port 8787)
npm run server

# Terminal 2: Vite development site (default port 5173)
npm run dev
```

Open the local Vite URL shown in the terminal. Optional AI credentials belong only in a private server-side `.env` file or the host's environment settings; never use a `VITE_` prefix for secrets and never commit populated credentials. See `.env.example` and [AI integration setup](AI_INTEGRATION.md).

To build and run the production server locally:

```sh
npm run build
PORT=8080 npm start
```

Then open `http://localhost:8080/`.

## Deployment

The live app is hosted on Render: [careeros-us.onrender.com](https://careeros-us.onrender.com/). The server honours Render's `PORT`; the repository supports native Node builds and its existing Dockerfile. A deployment does not require a new database or AI key for the core guidance features. Optional AI requires a compatible provider configuration. The `/health` endpoint reports configuration only—it does not prove the provider has available quota or that inference will succeed.

## Contributing and security

Please open an issue or pull request for bugs, usability improvements, accessibility findings, or new route sources. Keep sourced education information clearly attributed and do not present route examples as universal admission rules. See the [security policy](SECURITY.md) before reporting a vulnerability.
