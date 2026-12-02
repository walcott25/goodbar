# Contributing to goodbar.

Thanks for taking a look. This is a self-contained static storefront, so the
contribution loop is deliberately short: edit one HTML file, refresh, ship.

## Quick start

```bash
git clone https://github.com/walcott25/goodbar.git
cd goodbar
npm run dev          # http://127.0.0.1:4173
```

No dependencies to install. Node 20+ is only needed for the local server and
the maintenance scripts.

## Ways to contribute

- **Bugs** — open an issue with the browser, viewport width, and a screenshot.
- **Accessibility** — keyboard traps, focus order, contrast, screen-reader
  announcements. These are treated as P1.
- **Performance** — anything that pushes LCP/CLS/INP in the wrong direction.
- **Design polish** — spacing, typography rhythm, motion timing.
- **Documentation** — clearer setup, deployment notes, or design rationale.

## Branch and commit conventions

| Type | Use for |
|------|---------|
| `feat:` | new user-facing behaviour |
| `fix:` | bug fix |
| `perf:` | performance work |
| `a11y:` | accessibility fix |
| `docs:` | documentation only |
| `style:` | formatting, no behaviour change |
| `refactor:` | internal restructuring |
| `chore:` | tooling, CI, dependencies |

Example: `fix(cart): keep toast bag button in sync after quantity change`

Keep the subject under 72 characters, use the imperative mood, and explain the
*why* in the body when the change is not obvious.

## Before you open a pull request

Run the same checks CI runs:

```bash
npm run check:links
npx --yes html-validate@9 index.html 404.html
```

Then verify by hand:

- [ ] Keyboard only: skip link, nav, filters, product dialog, cart, quiz,
      checkout, newsletter, FAQ, footer.
- [ ] `prefers-reduced-motion: reduce` still leaves all content readable.
- [ ] 360 px, 768 px, 1024 px, 1440 px, and 1920 px widths have no horizontal
      scroll and no clipped headline.
- [ ] Lighthouse has no new accessibility regressions.
- [ ] No secrets, tokens, or personal data committed.

## Code conventions

- Keep the page a **single HTML file** — inline CSS and JS ship together on
  purpose. Splitting it would add network round trips to a one-page site.
- Immutable state updates only (`cart = cart.map(...)`, never in-place mutation).
- Behaviour is wired through `data-*` attributes and one delegated click
  handler. Do not add inline `onclick` handlers.
- Generated markup is built from the `products` array — never interpolate user
  input into HTML.
- Prefer progressive enhancement: if JS fails, content must remain readable
  (see the `<noscript>` block in the shop section).
- Test in Chromium, Firefox, and Safari before requesting review.

## Reporting security issues

Please follow [`SECURITY.md`](SECURITY.md) instead of opening a public issue.

## Code of conduct

Participation is governed by [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
