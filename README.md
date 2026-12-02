<div align="center">

# goodbar.

**Good fuel. Great feel.**

A single-file, dependency-free storefront for a plant-protein snack brand — 20g of protein, three flavors, zero build step.

[![CI](https://github.com/walcott25/goodbar/actions/workflows/ci.yml/badge.svg)](https://github.com/walcott25/goodbar/actions/workflows/ci.yml)
[![Deploy](https://github.com/walcott25/goodbar/actions/workflows/deploy.yml/badge.svg)](https://github.com/walcott25/goodbar/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-24271f.svg)](LICENSE)
[![HTML5](https://img.shields.io/badge/HTML-single%20file-ddeb79.svg)](index.html)
[![Dependencies](https://img.shields.io/badge/runtime%20dependencies-0-24271f.svg)](package.json)
[![WCAG 2.2 AA](https://img.shields.io/badge/a11y-WCAG%202.2%20AA-4b6b2a.svg)](docs/ACCESSIBILITY.md)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ddeb79.svg)](CONTRIBUTING.md)

[**Live demo**](https://goodbar.codedematrixtech.com) · [Design system](docs/DESIGN-SYSTEM.md) · [Architecture](docs/ARCHITECTURE.md) · [Deployment](docs/DEPLOYMENT.md)

<img src="assets/preview-desktop.png" alt="goodbar. storefront homepage — cream background, oversized condensed headline reading GOOD FUEL. GREAT FEEL., three protein bar packs, and a lime accent" width="100%">

</div>

---

## Table of contents

- [Why this exists](#why-this-exists)
- [What's inside](#whats-inside)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Design system](#design-system)
- [Accessibility](#accessibility)
- [Performance](#performance)
- [Deployment](#deployment)
- [Scripts](#scripts)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)
- [Credits](#credits)

---

## Why this exists

Most "landing page" repos are a screenshot and a `npm install`. This one is the opposite: a **production-shaped storefront in one HTML file** that loads fast, works without JavaScript for its core content, and still feels like a real brand.

It is a deliberate exercise in constraint-driven front-end craft:

- **No framework, no bundler, no node_modules.** One `index.html` ships the markup, design system, interaction layer, and state.
- **Real commerce UI, not a hero only.** Product grid with filters, product quick-view, persistent cart, flavor quiz, demo checkout, reviews carousel, FAQ, and newsletter capture.
- **Motion with an exit.** Reveals use `IntersectionObserver` and interaction effects use the Web Animations API — no third-party motion library, and every animation respects `prefers-reduced-motion`.
- **Accessibility is a feature, not a checklist.** Semantic landmarks, a skip link, dialog focus management, `aria-live` regions, visible focus rings, and 44px touch targets.
- **Publishable, not precious.** CI validates markup and links, Lighthouse enforces budgets, and the deploy workflow publishes to GitHub Pages on every push to `main`.

---

## What's inside

| Area | Details |
|------|---------|
| **Hero** | Display typography, parallax product art, animated stats, floating ingredient chips |
| **Benefits ticker** | Infinite marquee with pause-on-hover and reduced-motion fallback |
| **Shop** | 3 products, filter by single/variety, quick-view dialog, quantity picker, add-to-cart |
| **Cart** | Slide-over dialog, quantity controls, subtotal + shipping logic, `localStorage` persistence |
| **Flavor quiz** | Two-question recommendation flow with progress state and restart |
| **Checkout** | Explicitly labelled demo checkout with form validation — never transmits data |
| **Ingredients** | Editorial ingredient story with numbered value props |
| **Reviews** | Auto-advancing carousel with keyboard controls and a pause affordance |
| **FAQ** | Native `<details>` accordions — works with zero JS |
| **Newsletter** | Inline validation, success state, ethical double-opt-in copy |
| **404** | Branded, on-theme, with recovery links |
| **Install metadata** | Web manifest, SVG + PNG favicons, Apple touch icon, theme color |
| **SEO** | Canonical URL, Open Graph, Twitter card, JSON-LD `@graph` with products, sitemap, robots |

### Product catalogue

| Flavor | Price | Category | Protein |
|--------|-------|----------|---------|
| Peanut Butter Crunch | $32 | Single | 20g plant protein |
| Chocolate Brownie | $32 | Single | 20g plant protein |
| The Feel-Good Mix (12 bars) | $34 | Variety | 20g plant protein |

> Prices, reviews, and checkout are fictional demo data. No orders are fulfilled and no payment data is collected.

---

## Screenshots

<table>
  <tr>
    <td width="72%" valign="top">
      <img src="assets/preview-desktop.png" alt="Desktop view at 1440×900" width="100%">
      <p align="center"><sub><strong>Desktop</strong> — 1440 × 900</sub></p>
    </td>
    <td width="28%" valign="top">
      <img src="assets/preview-mobile.png" alt="Mobile view at 390×844" width="100%">
      <p align="center"><sub><strong>Mobile</strong> — 390 × 844</sub></p>
    </td>
  </tr>
</table>

Social card: [`assets/og-image.png`](assets/og-image.png) — 1200 × 630, used for Open Graph and Twitter previews.

Regenerate both screenshots at any time:

```bash
npm run shots
```

---

## Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Markup | Semantic HTML5 | No hydration cost, works before JS |
| Styling | Modern CSS (custom properties, `clamp()`, grid, container-aware layout) | One source of truth for tokens, no preprocessor |
| Behaviour | Vanilla ES2020+ | ~1k lines of focused, dependency-free JS |
| Motion | CSS + `IntersectionObserver` + Web Animations API | No third-party JS; reduced-motion aware |
| State | `localStorage` | Cart persists across reloads without a backend |
| Type | Barlow Condensed · DM Sans · Caveat | Google Fonts, `display=swap`, preconnected |
| Imagery | Inline SVG + Unsplash | Zero image build step; SVG stays crisp at any DPR |
| CI | GitHub Actions | Markup validation, link integrity, Lighthouse budget |
| Hosting | GitHub Pages | Free, global CDN, custom domain ready |

---

## Getting started

**Requirements:** Node.js 20+ (only for the local server and maintenance scripts) and a modern browser.

```bash
# 1. Clone
git clone https://github.com/walcott25/goodbar.git
cd goodbar

# 2. Serve locally — no install step
npm run dev
# → http://127.0.0.1:4173
```

That's it. There is nothing to build. Edit `index.html`, refresh, ship.

Prefer no Node at all? Open `index.html` directly in a browser — everything except the dev server works from `file://`.

### Preview the motion lab

The internal motion-tuning dock is hidden for every visitor. Opt in explicitly:

```
http://127.0.0.1:4173/?motion=1
```

Or append `?motion=1` to the deployed URL. Without that parameter the dock is
`display: none` and absent from the accessibility tree.

---

## Project structure

```text
goodbar/
├── index.html                  # The entire storefront: markup, CSS, JS, SVG
├── 404.html                    # Branded not-found page
├── robots.txt                  # Crawler rules + sitemap pointer
├── sitemap.xml                 # Single-URL sitemap
├── assets/
│   ├── favicon.svg             # Scalable brand mark
│   ├── favicon-32.png          # Legacy favicon
│   ├── apple-touch-icon.png    # 180 × 180 iOS icon
│   ├── icon-192.png            # Android/PWA icon
│   ├── icon-512.png            # Android/PWA icon (large)
│   ├── og-image.png            # 1200 × 630 social card
│   ├── preview-desktop.png     # README screenshot
│   ├── preview-mobile.png      # README screenshot
│   └── site.webmanifest        # PWA manifest
├── docs/
│   ├── ARCHITECTURE.md         # How the single file is organised
│   ├── DESIGN-SYSTEM.md        # Tokens, type scale, components, motion
│   ├── ACCESSIBILITY.md        # WCAG 2.2 AA conformance notes
│   ├── PERFORMANCE.md          # Budgets, loading strategy, measurement
│   └── DEPLOYMENT.md           # GitHub Pages, custom domain, headers
├── scripts/
│   ├── dev.mjs                 # Zero-dependency static server
│   ├── check-links.mjs         # Anchor + local file integrity check
│   └── screenshot.mjs          # CDP-driven screenshot regeneration
├── .github/
│   ├── workflows/ci.yml        # Validate markup, links, Lighthouse
│   ├── workflows/deploy.yml    # Publish to GitHub Pages
│   ├── ISSUE_TEMPLATE/         # Bug + feature forms
│   └── PULL_REQUEST_TEMPLATE.md
├── lighthouserc.json           # Lighthouse CI assertions
├── .htmlvalidate.json          # HTML validation rules
└── package.json                # Scripts only — no dependencies
```

---

## Design system

A short version of [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md):

```css
:root {
  --cream:  #f7f5ec;   /* page */
  --paper:  #fffdf7;   /* cards */
  --ink:    #24271f;   /* text */
  --muted:  #6b6f63;   /* secondary text */
  --lime:   #ddeb79;   /* primary accent */
  --sage:   #e3e8d6;   /* product tint */
  --lavender: #e9e1f0; /* product tint */
  --peach:  #f0d7c7;   /* product tint */
  --font:    "DM Sans", sans-serif;
  --display: "Barlow Condensed", Impact, sans-serif;
  --ease:    cubic-bezier(.22, 1, .36, 1);
}
```

- **Type pairing:** 900-weight condensed display against a geometric sans body, with a handwritten accent used sparingly for asides.
- **Layout:** `min(100% - 52px, 1240px)` shell, 12-column-feeling editorial grids, generous vertical rhythm.
- **Motion:** 0.6–0.9s reveals on `--ease`, staggered by list index; parallax and cursor effects are pointer-fine only.
- **Texture:** a fixed fractal-noise overlay at 3.5% opacity keeps the cream from feeling flat.

---

## Accessibility

Target: **WCAG 2.2 Level AA**. See [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md) for the full matrix.

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`) and one `<h1>`.
- Skip link to `#main`, visible `:focus-visible` rings at 3px with offset.
- Dialogs use native `<dialog>` with focus trapping, Escape-to-close, and focus restoration.
- Cart and toast updates announce through `aria-live="polite"`.
- Filter buttons expose `aria-pressed`; star ratings use `role="img"` with labels.
- Every interactive target meets the 44 × 44 px minimum on touch.
- `prefers-reduced-motion: reduce` disables marquee, parallax, cursor, and reveal transforms.
- Content is readable with JavaScript disabled via a `<noscript>` product fallback.

---

## Performance

The page is designed to stay fast on a mid-range phone:

- **One document, zero third-party JavaScript.** No motion library, no analytics, nothing external to parse or trust.
- **No images above the fold.** Hero product art is inline SVG.
- **Fonts** are preconnected and use `display=swap`; only the weights actually used are requested.
- **Animations** are transform/opacity only, driven by `IntersectionObserver` rather than scroll handlers.
- **CI budget** (`lighthouserc.json`) warns on Performance < 90, Accessibility < 100, Best Practices < 90, SEO < 90.

Measure locally:

```bash
npm run dev
npx lighthouse http://127.0.0.1:4173 --view
```

Details and rationale: [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md).

---

## Deployment

### GitHub Pages (default)

1. Push to `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The `Deploy` workflow assembles `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll`, and `assets/` into `_site/` and publishes it.

### Custom domain

The production site is served at `https://goodbar.codedematrixtech.com`.

Add this record at your DNS provider (Cloudflare in this case):

| Type | Name | Target | Proxy |
|------|------|--------|-------|
| `CNAME` | `goodbar` | `walcott25.github.io` | DNS only (or proxied) |

Then set the custom domain in **Settings → Pages** and enable **Enforce HTTPS**. Full walkthrough, including headers and rollback: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

### Any static host

The repository root *is* the artifact. Upload `index.html`, `404.html`, `assets/`, `robots.txt`, `sitemap.xml`, and `.nojekyll` to Netlify, Cloudflare Pages, Vercel, S3, or nginx. No build command, no output directory configuration beyond the root.

---

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Serve the repo at `http://127.0.0.1:4173` with 404 fallback and no caching |
| `npm run dev -- --port 5000` | Same, on a custom port |
| `npm run shots` | Regenerate `assets/preview-desktop.png` and `assets/preview-mobile.png` via headless Edge/Chrome |
| `npm run check:links` | Fail on broken in-page anchors or missing local files |
| `npm run check` | Alias for the link check (used in CI) |

Markup validation (also run in CI):

```bash
npx --yes html-validate@9 index.html 404.html
```

---

## Roadmap

- [x] Single-file storefront with cart, quiz, and demo checkout
- [x] Responsive layouts from 360 px to 1920 px
- [x] WCAG 2.2 AA pass, reduced-motion support, no-JS fallback
- [x] SEO: canonical, Open Graph, Twitter card, JSON-LD, sitemap
- [x] CI: markup validation, link integrity, Lighthouse budget
- [x] GitHub Pages deployment workflow
- [ ] Real commerce backend (Shopify Storefront API or Stripe Checkout)
- [ ] Product photography to replace demo art
- [ ] Localisation scaffold (`en`, `fr`, `es`)
- [ ] Playwright smoke tests for cart, quiz, and checkout flows

Ideas and votes live in [Discussions](https://github.com/walcott25/goodbar/discussions).

---

## Contributing

Contributions are welcome — especially accessibility, performance, and documentation fixes.

```bash
git clone https://github.com/walcott25/goodbar.git
cd goodbar
npm run dev
```

Before opening a pull request, run:

```bash
npx --yes html-validate@9 index.html 404.html
node scripts/check-links.mjs
```

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for conventions, the review checklist, and commit style. Participation is governed by [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

---

## Security

This is a static site: no backend, no database, no payment processing. Checkout is explicitly a demo.

- Report vulnerabilities privately per [`SECURITY.md`](SECURITY.md) — please do not open a public issue.
- Zero third-party JavaScript — nothing external to download, parse, or trust.
- No inline event handlers; all behaviour is delegated from a single listener.
- Dynamic markup is generated from a fixed in-repo data set — user input is never interpolated into HTML.

---

## License

[MIT](LICENSE) © 2026 Fred Walcott — [CodeDeMatrix Technologies](https://codedematrixtech.com)

The "goodbar." brand, product names, and copy are fictional and included for demonstration. Photography is served from Unsplash under the Unsplash License. Fonts are licensed under the SIL Open Font License.

---

## Credits

- Design and build: [Fred Walcott](https://codedematrixtech.com) / CodeDeMatrix Technologies
- Type: [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed), [DM Sans](https://fonts.google.com/specimen/DM+Sans), [Caveat](https://fonts.google.com/specimen/Caveat)
- Motion: CSS, `IntersectionObserver`, and the Web Animations API
- Photography: [Unsplash](https://unsplash.com/)

<div align="center">

**A little bar. A lot of good.**

<sub>Built as a single HTML file, on purpose.</sub>

</div>
