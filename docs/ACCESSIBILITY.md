# Accessibility

> Target: **WCAG 2.2 Level AA**, verified by inspection, keyboard testing, and CI.

Accessibility is treated as a release criterion, not a nice-to-have. The page
must be fully usable with a keyboard, understandable with a screen reader, and
readable with motion disabled.

## Conformance summary

| WCAG principle | Status | Notes |
|----------------|--------|-------|
| 1. Perceivable | Pass | Contrast, text alternatives, no information conveyed by colour alone |
| 2. Operable | Pass | Keyboard reachable, no traps, skip link, 44 px targets |
| 3. Understandable | Pass | Consistent navigation, labelled controls, explicit errors |
| 4. Robust | Pass | Valid HTML, native elements, ARIA used only where needed |

No known Level A or AA failures. Items marked *manual* below should be re-run
against any significant design change.

## Perceivable

### Colour contrast

| Pair | Ratio | Requirement | Result |
|------|-------|-------------|--------|
| `#24271f` on `#f7f5ec` | ≈ 13.4:1 | 4.5:1 | Pass AAA |
| `#6b6f63` on `#f7f5ec` | ≈ 4.8:1 | 4.5:1 | Pass AA |
| `#24271f` on `#ddeb79` | ≈ 11.9:1 | 4.5:1 | Pass AAA |
| `#f7f5ec` on `#24271f` | ≈ 13.4:1 | 4.5:1 | Pass AAA |

Lime (`--lime`) is decorative only — never used for text or as the sole
indicator of state. Focus rings use `#76559e`, which clears 3:1 against both
cream and ink surfaces.

### Text alternatives

- Decorative SVGs use `aria-hidden="true"` and are ignored by assistive tech.
- The hero product illustration is a labelled `role="img"` region.
- Star ratings are `role="img"` with `aria-label="Rated 4.9 out of 5"` or
  `"Five stars"` — the five glyphs are not announced individually.
- Review avatars are initials in a styled element, not images, so no alt text
  is required.

### Structure

- One `<h1>`; sections use `<h2>` and `<h3>` in order.
- Landmarks: `header`, `nav`, `main`, `section`, `footer`.
- Every `<section>` is named via `aria-labelledby` or `aria-label`.
- Language is declared: `<html lang="en">`.

## Operable

### Keyboard

| Flow | Keys | Verified |
|------|------|----------|
| Skip to content | `Tab` once → `Enter` | ✅ |
| Primary nav | `Tab`, `Enter` | ✅ |
| Mobile menu | `Enter` to toggle, `Esc` to close | ✅ |
| Shop filters | `Tab`, `Enter`/`Space` | ✅ |
| Product quick-view | `Enter` to open, `Esc` to close, `Tab` cycles inside | ✅ |
| Cart | `Tab` through quantity buttons, `Esc` to close | ✅ |
| Quiz | `Tab` to options, `Enter` to select, back/restart reachable | ✅ |
| Reviews carousel | `Tab` to prev/next/pause, `Enter` to activate | ✅ |
| FAQ | Native `<summary>` — `Enter`/`Space` toggles | ✅ |
| Checkout | Full form traversal, inline errors announced | ✅ |
| Toast | Close button reachable; auto-dismiss does not steal focus | ✅ |

### Focus

- `:focus-visible` draws a 3 px `#76559e` ring with 5 px offset on every
  interactive element.
- Dialogs save the triggering element and restore focus on close.
- No `outline: none` without a replacement.
- The skip link becomes visible on first `Tab`.

### Target size

Buttons, icon controls, filter chips, quantity steppers, and nav links all meet
or exceed **44 × 44 CSS px** on touch viewports (WCAG 2.2 — 2.5.8).

### Motion

`@media (prefers-reduced-motion: reduce)`:

- collapses transition/animation durations to `0.01ms`
- disables the marquee, parallax, cursor follower, and reveal transforms
- leaves all content in its final, visible state

The internal motion dock (hidden unless `?motion=1`) can also reduce motion
intensity manually for demos.

## Understandable

- Navigation order matches visual order at every breakpoint.
- Buttons describe their action ("Add Peanut Butter Crunch to bag"), not just
  "Add".
- Form fields have persistent `<label>`s — placeholders are never the only label.
- The newsletter status and checkout errors are announced through `role="status"`
  or `aria-describedby`, and errors explain how to fix the input.
- Demo limitations ("this storefront does not fulfil real orders") are stated in
  visible copy, not hidden in a tooltip.

## Robust

- Markup passes `html-validate` with the recommended ruleset.
- Native `<dialog>`, `<details>`, `<button>`, `<a>`, `<input>` are used instead of
  reconstructed ARIA widgets.
- `aria-pressed` is kept in sync with the active shop filter.
- `aria-expanded` is kept in sync on the mobile menu and motion dock.
- No positive `tabindex` values.

## Testing

### Automated

```bash
npx --yes html-validate@9 index.html 404.html
npx lighthouse http://127.0.0.1:4173 --only-categories=accessibility --view
```

CI asserts an accessibility score of **1.0** (warning threshold) on every push.

### Manual checklist

Run before any release that changes layout or interaction:

- [ ] Keyboard-only pass through every flow in the table above.
- [ ] VoiceOver (Safari/macOS) and NVDA (Firefox/Windows) announce section
      headings, product names, prices, and cart updates.
- [ ] Zoom to 200% at 1280 px — no horizontal scrolling, no clipped text.
- [ ] Windows High Contrast / forced-colors mode — borders and focus remain visible.
- [ ] `prefers-reduced-motion: reduce` — no movement, all content present.
- [ ] JavaScript disabled — catalogue, FAQ, and all copy readable.

## Known limitations

- The reviews carousel auto-advances; it pauses on hover/focus and can be paused
  permanently, but there is no persisted "always paused" preference.
- Product art is illustrative SVG, not photography, so alt text describes the
  concept rather than a specific product shot.
- The demo checkout validates format only; it does not perform address lookup or
  real payment validation.

## Reporting an issue

Accessibility bugs are treated as **P1**. Open an issue using the bug template
and include the assistive technology, browser, and steps to reproduce — or email
**fredwalcott18@gmail.com** if you prefer not to file publicly.
