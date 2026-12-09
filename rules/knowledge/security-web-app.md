# Security baseline for a web app, API or site with forms
applies_to: any server code that takes input (forms, API, webhooks, uploads, payments, logins)
verified: imported 2026-12-09
sources: addyosmani/agent-skills security-and-hardening (MIT); Quegenx/agent-skills secure-coding (facts only); OWASP Top 10 2025, OWASP ASVS

## Always
- Validate every input at the boundary with a schema (zod / pydantic / Laravel / D7 validators): shape, lengths, enums, formats; reject with 4xx; use only the parsed value after.
- Parameterized queries / ORM only; never build SQL, shell commands or file paths from input strings.
- Output through the framework's escaping; raw HTML only after an allowlist sanitizer (DOMPurify / bleach). No `eval`, no `innerHTML` with user data.
- Authorization on every request for the specific object (the user owns or may access it) — IDOR is the #1 web bug; authentication alone is not enough.
- Passwords: argon2id / bcrypt (≥ 12) / scrypt. Sessions: cookies `HttpOnly; Secure; SameSite=Lax`, bounded lifetime, rotate on login; never tokens in localStorage.
- CSRF protection on state-changing forms (SameSite + token for classic forms).
- Headers: `Content-Security-Policy` (start `default-src 'self'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `frame-ancestors`/`X-Frame-Options`, `Referrer-Policy`.
- CORS: explicit origin list, never `*` with credentials.
- Errors: generic text to users, details only in server logs; no stack traces in production.
- Rate limit logins, password reset, contact forms, OTP and any paid API call; add a honeypot or captcha on public forms (Yandex SmartCaptcha / hCaptcha / Turnstile).
- Secrets only in environment / the hosting's secret store; `.env` in `.gitignore`; never in code, logs, commits or the frontend bundle.

## Uploads, webhooks, outgoing requests
- Uploads: allowlist types, cap size, check magic bytes, random file names, store outside the web root or serve with `Content-Disposition`; never execute uploaded files (no `.php` in upload dirs).
- Webhooks (payments, bots): verify the signature or the source as the provider documents, check the amount/status by calling the provider's API, make handlers idempotent.
- Server-side fetch of user-given URLs (SSRF): allowlist hosts, block private ranges (127.0.0.0/8, 10/8, 172.16/12, 192.168/16, 169.254/16, ::1).

## Dependencies
- Lockfile committed; `npm audit` / `pip-audit` / `composer audit` before release; fix critical/high that are reachable.
- New packages: check name (typosquats), popularity, maintainer, install scripts.

## Personal data (152-FZ in Russia, GDPR in the EU)
- Collect only what the feature needs; privacy policy page and consent checkbox on forms that collect personal data; retention and a way to delete.
- Data of Russian citizens: the owner's legal question — note it in the plan, don't decide it.

## Verify
- Try the abuse cases: another user's id in the URL, script in a form field, oversized/fake file, replayed webhook, 100 fast login attempts.
- Security headers: `curl -I https://<domain>`; scan with Mozilla Observatory.

## Pitfalls
- Client-side validation is UX, not security.
- Debug mode / directory listing / `.git` folder exposed on production (`https://<domain>/.git/` must 404).
