# Security Policy

## Supported versions

Security fixes are applied to the latest code on the `main` branch. No separately maintained release branches are currently supported.

## Report a vulnerability privately

Please use GitHub's **Report a vulnerability** feature on the [CareerOS Security tab](https://github.com/gschandan08/careeros/security/advisories/new) to send a private vulnerability report to the maintainers. Please do not create a public issue or discussion for an unpatched vulnerability.

Include, when possible:

- A clear description of the affected component and potential impact.
- Reproduction steps or a minimal proof of concept.
- Any suggested mitigation, without including real student data or secrets.

The maintainers will acknowledge the report, investigate it, and coordinate any fix and public disclosure with the reporter. Please allow reasonable time for remediation before public disclosure. This is a volunteer project, so response times are not guaranteed.

## Scope notes

Do not include API keys, access tokens, private student data, or other sensitive information in reports. CareerOS stores student profiles in browser storage and may send a minimized profile snapshot to a configured AI provider when an optional AI action is explicitly used; see [AI configuration and privacy](../AI_INTEGRATION.md).
