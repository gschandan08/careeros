# CareerOS AI intelligence layer

This integration keeps the existing React Career DNA context and `careeros_career_dna_v1` localStorage boundary as the source of truth. AI engines receive a normalized `careerdna.v1` snapshot; their results are displayed only after client-side schema and semantic validation. A malformed result gets one repair attempt, then the app shows a deterministic local fallback.

The implemented MVP engines are Career Discovery, Skill Gap Analysis, and Adaptive Roadmap. Opportunity matching is unchanged and no live opportunities are generated. The Career Agent has not been reworked in this pass. Existing track IDs and screen layouts remain; each new control is opt-in and additive.

## Run locally

1. Use Node.js 22 or newer and install dependencies with `npm ci`.
2. Copy `.env.example` to `.env` and set both `GEMINI_API_KEY` and `GEMINI_MODEL` on the server machine only. Select a model enabled for the Interactions API in your Google AI Studio project. Do not prefix server secrets with `VITE_`, commit `.env`, or place the key in browser code.
3. In one terminal, run `npm run server`. In another, run `npm run dev`. Vite forwards `/api/careeros/*` to the loopback Node proxy on port 8787.
4. `GET http://127.0.0.1:8787/health` reports whether a server key is configured. When no key is configured, AI actions return validated deterministic fallbacks.

The included proxy has an in-memory per-IP request limit, same-origin development defaults, request-size bounds, and `store: false` on model interactions. It is intentionally a small local-development proxy, not a production-ready public service: before deployment, add platform-appropriate authentication, durable rate limiting, monitoring, secret management, privacy review, and abuse controls. Nothing in this project has been deployed.

## Verification

- `npm test` runs the AI adapter, semantic validator, and fallback tests.
- `npm run build` runs TypeScript checks and produces the Vite production bundle.
- `npm run lint` runs Oxlint.

A passing local fallback test or an unconfigured proxy health check does not verify a live Gemini call. A real Gemini request remains unverified until a valid server-side key and supported model are configured and a request succeeds in the user's environment.
