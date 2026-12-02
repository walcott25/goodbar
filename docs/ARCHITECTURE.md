# Architecture

> How a single `index.html` is organised, and why.

## At a glance

```text
index.html
├── <head>            metadata, SEO, icons, font loading
├── <style>           the entire design system (~2,100 lines, sectioned)
├── <body>
│   ├── SVG symbol sprite   (#i-*, #bar-*) — all icons and product art
│   ├── skip link
│   ├── announcement bar
│   ├── header / nav / mobile menu
│   ├── <main>
│   │   ├── #hero          display headline + parallax art
│   │   ├── .benefits      marquee strip
│   │   ├── #shop          product grid (JS-rendered, noscript fallback)
│   │   ├── #ingredients   editorial ingredient story
│   │   ├── #reviews       carousel
│   │   ├── #faq           <details> accordions
│   │   └── .newsletter    email capture
│   ├── <footer>
│   ├── dialogs            product, cart, quiz, info, checkout
│   ├── toast + back-to-top
│   └── <script>           interaction layer (~1,100 lines)
└── inline scripts         interaction layer + embedded runtimes (no external JS)
```

## The three layers

The file is not "one big blob"; it is three layers with a clear contract.

### 1. Presentation — semantic markup

Every region is a landmark or a labelled section. Product cards and review
cards are *containers* that JavaScript fills; the surrounding structure,
headings, and copy are static so the page remains meaningful without JS.

The shop section ships a `<noscript>` block containing a plain list of the
three products. This is the graceful-degradation floor: if scripts fail,
the catalogue still exists in the document.

### 2. System — CSS custom properties

All colour, type, spacing, easing, and motion intensity values live in
`:root`. Components consume tokens rather than literals, so a rebrand is a
~20-line diff. Utility classes (`.icon-flip-x`, `.icon-rotate-90`) exist to
keep inline styles out of the markup, which keeps the document valid and
CSP-friendly.

Layout uses:

- `min(100% - 52px, 1240px)` for the shell (fluid gutters, capped measure)
- CSS grid for the hero, shop, ingredients, FAQ, and footer
- `clamp()` for display type so headlines scale without media-query cliffs

Breakpoints are grouped at the end of the stylesheet (1100 / 900 / 650 / 520 px)
so override order is predictable.

### 3. Behaviour — one delegated controller

A single IIFE owns all state and behaviour:

```js
const products = [/* fixed data set */];
let cart = [];           // persisted to localStorage["goodbar-cart"]
let activeProduct = null;
let productQuantity = 1;
let quizStep = 0;
let quizAnswers = [];
```

Rendering is pure-ish: `renderProducts()`, `renderCart()`, `renderReviews()`,
`renderQuiz()` each rebuild their container from state. There is no virtual
DOM and no two-way binding — just `innerHTML` from trusted, in-repo data.

Event handling is **one** `click` listener on `document`, dispatching on
`data-*` attributes:

| Attribute | Action |
|-----------|--------|
| `data-add` | add product to cart |
| `data-open-cart` | open cart dialog |
| `data-open-product` | open product quick-view |
| `data-open-quiz` | start flavor quiz |
| `data-close` | close nearest dialog |
| `data-filter` | filter shop grid |
| `data-cart-change` | increment/decrement line item |
| `data-product-qty` | change quantity in quick-view |
| `data-quiz-back` / `data-quiz-restart` | quiz navigation |

This avoids per-render listener attachment and keeps generated markup free of
inline handlers.

## State and persistence

```text
user action
   ↓
mutate state (immutably: cart = cart.map(...))
   ↓
render*()      → DOM
saveCart()     → localStorage
```

`localStorage` access is wrapped in `try/catch` because private modes and
storage quotas can throw. A corrupt or missing value falls back to an empty
cart. The checkout form is intentionally **not** persisted and never sent
anywhere.

## Dialog strategy

All five overlays use native `<dialog>`:

- `showModal()` provides the top layer, backdrop, and inert background for free.
- Escape and backdrop clicks are handled once, centrally.
- Opening stores the triggering element; closing restores focus to it.
- `body.dialog-open` locks background scroll without layout shift.

This is materially less code — and more correct — than a hand-rolled modal.

## Motion architecture

Two layers, neither requiring a third-party library:

1. **CSS + `IntersectionObserver`** — reveal-on-scroll, stat counters, and the
   marquee. The observer only toggles classes; the animation itself is CSS.
2. **Web Animations API** — short, interaction-triggered effects (add-to-bag
   pulse, intro replay). These are created on demand and never run on page load.

Every entry point checks `prefers-reduced-motion` before animating, and all
animations are limited to `transform` and `opacity`.

The rule: **motion may only enhance; it may never be required for content or
navigation.**

## Progressive enhancement contract

| Capability | Without JS | Reduced motion |
|------------|-----------|----------------|
| Read all content | ✅ | ✅ |
| Navigate sections | ✅ | ✅ |
| FAQ accordions | ✅ | ✅ |
| Product catalogue | ✅ (`<noscript>`) | ✅ |
| Cart / quiz / checkout | ❌ | ✅ |
| Reveal + parallax | static | static |

## Performance decisions

- **No images in the critical path.** Hero art is `<svg>` symbols.
- **No web-font blocking.** `display=swap` plus `preconnect`.
- **No third-party JavaScript.** Zero external scripts to download, parse, or trust.
- **No scroll listeners for layout.** `IntersectionObserver` handles reveals and
  counters; there is no layout read on scroll.
- **Interaction-triggered animation only.** Nothing heavy runs during load.

## Known trade-offs

| Decision | Cost | Benefit |
|----------|------|---------|
| One large HTML file | Harder to diff; editor minimaps suffer | Zero requests beyond fonts; trivially portable |
| Inline CSS/JS | No long-term caching of assets | No build step; one artifact to deploy |
| `innerHTML` rendering | Requires discipline about interpolation | Tiny code, instant renders |
| Demo checkout | No real revenue path | No PCI scope, no backend, safe to publish |

## Where to change what

| Task | File / location |
|------|-----------------|
| Brand colours, type, spacing | `:root` in `<style>` |
| Copy or section order | `<main>` markup |
| Products, prices, copy | `const products` in `<script>` |
| Reviews | `const reviews` |
| Quiz questions | `const quizQuestions` |
| FAQ | `<details>` blocks in `#faq` |
| SEO / social metadata | `<head>` + `sitemap.xml` + `robots.txt` |
| Headers / caching | `docs/DEPLOYMENT.md` |
