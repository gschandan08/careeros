# CareerOS

[Open CareerOS on Render](https://careeros-us.onrender.com/) · [Try career discovery](https://careeros-us.onrender.com/#discover)

**Local-first career guidance for Indian students:** discover cross-stream paths, check education routes, and turn a direction into a practical roadmap.

[MIT License](LICENSE) · [Security policy](.github/SECURITY.md) · [Report a vulnerability privately](https://github.com/gschandan08/careeros/security/advisories/new)

CareerOS helps Indian students decide what to study after Class 10 and what to do next as their goals change. A student can compare a trade with a degree, a medical route with a related health profession, or a career outside their current stream. An undecided student does not need to pick an engineering track to use the workspace.

## Try one student journey

1. Choose **Build Your Personal Career DNA** on the landing page. Start at Class 10 with no stream decided, or choose your current stage and the subjects you actually studied. The app does not infer subject completion from PCM, BiPC, MEC, CEC, HEC or another stream label.
2. In **Discover**, enter interests and strengths, search for a career, and compare its qualifications and selection rules with another. The **What if I choose a different stream?** tool compares two editable subject combinations against the same route without altering your saved record. The ordering points have explanations; they are not aptitude scores. You can select any career regardless of its rank.
3. Try **Physician / Medical Doctor**. The **Roadmap** distinguishes the MBBS, entrance, supervised training and registration path from a related associate occupation that does **not** qualify someone to practise as a physician. Select an alternative and reload: the route persists. Compare this with the ITI electrician route, accounting or law; the qualification, exam checkpoints and starter project change.
4. Open **Learn & Skills** for a role-specific resource and assignment. Log study progress. In **Projects & Proof**, record your own evidence and export a development plan. In **Profile**, draft a CV, practise answering a role-specific interview question and review your portfolio.
5. In **Opportunities**, follow an official discovery portal or add a posting yourself. Track a deadline, requirements, preparation notes and application stage. The app does not invent vacancies or submit applications. Ask the **AI Career Agent** for next steps; it labels a local fallback when no usable provider is available.

The named Arjun engineering demo and the detailed technology education explorer remain available. A demo is not a requirement for using the app. Light/dark theme, keyboard navigation and local JSON backup/restore are retained.

## How recommendations and progress work

- `src/guidance/catalog-*.ts` contains 29 careers across 18 domains and 64 route choices, including qualifications, alternative routes, official links, practice resources and projects. `catalog.ts` indexes stable IDs. An example programme is not a universal admissions rule. See the [education source policy](docs/SOURCE_POLICY.md).
- `engine.ts` ranks exploration choices by declared interests, strengths, subjects, route evidence and study horizon. Costs are not inferred from a student's budget. The separate route evaluator reports missing information, prior education, direction changes and selection checks. It cannot certify admission or licensure.
- `plans.ts`, `materials.ts`, `practice.ts` and `progress.ts` turn a goal into sequenced learning and portfolio work. A change of goal or route preserves custom milestones and archives started work under stable IDs so it can be restored. Preparation hours are not the time it takes to earn a degree.
- `CareerDNAContext.tsx`, `utils/careerDnaTransitions.ts` and `utils/storage.ts` share the profile across the eight blocks. The original `careeros_career_dna_v1` storage key and four engineering goal IDs are retained. No account or database migration is required. Clearing site data or changing browser/origin can lose access: export a backup first.
- `src/services/ai/` implements the five versioned engines for discovery, roadmaps, skills, opportunity matching and chat. `server/` serves the built app and a bounded, same-origin AI proxy. Admission decisions and application submissions are not delegated to a model. See [AI configuration and privacy](AI_INTEGRATION.md) and the [three-repository benchmark](docs/BENCHMARK.md).

## Run locally

Use Node 22.12+ (CI uses Node 22) or Node 24 and the checked-in npm lockfile. No API key is needed for guidance, tracking, or the test suite.

```sh
npm ci
npm test
npm run lint
npm run build
npx playwright install chromium  # on minimal Linux: install --with-deps chromium
npm run test:e2e
PORT=8080 npm start
```

Open `http://localhost:8080/`. For development, run `npm run dev` and `npm run server` in separate terminals; Vite proxies API requests to port 8787. The production Node process serves `dist/`, `/health` and `/api/careeros/engine` on one origin. Chromium tests run against the production build with provider keys disabled. CI also runs `npm audit --audit-level=high`.

## Deploy and interpret results

Keep the existing Render service on `main`. In native Node mode use `npm ci && npm run build` and `npm start`; the existing multi-stage Dockerfile is also supported. The server honours Render's `PORT`. Hashed assets are immutable; HTML and the theme bootstrap revalidate. A push may trigger a rebuild if auto-deploy is enabled. No new provider secret or database is required. A `/health` response reports configuration, **not** provider quota or successful inference.

Profile records and backups are local, not encrypted vaults. Voluntary AI actions transmit a minimized snapshot and action-specific text; do not enter confidential details in free text. Opportunities are directories, user-entered records or clearly labelled samples. Reminders appear in the workspace, not by email or push. Fit/readiness signals and interview structure feedback are coaching tools, not validated psychometrics or employer assessments. WCAG-tagged automated checks do not replace testing with assistive technology.
