# Security Policy

## Supported versions

Security fixes are applied to the latest code on the `main` branch. No separately maintained release branches are currently supported.

## Reporting a vulnerability

Please do not publish exploit details, API keys, access tokens, or student data in a public issue or discussion. If GitHub's **Report a vulnerability** action is available on the [CareerOS Security tab](https://github.com/gschandan08/careeros/security), use it to submit a private report.

Private vulnerability reporting is not currently enabled for this repository. Until it is enabled, please contact the repository owner through [GitHub](https://github.com/gschandan08) to request a private reporting channel without posting technical details publicly.

When a private channel is available, include the affected component, potential impact, reproduction steps or a minimal proof of concept, and a suggested mitigation if known. Do not include real student data or secrets. The maintainers will investigate and coordinate any fix and disclosure; this is a volunteer project, so response times are not guaranteed.

## Scope notes

CareerOS stores student profiles in browser storage and may send a minimized profile snapshot to a configured AI provider when an optional AI action is explicitly used. See [AI configuration and privacy](AI_INTEGRATION.md).
