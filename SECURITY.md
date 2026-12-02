# Security Policy

## Supported versions

This repository ships a single static page. The `main` branch is the supported
version; there are no maintained release branches.

| Version | Supported |
|---------|-----------|
| `main`  | ✅        |
| Older commits | ❌ |

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

- Email: **fredwalcott18@gmail.com** with the subject `[goodbar security]`
- Or use GitHub's private reporting: **Security → Report a vulnerability**

Include the affected URL or file, reproduction steps, and impact. You can
expect an acknowledgement within 72 hours and a remediation plan within 7 days
for confirmed issues.

## Scope

This project is a static, client-side storefront. There is no backend, no
database, and no payment processing — checkout is an explicitly labelled demo
that never transmits data.

In scope:

- Cross-site scripting through injected markup in dynamically rendered UI
- Third-party script injection (not currently possible — zero external scripts)
- Broken access control on the hosting/deployment configuration
- Sensitive data leaking into the page, repository, or build artifacts

Out of scope:

- Missing security headers that can only be set by the hosting provider
  (documented in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md))
- Denial of service against the static host
- Findings that require a compromised local device or browser extension

## Hardening already in place

- No inline event handlers (`onclick=` etc.); all behaviour is delegated JS
- `rel="noopener"` on external links, `referrerpolicy="no-referrer"` on CDN scripts
- No third-party JavaScript; all behaviour is inline, first-party, and reviewable
- User-supplied newsletter/checkout input is stored only in `localStorage`,
  is length-capped, and is never sent over the network
- Dynamic product markup is generated from a fixed, in-repo data set — no
  user input is interpolated into HTML
- Content Security Policy guidance and recommended headers are documented
  for deployment
