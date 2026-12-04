# CareerOS AI integration

The app runs without an AI provider. Admission and qualification checks, ranked exploration, education routes, learning progress, opportunity tracking and the local agent plan use application data and rules. When a student explicitly runs an AI action, the client sends that engine's bounded input to `POST /api/careeros/engine`. Loading an ordinary screen does not consume model tokens.

## What the five engines can do

`career_discovery.v1` explains a bounded shortlist from the catalogue. Students can browse and choose outside it. `roadmap_architect.v1` proposes preparation steps within a study budget; it cannot award a degree or erase completed work. `skill_gap.v1` distinguishes self-reported skills from missing evidence. `opportunity_matcher.v1` works on supplied listing IDs, not on an invented vacancy feed. `career_agent.v1` relates next actions to the student's profile, progress and goals. Actions navigate within CareerOS; they do not apply for jobs or make commitments for the student.

The server applies engine-specific input allowlists and sends untrusted input as data to an OpenAI-compatible Chat Completions endpoint with a strict JSON output schema. The browser validates the structured response and application-level constraints before display. A nonconforming response can receive one bounded repair attempt. Missing credentials, rejected inputs, timeouts, quota errors and persistent invalid output lead to a labelled local fallback. See `src/services/ai/`, `server/inputSanitizer.mjs`, `server/enginePrompts.mjs` and `server/provider.mjs`.

## Server configuration

Set `AI_API_KEY`, `AI_MODEL` and `AI_BASE_URL` in Render's **Environment** settings or in a private local `.env`. Existing services using `OPENAI_API_KEY`, `OPENAI_MODEL` and `OPENAI_BASE_URL` retain those aliases. Set `AI_REASONING_EFFORT` only to a supported value (the application defaults to `low`). Use a model in your account that accepts the adapter's structured-output request; do not assume the default model is available or the key has credit. The OpenAI endpoint is `https://api.openai.com/v1`. The adapter also includes Groq-specific request handling for `https://api.groq.com/openai/v1` (omits `store` and `maxItems` in the provider-side schema). Check actual model access, quotas and pricing with your provider. Do not use `VITE_` for credentials. Never paste keys into chat or add them to Git; rotate any key already shared.

`/health` reports the provider configuration and supported engine IDs without making a model request. It does **not** validate credentials, quota or model access. To verify live inference after deployment, intentionally run one AI action and distinguish a provider result from its fallback. The CI mock provider does not make billable calls.

## Privacy and abuse limits

The full profile, portfolio and application tracker persist in the browser. The normalized snapshot excludes direct profile contact fields; selected academics, work, skills and free text used for the requested action can reach the configured provider. Scrubbing is not an anonymity guarantee. Do not enter secrets, patient data, student records belonging to others, or private employer material. Provider retention policies apply.

The proxy uses origin/media-type checks, bounded JSON request sizes, per-process client/global request caps, HTTPS for remote model endpoints, timeouts and generic error reporting. Only enable trusted proxy headers behind a trusted edge that overwrites them. The public endpoint is not authenticated; in-memory limits are not shared across replicas. Set provider spend caps and consider an authenticated gateway or shared limiter for larger deployments.
