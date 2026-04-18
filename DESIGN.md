# Design Brief

## Direction

AttendSmart Dark — precision-focused attendance management with a command-center aesthetic.

## Tone

Dark editorial with blue-electric accent; evokes Linear + Vercel — authoritative and efficient, not decorative.

## Differentiation

Sidebar-first layout with role-aware navigation, monospaced stat counters, and status badges using semantic oklch success/warning/destructive tokens.

## Color Palette

| Token       | OKLCH          | Role                        |
| ----------- | -------------- | --------------------------- |
| background  | 0.12 0.018 250 | Deep navy-black canvas      |
| foreground  | 0.93 0.01 240  | Near-white primary text     |
| card        | 0.16 0.02 250  | Elevated surface            |
| primary     | 0.68 0.2 240   | Blue-electric action accent |
| success     | 0.65 0.2 155   | Present/approved status     |
| warning     | 0.74 0.2 65    | Late/pending status         |
| destructive | 0.58 0.22 25   | Absent/rejected status      |
| muted       | 0.20 0.022 250 | Suppressed backgrounds      |

## Typography

- Display: Bricolage Grotesque — headings, nav labels, stat numbers
- Body: General Sans — tables, forms, body copy
- Mono: JetBrains Mono — dates, IDs, percentage values
- Scale: hero text-3xl font-bold tracking-tight, h2 text-xl font-semibold, label text-xs uppercase tracking-widest, body text-sm

## Elevation & Depth

Three-surface hierarchy: background (0.12) → card (0.16) → popover (0.19); border-based separation with glow-primary on key CTAs.

## Structural Zones

| Zone    | Background    | Border  | Notes                       |
| ------- | ------------- | ------- | --------------------------- |
| Sidebar | bg-sidebar    | border-r | Fixed, role-aware nav links |
| Header  | bg-card       | border-b | Page title + user controls  |
| Content | bg-background | —       | Main data area              |
| Footer  | bg-muted/40   | border-t | Branding strip              |

## Spacing & Rhythm

Sidebar 240px fixed; main content p-6 md:p-8; card gap-4 grid; stat values use mono font with large type size.

## Component Patterns

- Buttons: rounded-md, primary variant uses glow-primary on hover, ghost for secondary actions
- Cards: bg-card border border-border rounded-lg shadow-subtle, no extra box-shadow
- Badges: rounded-full px-2 py-0.5 text-xs, status-specific bg-status-* utility

## Motion

- Entrance: fade + translate-y-2 → y-0, duration 300ms, stagger 80ms per card
- Hover: transition-smooth on all interactive surfaces; scale-[1.01] on stat cards
- Decorative: subtle pulse on live attendance indicator dot

## Constraints

- No decorative gradients — depth through surface layering only
- No raw color classes — only semantic design tokens
- All status colors via bg-status-* and text-success/warning/destructive utilities

## Signature Detail

Monospaced counters on stat cards with a faint left-border accent in primary color — gives a terminal/dashboard feel without being retro.
