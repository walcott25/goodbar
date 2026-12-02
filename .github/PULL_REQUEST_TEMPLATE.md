## What changed

<!-- One or two sentences. Link the issue if there is one. -->

Closes #

## Type

- [ ] `feat` — new user-facing behaviour
- [ ] `fix` — bug fix
- [ ] `perf` — performance
- [ ] `a11y` — accessibility
- [ ] `docs` — documentation only
- [ ] `style` — formatting, no behaviour change
- [ ] `refactor` — internal restructuring
- [ ] `chore` — tooling, CI, dependencies

## How to verify

<!-- Exact steps a reviewer can follow. Include viewport widths if layout changed. -->

1.
2.
3.

## Screenshots

<!-- Before / after for visual changes. Drag images in. -->

| Before | After |
|--------|-------|
|  |  |

## Checklist

- [ ] `npx --yes html-validate@9 index.html 404.html` passes
- [ ] `node scripts/check-links.mjs` passes
- [ ] Keyboard-only pass through every flow I touched
- [ ] `prefers-reduced-motion: reduce` still shows all content
- [ ] No horizontal scroll at 360, 390, 768, 1024, 1440, 1920 px
- [ ] No new console errors or warnings
- [ ] No secrets, tokens, or personal data committed
- [ ] Documentation updated if behaviour or structure changed

## Notes for reviewers

<!-- Trade-offs, follow-ups, or anything you want a second opinion on. -->
