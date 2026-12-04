# CareerOS AI provider integration

CareerOS routes its five validated JSON engines through the server-only provider adapter. The browser never receives a provider key. Profile contact identifiers are removed from the normalized Career DNA snapshot, while selected academic/profile fields and action-specific prompt context may be sent to the provider. The UI discloses this before AI actions; provider data-retention rules still apply. Every result is semantically validated in the client, invalid results receive one repair attempt, and deterministic fallbacks keep the product usable when a provider is unavailable.

## Providers

The adapter supports OpenAI-compatible Chat Completions endpoints using strict JSON Schema output. OpenAI is the default (`https://api.openai.com/v1`, model `gpt-6-luna`). OpenAI's current [GPT-6 Luna model page](https://developers.openai.com/api/docs/models/gpt-6-luna) lists support for Chat Completions, structured outputs, and low reasoning effort. This verifies documented capability, not that a particular key has model access, quota, or a successful live request. Check model access in the provider account before deployment; see also the [Chat Completions API](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create/).

Groq is also supported with `openai/gpt-oss-20b`. Groq documents that this model supports strict JSON Schema output, `reasoning_effort: low`, and `max_completion_tokens`. Groq's strict mode supports a JSON Schema subset, so the adapter omits `maxItems` annotations from Groq request schemas; CareerOS still enforces array-size limits in its application-level semantic validation. Groq does not support the Chat Completions `store` parameter, so the provider adapter omits it when the endpoint host is `api.groq.com`. See [GPT-OSS 20B](https://console.groq.com/docs/model/openai/gpt-oss-20b), [structured outputs](https://console.groq.com/docs/structured-outputs), and the [Chat Completions API reference](https://console.groq.com/docs/api-reference).

Groq's published free-plan table for GPT-OSS 20B lists 30 requests/minute, 1,000 requests/day, 8,000 tokens/minute, and 200,000 tokens/day. These are provider-side caps, not a guarantee of continuous availability; check the current limits on your own account. A rate-limit response and exhausted quota are distinct: CareerOS now reports a safe quota-specific message when the provider identifies `insufficient_quota` or a recognized billing/quota code. See [Groq rate limits](https://console.groq.com/docs/rate-limits).

## Configure locally or on Render

For OpenAI, use:

```dotenv
OPENAI_API_KEY=your_server_side_key
OPENAI_MODEL=gpt-6-luna
OPENAI_BASE_URL=https://api.openai.com/v1
AI_REASONING_EFFORT=low
```

For Groq, use the generic aliases:

```dotenv
AI_API_KEY=your_groq_key
AI_MODEL=openai/gpt-oss-20b
AI_BASE_URL=https://api.groq.com/openai/v1
AI_REASONING_EFFORT=low
```

Set credentials only in a private local `.env` or the Render service's Environment settings. Never add a `VITE_` prefix, commit the populated file, or paste keys into chat. On Render, the local `.env` file does not transfer; enter the variables on the service and redeploy. Render provides `PORT` automatically.

For local development, copy `.env.example` to `.env`, set the chosen server-side key, then run `npm run server` and `npm run dev` in separate terminals. The backend health endpoint reports configuration status, provider name, model, and engine IDs without returning the key. Health `configured: true` only means non-empty configuration is present; it does not validate the key, account balance, model permission, or live request path.

## Usage controls and failure handling

The proxy limits each client to 30 requests/minute in process memory and applies engine-specific maximum completion-token budgets. A user-triggered action or chat message is what makes a provider call; screen navigation and local calculations do not. For public deployment, configure provider spend/quota controls and plan for shared rate limiting, authentication, monitoring, and abuse protection. A per-process rate limiter is not a production-wide quota control for multiple server instances.

Provider errors are mapped to safe messages; raw provider response bodies are not returned to the browser. The Career Agent displays whether its answer came from the provider or the local fallback, including actionable configuration, quota, or rate-limit details where available. Do not treat fallback output as evidence that a live API call succeeded.

## Verification

`npm test` runs deterministic engine/validator tests, provider request/error tests, and HTTP integration tests against a local mock OpenAI-compatible server. These tests make no external API calls and consume no provider credits. `npm run build` verifies the production bundle. `npm run test:e2e` runs the production app in Chromium, checks the demo-to-agent journey and offline fallback, and runs axe-core WCAG A/AA checks on representative screens. GitHub Actions runs audit, lint, unit/integration tests, build, and browser/accessibility tests on pushes and pull requests to `main`.

These checks prove the tested local behaviors and provider request compatibility, not that an account key has quota or that an external provider is currently available. To validate a real integration, configure your own active key and explicitly run one AI action. Confirm the result is marked `AI Verified` and check that provider's usage dashboard. No live provider request is part of CI.
