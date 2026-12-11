# Asal Glow design system

Honey skincare. A short range: cleanse, treat, moisturize.

**Stack:** Next.js, shadcn radix-nova, Lucide, tokens in `app/globals.css`.

## Color

| Name | Hex | Role |
|------|-----|------|
| powder | `#ffefef` | Canvas |
| burgundy | `#430107` | Ink, primary (light) |
| amber | `#fecd00` | Honey accent |

Use semantic tokens in UI: `background`, `foreground`, `primary`, `muted-foreground`, `border`, `ring`, `destructive`. Do not put brand hex in component `className`.

## Typography

- Body: Inter (`font-sans`)
- Headings: Manrope (`font-heading`)
- Mono: Source Code Pro (order references)

| Use | Classes |
|-----|---------|
| Page title | `font-heading text-4xl text-foreground` |
| Lead | `text-lg text-muted-foreground max-w-xl leading-relaxed` |
| Price | `font-heading text-lg text-foreground` |

Sentence case. No single-word accent in headlines.

## Layout

- Shop: `max-w-5xl mx-auto px-6`
- Checkout/account: `max-w-3xl`
- Stacks: `flex flex-col gap-4` or `gap-8` (not `space-y-*`)

## Components

- Primary CTA: `Button` default
- Secondary: `Button` outline or ghost
- Product: full `Card` composition
- Step label: `Badge` secondary
- Empty cart/catalog: `Empty`
- Checkout errors: `Alert`
- Mobile nav: `Sheet` with `SheetTitle`

## Do not

- `bg-black` or raw hex on buttons
- `space-y-*` for vertical stacks
- Override shadcn colors in `className`