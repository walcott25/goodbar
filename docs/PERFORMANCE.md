# Performance

> One document, no build step, no render-blocking JavaScript. The goal is a
> sub-second first contentful paint on a mid-range phone and zero layout shift.

## Budgets

| Metric | Target | Enforced |
|--------|--------|----------|
| Lighthouse Performance | ≥ 90 | `lighthouserc.json` (warn) |
| Lighthouse Accessibility | 100 | `lighthouserc.json` (warn) |
| Lighthouse Best Practices | ≥ 90 | `lighthouserc.json` (warn) |
| Lighthouse SEO | ≥ 90 | `lighthouserc.json` (warn) |
| LCP | < 2.5 s | Manual |
| CLS | < 0.1 | Manual |
| INP | < 200 ms | Manual |
| Total transfer (first view, desktop) | < 350 KB | Manual |

CI runs Lighthouse against the locally served page on every push and pull
request. Because third-party fonts and images are network-dependent, scores are
reported as warnings rather than hard failures — a CDN hiccup should not block a
documentation fix.

## What ships

| Asset | Size | Notes |
|-------|------|-------|
| `index.html` | ~137 KB uncompressed | Markup + CSS + JS + SVG sprite |
| `index.html` (gzip/brotli) | ~28–32 KB | GitHub Pages serves compressed |
| `assets/favicon.svg` | < 1 KB | |
| `assets/og-image.png` | ~650 KB | Only fetched by social crawlers, never by the page |
| `assets/preview-*.png` | ~1.1–1.3 MB | Repository documentation only — not referenced by `index.html` |
| Google Fonts CSS | ~2–4 KB | Three families, `display=swap` |
| Font binaries | 4–6 files | Browser fetches only the weights used |

The page itself references **no raster images above the fold** and loads **no
third-party JavaScript**. The first meaningful paint is text and inline SVG.

## Loading strategy

```text
HTML parse
├── <head>
│   ├── preconnect → fonts.googleapis.com, fonts.gstatic.com, images.unsplash.com
│   ├── stylesheet → Google Fonts (display=swap)
│   └── inline <style> — the full design system, no extra round trip
├── <body>
│   ├── inline SVG sprite + static markup  ← paints immediately
│   ├── inline <script> — interaction layer (~1,100 lines)
│   └── images.unsplash.com  ← avatars (35 px) + one lazy brownie photo
```

### Key decisions

1. **CSS is inline.** One fewer request and no flash of unstyled content. The
   trade-off is that the document is not separately cacheable — acceptable for a
   one-page site.
2. **No third-party JavaScript.** GSAP and ScrollTrigger are not loaded. Reveals
   use `IntersectionObserver`; the two interaction effects use the Web
   Animations API. Nothing external can block, fail, or slow down the page.
3. **Fonts use `display=swap`.** Text is readable immediately in the fallback
   stack; `Barlow Condensed` swaps in without blocking.
4. **Images below the fold are lazy.** The ingredient photo uses
   `loading="lazy"` with explicit `width`/`height`.
5. **Animations are compositor-friendly.** Only `transform` and `opacity` are
   animated. Counters use `requestAnimationFrame` with a single observer.
6. **Observers replace scroll handlers.** `IntersectionObserver` drives reveals
   and stat counters, so there is no layout thrash on scroll.

## Known costs

| Cost | Impact | Mitigation |
|------|--------|------------|
| Inline 137 KB document | Cannot be partially cached | Compresses to ~30 KB; single page |
| Third-party fonts | 2 extra origins, ~4 files | `preconnect`, `display=swap`, limited weights |
| Unsplash avatars | 3 small images | 80 px source, explicit dimensions |
| Grain overlay | Full-viewport fixed SVG | Rendered once, 3.5% opacity, no animation |

## Reference measurement

A local desktop Lighthouse run (Chrome headless, gzip-enabled dev server, no CPU
throttling) on **2026-12-02** produced:

| Category | Score |
|----------|-------|
| Performance | **93** |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |

| Metric | Value |
|--------|-------|
| LCP | 1.3 s |
| CLS | 0.001 |
| TBT | 0 ms |
| Speed Index | 1.3 s |

The remaining Performance headroom is almost entirely the render-blocking Google
Fonts stylesheet. Scores vary with hardware, network, and extension state — treat
this as a reference point, not a guarantee.

## Measuring

### Local Lighthouse

```bash
npm run dev
npx lighthouse http://127.0.0.1:4173 \
  --preset=desktop \
  --only-categories=performance,accessibility,best-practices,seo \
  --view
```

For mobile, omit `--preset=desktop`. Use an incognito profile so extensions do
not skew results.

### Lighthouse CI (same as CI)

```bash
npm install --global @lhci/cli@0.14.x
npm run dev &
lhci autorun
```

### WebPageTest

Test the deployed URL from a throttled mobile profile (Moto G4 / Slow 4G) to see
real-world LCP. The page has no above-the-fold images, so LCP is normally the
hero headline — font loading dominates.

### What to watch after a change

- **CLS** — any new image without `width`/`height`, or a late-injected banner,
  will show up here first.
- **LCP** — adding a hero photograph would move LCP from text to image. If that
  happens, preload it and serve AVIF/WebP with `srcset`.
- **INP** — the delegated click handler is cheap, but heavy synchronous
  rendering in `renderProducts()`/`renderCart()` would surface here.
- **Transfer size** — every new dependency should justify its bytes against a
  ~30 KB baseline.

## If this had to scale

The single-file architecture is a deliberate demo constraint. For a real
storefront with CMS content, hundreds of SKUs, and analytics, the natural
evolution is:

1. Extract CSS and JS into hashed, long-cached assets.
2. Move product data to a build-time JSON import or a commerce API.
3. Add responsive image pipelines (`<picture>`, AVIF/WebP, `srcset`).
4. Introduce a tiny island runtime only for cart and checkout.
5. Keep the current page as the performance baseline and regression target.

The design system tokens and markup patterns port directly; nothing here is
throwaway.
