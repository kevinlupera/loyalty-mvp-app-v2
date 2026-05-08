# Design System — Loyalty MVP App

## Style Reference
Swiss Pulse variant — loyalty edition. Clinical precision meets warm reward energy.

## Style Prompt
Dark, grid-locked compositions with one amber-gold accent. Numbers dominate at large scale.
Fast, precise entrances (expo.out, power4.out). Nothing decorative — every element earns its place.
Blur crossfade transitions. Professional SaaS feel with warmth from the gold accent.

## Colors

| Role       | Hex       | Use                                    |
|------------|-----------|----------------------------------------|
| Background | `#0C0C12` | All scenes. Slightly cool near-black.  |
| Foreground | `#F2EDE6` | Headlines, primary text. Warm off-white. |
| Muted      | `rgba(242,237,230,0.55)` | Subtitles, secondary text |
| Subtle     | `rgba(242,237,230,0.28)` | Labels, tertiary text |
| Accent     | `#F5A623` | Gold/amber — rewards, CTAs, rules, badges |
| Surface    | `rgba(255,255,255,0.03)` | Cards, stat boxes |
| Border     | `rgba(255,255,255,0.07)` | Dividers, card outlines |

## Typography

- **Inter** — headlines (800–900 weight), labels (700), body (300–400)
- Headlines: 72–200px, letter-spacing -0.04em to -0.05em
- Labels: 11–14px, letter-spacing 0.15–0.22em, UPPERCASE, weight 700
- Numbers: `font-variant-numeric: tabular-nums`, weight 200–300

## Motion Rules

- Entrances: `expo.out`, `power4.out`, `power3.out` — fast snap to position
- Secondary: `back.out(1.5)` for reward cards, `power2.out` for decoratives
- Duration: 0.45–0.7s for content, 1.5–2.0s for glows/decoratives
- Stagger: 0.15–0.20s between staggered elements
- Transitions: blur crossfade (medium, 0.5s)

## What NOT to Do

1. No gradient text (background-clip: text) — use solid gold for accents
2. No blue/purple neon — the accent is amber only
3. No thin hairline fonts at small sizes — minimum weight 300
4. No animated counters using Date.now() or Math.random()
5. No exit animations except final scene fade-to-black
