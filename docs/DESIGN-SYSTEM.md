# Design System

> A cream-and-lime editorial system for a snack brand that refuses to look like a supplement.

## Brand idea

**Good fuel. Great feel.** The product is small and everyday; the design is
confident but warm. Nothing shouts "gym". Nothing looks clinical. The visual
language borrows from independent food packaging: oversized condensed type,
paper tones, hand-written asides, and one loud accent.

Three adjectives drive every decision:

1. **Sunny** — cream paper, lime highlight, soft product tints.
2. **Editorial** — display type as image, generous whitespace, asymmetric grids.
3. **Tactile** — grain overlay, pill buttons, layered shadows, physical bar art.

## Tokens

All tokens are CSS custom properties on `:root` in `index.html`.

### Colour

| Token | Value | Role |
|-------|-------|------|
| `--cream` | `#f7f5ec` | Page background |
| `--paper` | `#fffdf7` | Cards, dialogs, elevated surfaces |
| `--ink` | `#24271f` | Primary text, borders, primary buttons |
| `--muted` | `#6b6f63` | Secondary text, captions |
| `--lime` | `#ddeb79` | Primary accent, seals, hover fills |
| `--lime-deep` | `#c4d75b` | Accent pressed/hover state |
| `--sage` | `#e3e8d6` | Peanut product tint, avatar background |
| `--lavender` | `#e9e1f0` | Chocolate product tint |
| `--peach` | `#f0d7c7` | Variety pack tint |
| `--line` | `rgba(36,39,31,.16)` | Hairline borders |
| `--shadow` | `0 24px 60px rgba(36,39,31,.12)` | Card and dialog elevation |

Background atmosphere is built from two large radial gradients (lime top-left,
lavender right) plus a fixed SVG turbulence overlay at `0.035` opacity. The
grain is what stops the cream from reading as flat white on OLED screens.

**Contrast:** `--ink` on `--cream` is ~13.4:1. `--muted` on `--cream` is ~4.8:1,
which passes AA for body text. Lime is never used for text — only fills,
underlines, and decorative shapes.

### Type

| Role | Family | Weight | Notes |
|------|--------|--------|-------|
| Display | Barlow Condensed | 800–900 | Uppercase, `letter-spacing: -.8px`, `line-height: .91` |
| Body | DM Sans | 400–700 | 13–16 px, `line-height: 1.7–1.85` |
| Accent | Caveat | 500–700 | Hand-written asides, sparingly |

Scale in practice:

```css
.hero h1      { font-size: clamp(84px, 8.4vw, 126px); }
.hero h1 @≤650{ font-size: clamp(52px, calc(19.5vw - 12px), 112px); }
.section h2   { font-size: clamp(44px, 5.4vw, 76px); }
.eyebrow      { font-size: 10px; letter-spacing: 1.8px; font-weight: 800; }
body copy     { font-size: 13–15px; line-height: 1.8; }
```

The `calc()` in the mobile hero is intentional: at 390 px a pure `19.5vw`
would push **GREAT FEEL.** past the viewport. Subtracting `12px` keeps the
line inside the gutter while preserving the fluid feel.

### Spacing and layout

- Shell: `width: min(100% - 52px, 1240px)` (40 px gutters below 650 px).
- Section rhythm: `padding-block: 100–140px` desktop, `64–90px` mobile.
- Grid gaps: `24 / 40 / 60 / 80 px` depending on density.
- Radii: `999px` pills, `18–28px` cards, `10px` inputs.
- Breakpoints: `1100`, `900`, `650`, `520` px.

### Motion

| Token / pattern | Value |
|-----------------|-------|
| `--ease` | `cubic-bezier(.22, 1, .36, 1)` |
| Reveal duration | `0.7–0.9s` |
| Stagger | `60–90ms` per item |
| Hover lift | `translateY(-2px)` to `-6px` |
| `--motion-intensity` | `1` by default; the motion dock can scale it |

Rules:

- Only `transform` and `opacity` are animated.
- Interaction-triggered effects use the Web Animations API and are created on
  demand; nothing animates on load beyond the hero float.
- Parallax and cursor effects require `(hover: hover) and (pointer: fine)`.
- `prefers-reduced-motion: reduce` collapses durations to `0.01ms` and removes
  transforms, marquee, and parallax.

## Components

### Buttons

| Variant | Shape | Use |
|---------|-------|-----|
| Primary | Ink fill, cream text, pill, `min-height: 54px` | Add to cart, checkout |
| Ghost | Transparent, 1px ink border, pill | Secondary actions |
| Icon | 44 × 44 px circular, hairline border | Carousel, close, back-to-top |
| Filter chip | Pill, `aria-pressed` styling | Shop filters |

All buttons use a shared arrow-swap micro-interaction: the label and a small
`↗` glyph shift on hover, and the glyph nudges diagonally.

### Product card

```text
┌──────────────────────────────┐
│  [tint background]           │
│      [SVG bar illustration]  │
│                    $32       │
├──────────────────────────────┤
│  THE CROWD FAVORITE          │
│  Peanut Butter Crunch        │
│  ★★★★★  842 reviews          │
│  [ Add to bag        ↗ ]     │
└──────────────────────────────┘
```

Each flavour owns a tint (`--sage`, `--lavender`, `--peach`) so the grid reads
as a family rather than three identical cards.

### Dialogs

Native `<dialog>` styled as a paper sheet: `--paper` background, `28px` radius,
`--shadow`, and a floating circular close button that overlaps the top-right
corner. On mobile they become bottom sheets with a drag-handle affordance.

### Marquee

A duplicated track translated with CSS keyframes. It pauses on hover and on
focus-within, and stops entirely under reduced motion.

### Toast

Bottom-right, ink background, lime action text. Announces through
`role="status" aria-live="polite"` and auto-dismisses after ~4s, with a manual
close button for keyboard users.

## Iconography

All icons are 24 × 24 stroke symbols in one inline `<symbol>` sprite:
`arrow`, `bag`, `close`, `plus`, `minus`, `star`, `leaf`, `spark`, `check`,
`chevron`, `play`, `pause`, `instagram`, `tiktok`.

Stroke width is `1.6`, caps are round, and colour is inherited via
`currentColor`. Product illustrations (`#bar-peanut`, `#bar-chocolate`,
`#bar-caramel`, `#bar-mix`) are separate, larger viewBox symbols so they can be
reused at any size without raster assets.

## Voice and copy

- Short sentences. Concrete nouns. No "revolutionary", "game-changing", or
  "unlock".
- Sentence case for body, uppercase for eyebrows and display.
- Numerals are specific: **20g**, **$32**, **3–5 business days**, **842 reviews**.
- The humour is dry and self-aware ("honestly? good choice landing here."),
  never cute at the user's expense.
- Legal/demo disclosures are plain and visible, not buried.

## Extending the system

1. Add a token to `:root` — never hard-code a hex in a component.
2. Reuse the `.display` / `.eyebrow` / `.button` primitives before inventing new ones.
3. New sections should follow the eyebrow → display heading → supporting copy →
   content pattern used by `#shop`, `#ingredients`, and `#reviews`.
4. Any new motion must have a reduced-motion branch and must not block reading.
5. Verify at 360, 390, 768, 1024, 1440, and 1920 px before merging.
