# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] — 2026-12-02

First public release of the goodbar. storefront.

### Added

- Single-document storefront (`index.html`) with inline CSS, JavaScript, and SVG — no build step.
- Hero section with oversized condensed display type, animated stats, ingredient chips, and parallax product art.
- Benefits marquee with pause-on-hover behaviour and a reduced-motion fallback.
- Shop grid with three products, single/variety filters, and a quick-view dialog.
- Persistent cart backed by `localStorage` (`goodbar-cart`), with quantity controls, shipping threshold, and subtotal calculation.
- Two-step flavor quiz that recommends a product and can be restarted.
- Demo checkout dialog with form validation and an explicit "no orders fulfilled" notice.
- Reviews carousel with auto-advance, keyboard controls, and a visible pause control.
- FAQ built on native `<details>` so it works without JavaScript.
- Newsletter capture with inline validation and a success state.
- Branded `404.html` with on-theme recovery links.
- SEO layer: canonical URL, Open Graph, Twitter card, `robots.txt`, `sitemap.xml`, and JSON-LD `@graph` (Organization, WebSite, ItemList of three Products).
- Install metadata: `site.webmanifest`, SVG favicon, 32 px PNG favicon, 180 px Apple touch icon, and 192/512 px PWA icons.
- Responsive layouts verified from 360 px to 1920 px, including a fluid hero headline that never clips.
- WCAG 2.2 AA pass: skip link, landmarks, visible focus, `aria-pressed` filters, `role="img"` ratings, `aria-live` cart/toast regions, 44 px touch targets, and dialog focus management.
- `prefers-reduced-motion: reduce` support across marquee, parallax, cursor, and reveal animations.
- `<noscript>` product fallback so the shop remains readable without JavaScript.
- GitHub Actions CI: HTML validation, internal link/anchor integrity, required-asset checks, and a Lighthouse CI budget.
- GitHub Actions deploy workflow that publishes to GitHub Pages from `main`.
- Zero-dependency developer scripts: static server, link checker, and CDP-driven screenshot regeneration.
- Documentation set: architecture, design system, accessibility conformance, performance notes, and deployment runbook.
- Community files: MIT license, contributing guide, Contributor Covenant code of conduct, security policy, issue forms, and a pull request template.

### Security

- Removed all third-party JavaScript: GSAP and ScrollTrigger are replaced by
  `IntersectionObserver`, CSS transitions, and the Web Animations API.
- Removed inline event handlers in favour of one delegated click listener.
- Verified that no user input is interpolated into generated HTML.
- Documented recommended security headers for deployment.

### Accessibility

- Added `role="img"` to decorative rating clusters so labels are announced.
- Replaced inline rotation styles with utility classes to keep markup valid and CSP-friendly.
- Gave the information dialog a non-empty default heading.
- Converted the filter group to `role="group"` with an accessible name.

[1.0.0]: https://github.com/walcott25/goodbar/releases/tag/v1.0.0
