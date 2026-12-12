# DESIGN.md: Website Ulang Tahun (Ivory & Powder Blue)

## Design Read
Reading this as: Personal birthday greeting web experience (QR-first) for a close friend, in a warm tactile stationery visual language, dial ENERGY 2 / RHYTHM 2 / MOTION 3.

## Identity & Personality
- **Tone**: Intimate, warm, handcrafted paper stationery, calm luxury without corporate coldness.
- **Theme**: Ivory & Powder Blue, opening with a powder-blue CSS 3D gift box tied with a crimson ribbon.
- **Identity Motif**: Curved heart silhouette, repeated on the heart photo frames, the envelope seal, the pink heart-shaped love box, and the cake decorations.

## Color System (R-29: 3 Core + 1 Accent + Gift Pink)
- **Warm Ivory (`#FBF8F1`)**: Primary page canvas, chosen to evoke warm cotton paper rather than stark default white.
- **Soft Linen Ivory (`#F3EEE2`)**: Secondary paper surface for subtle layering. The letter itself sits on lined paper (`#FFFDF7`) with a red margin line.
- **Powder Blue (`#B9D3E8`)** & **Pale Powder Tint (`#E4EFF8`)**: Theme color requested by the owner, used for the gift box, the envelope, delicate surfaces, and secondary controls (paired with Deep Steel Blue `#4A6B8A` for high-contrast interactive states).
- **Stationery Crimson Red (`#B8293D` / `#8E1B2B`)**: Single deliberate accent requested by the owner for all heart elements (gift box ribbon, envelope seal, heart-photo borders, letter signature; 5.78:1 on `#FBF8F1`, 6.03:1 on `#FFFDF7`, 5.45:1 on `#FFEDF2`).
- **Deep Slate Navy (`#1F3247`)**: Primary text ink (12.33:1 on `#FBF8F1`, 8.44:1 on `#B9D3E8`, 13.08:1 on `#FFFFFF`).
- **Gift Pink (`#F2A3B6` / `#D9536F`, dialog `#FFF7F9`)**: Requested by the owner for the love box only (3D box on the table and the gift dialog), so the gift reads as a separate surprise from the blue theme.

## Typography (R-06)
- **Letter**: `Caveat`, a handwriting face used only inside the letter paper so it reads like a handwritten note.
- **Display / Headings**: `Cormorant Garamond`, Georgia, serif. Chosen for editorial stationery warmth appropriate for a birthday letter, never monospace or wide-tracked uppercase labels.
- **Body / Controls**: `Plus Jakarta Sans`, system-ui, sans-serif. Chosen for clean mobile readability on phone screens opened from a QR scan.
- **Scale**: Fluid `clamp()` sizing so text adapts smoothly from 360px phones to desktop and survives 200% zoom without clipping.

## Dials & Levers
- **ENERGY 2**: Warm and personal presence without loud gimmicks.
- **RHYTHM 2**: Centered gift box stage, then one 3D table that holds every item (cake, photos, envelope, love box), with the letter and gift opening as dialogs on top.
- **MOTION 3**: Gift box shake -> lid flies off with confetti -> greeting "Selamat Ulang Tahun, [name]" with the four gift items popping out of the box -> Lanjut -> 3D table. Letter: envelope flap opens, sheet rises, paper unfolds. Love box: 3D lid lifts, heart lid flies off the dialog, two choices appear. No infinite loops after each sequence; full `prefers-reduced-motion` support.

## Major Visual Decisions (R-31 One-Line Reasons)
- **Color**: Warm Ivory canvas keeps the powder-blue box and table calm, and the pink love box stands out as the one surprise, all text at WCAG AA contrast.
- **Layout**: Full-dvh gift box stage, then a single 3D table so photos, letter, and gift sit next to the cake instead of in separate page sections.
- **Typography**: Editorial serif headlines paired with crisp geometric sans body mimic a printed keepsake card that remains legible on small phone screens.
- **Spacing**: Items on the table are spaced so each one stays tappable on a 390px phone; the letter uses a 2rem ruled line height.
- **Shadow**: Soft elevation on the letter paper, gift dialog, and preview cards to show physical layers.
- **Radius**: Crisp 4px-6px corners on paper elements, rounder 16px-20px corners only on the pink gift dialog and its options.
