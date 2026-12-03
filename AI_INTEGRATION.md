# CareerOS AI provider integration

CareerOS calls its five validated JSON engines through `server/index.mjs`. The browser never receives the provider credential. CareerDNA contact fields remain stripped before requests, every completion is semantically validated in the client, invalid completions receive one repair attempt, and the deterministic local fallback remains available whenever provider calls fail.

## Default provider and model

The proxy uses the OpenAI Chat Completions-compatible API. By default, it targets `https://api.openai.com/v1` and selects `gpt-6-luna`, an efficient option for repeated, focused engine tasks. You can select a different API-compatible provider, model, endpoint, and reasoning effort using server environment variables; all five engine schemas and client-side validators remain unchanged.

GPT-5 nano is no longer a good default because OpenAI's [current model documentation](https://developers.openai.com/api/docs/models/gpt-5-nano) marks it deprecated and points new cost-sensitive workloads to [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna). GPT-6 Luna's published rate is $0.10 per million input tokens and $0.50 per million output tokens before any applicable credits, taxes, or provider changes.

For scale only, if an action averaged 2,500 input tokens and 1,000 output tokens, the listed rates imply roughly **$0.075 for 100 actions** and **$0.75 for 1,000 actions**. Those are illustrative token assumptions, not a quote; actual CareerOS requests vary, and a rare invalid-output repair can trigger a second call. Confirm live pricing in your account before use.

## Configure locally

1. Copy `.env.example` to `.env` and add your API key to `OPENAI_API_KEY`.
2. Keep `.env` private. Never use a `VITE_` prefix, paste the key into browser code, or commit a populated `.env`.
3. Run `npm run server` and `npm run dev` in separate terminals. Vite forwards `/api/careeros/*` to the backend at `127.0.0.1:8787`.
4. Check `http://127.0.0.1:8787/health`. It reports whether a provider is configured, the provider category, selected model, and supported engine IDs without exposing the key.
5. If no provider credential is present, CareerOS AI modules continue to work with deterministic fallbacks.

Example server configuration:

```dotenv
OPENAI_API_KEY=your_server_side_key
OPENAI_MODEL=gpt-6-luna
OPENAI_BASE_URL=https://api.openai.com/v1
AI_REASONING_EFFORT=low
PORT=8787
```

The server also accepts the generic aliases `AI_API_KEY`, `AI_MODEL`, and `AI_BASE_URL`. To use an OpenAI-compatible provider, set its HTTPS base URL and provider-supported model ID. Compatibility is not guaranteed for providers that do not support Chat Completions `response_format: json_schema`, `max_completion_tokens`, or `reasoning_effort`; use `AI_REASONING_EFFORT=none` if the selected model does not accept the effort parameter.

## Keep usage bounded

The proxy limits each client to 30 requests per minute and assigns an engine-specific maximum completion-token budget. The client makes provider calls only when a student explicitly runs an AI action or submits a Career Agent message; normal screen navigation and local calculations do not call the provider. For production, also set a monthly project spend cap and monitor usage in your provider account. Rate limits are not a substitute for spending limits.

OpenAI API billing is separate from most ChatGPT subscriptions. OpenAI's [current documentation](https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions) describes API-credit benefits for some eligible ChatGPT Pro and Business plans, but a user must claim/activate the benefit for the linked API organization; Plus does not qualify under that offer. Check the billing page for your account before relying on credits, and review credit expiry and usage limits. See the official [rate-limit guide](https://developers.openai.com/api/docs/guides/rate-limits) for account and model quotas.

## Verification and deployment

`npm test` includes mock-provider tests for request construction, strict JSON Schema mode, output parsing, rate-limit handling, malformed responses, and unconfigured fallbacks. These tests do not spend API credits and do not verify an actual live account key. To verify a real model call, configure your own server-side key and run one explicit engine action; confirm the model label and usage in the provider dashboard.

`npm run build` produces the frontend bundle, while `npm start` serves `dist/` and the proxy on `PORT` (default 8787). The repository's Dockerfile can be deployed to Cloud Run with the credential configured as a server-side secret. Before public production use, add authentication, durable rate limiting, monitoring, abuse controls, and privacy review appropriate for the deployment.
