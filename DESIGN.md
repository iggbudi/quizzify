# Quizify Design System — Study Desk Brutal

**Personality:** tajam · jujur · agak bandel · fokus · malam-UTS · human-made  
**Audience:** Gen Z mahasiswa Indonesia (mobile-first)  
**Date:** 2026-07-10

---

## Do

- Ink + warm paper surfaces (bukan gray SaaS dingin)
- Max **3 hue roles**: ink, paper, accent (lime)
- Hard offset shadows (`4px 4px 0 ink`), border 2–3px solid ink
- Radius kecil (0–6px), bukan soft blob cards
- Display font berkarakter (Syne) + body readable (IBM Plex Sans) + mono meta (IBM Plex Mono)
- Icon stroke konsisten (SVG), **bukan emoji** di primary/secondary buttons
- Chip toggles untuk jumlah/tingkat soal
- Primary CTA = accent fill + ink text + hard press
- Secondary = paper + ink border; WA = outline (bukan block hijau full)
- Dark desk mode tokens (`data-theme="desk-dark"` optional later; default light paper)

## Don't (anti–AI slop)

- No Inter / Geist / Poppins / Space Grotesk as brand face
- No purple–indigo gradient heroes / glow orbs
- No glassmorphism / soft multi-layer shadows
- No `rounded-2xl` everywhere / cardocalypse
- No “Build the future” generic AI landing skeleton
- No emoji on primary action buttons
- No full rainbow maximalism / sticker spam
- No low-contrast aesthetic mush

---

## Tokens

| Token | Light (default) | Role |
|-------|-----------------|------|
| `--ink` | `#0A0A0A` | Text, border, shadow |
| `--paper` | `#F4F0E6` | Page background |
| `--card` | `#FFFCF5` | Surfaces |
| `--muted` | `#5C574C` | Secondary text |
| `--line` | `#0A0A0A` | Borders |
| `--accent` | `#C8F542` | Primary CTA, highlights |
| `--accent-ink` | `#0A0A0A` | Text on accent |
| `--coral` | `#FF4D3D` | Danger / wrong |
| `--ok` | `#1F7A3F` | Correct (readable on paper) |
| `--warn` | `#B45309` | Review / warning |
| `--shadow` | `4px 4px 0 #0A0A0A` | Hard shadow |

## Components

- **btn-primary** — accent bg, ink border 2px, hard shadow, active: translate + shadow none
- **btn-secondary** — card bg, ink border 2px
- **btn-ghost** — text only / underline
- **chip** — border 2px; selected = accent fill
- **panel** — card bg, border 2px ink, hard shadow
- **field** — border 2px ink, focus ring accent
