# Security review of a change or a sprint (for the tech lead and QA)
applies_to: reviewing code before acceptance; any stack
verified: imported 2026-12-09
sources: trailofbits/skills differential-review, insecure-defaults, supply-chain-risk-auditor, static-analysis (CC-BY-SA-4.0, facts restated); addyosmani/agent-skills security-and-hardening (MIT)

## Steps
1. Risk first: classify each changed file. HIGH = auth/sessions, permissions, payments and money, crypto/secrets, file uploads, webhooks, outgoing requests, SQL/shell, deploy configs. MEDIUM = input handling, templates. LOW = styles, copy, docs. Read HIGH fully, skim MEDIUM, skip LOW.
2. For each HIGH file: what input crosses the boundary here, who may call it, what it changes. Removed checks are the most dangerous diff: look at deleted validation/permission lines (`git diff`, `git log -p -- <file>`).
3. Blast radius: who calls the changed function (`grep`/IDE references); a weakened check in a shared helper affects every caller.
4. Insecure defaults to look for: debug on, default/admin passwords, `CORS *`, disabled CSRF, `verify=False` / `rejectUnauthorized: false`, permissive file permissions (777), secrets in code or committed `.env`, public S3/buckets, wildcard admin routes, sample/test users left enabled.
5. Static checks when available (fast, cheap): `npx eslint` with security plugins, `semgrep --config auto` (or `p/owasp-top-ten`), `bandit -r .` (Python), `gitleaks detect` / `trufflehog` for secrets in history, `npm audit` / `pip-audit` / `composer audit`.
6. Each finding is concrete: file and line, the attack in one or two sentences (who, what input, what they get), severity, the fix. No generic "consider validating input".
7. Say what was not covered and how confident the review is.

## Severity
- Critical: remote code execution, auth bypass, payment/amount tampering, secret exposed publicly, other users' data readable.
- High: stored XSS, IDOR on non-public data, SQL injection behind login, SSRF to internal network.
- Medium: reflected XSS, missing rate limit on login/OTP, missing security headers on an app with sessions.
- Low: information leaks (versions, stack traces), weak defaults with low impact.

## Verify
- Every Critical/High has a reproduction (request, input) and is retested after the fix.
- `gitleaks detect` clean on the whole history before the repo is shared or deployed.

## Pitfalls
- "No findings from the scanner" means nothing about logic bugs (IDOR, business rules); the manual pass on HIGH files is the review.
- A secret once committed is compromised even after deletion: rotate it (the owner does), then clean history.
- Dependency audits only know published advisories; new or typosquatted packages need a human look at name, maintainer and install scripts.
