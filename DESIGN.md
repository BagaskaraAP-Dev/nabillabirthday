# DESIGN.md: Website Ulang Tahun (Ivory & Powder Blue)

## Design Read
Reading this as: Personal birthday greeting web experience (QR-first) for a close friend, in a warm tactile stationery visual language, dial ENERGY 2 / RHYTHM 2 / MOTION 3.

## Identity & Personality
- **Tone**: Intimate, warm, handcrafted paper stationery, calm luxury without corporate coldness.
- **Theme**: Ivory & Powder Blue, opening with a tactile Cotton White 3D envelope.
- **Identity Motif**: Curved heart silhouette and folded cotton paper edges, repeated deliberately on the 3D envelope flap, wax heart seal, heart-shaped photo frames, and subtle letter ornament.

## Color System (R-29: 3 Core + 1 Accent + Neutral White Envelope)
- **Warm Ivory (`#FBF8F1`)**: Primary page canvas, chosen to evoke warm cotton paper rather than stark default white.
- **Soft Linen Ivory (`#F3EEE2`)**: Secondary paper surface for subtle layering inside the letter section.
- **Powder Blue (`#B9D3E8`)** & **Pale Powder Tint (`#E4EFF8`)**: Theme color requested by the owner, used for envelope interior lining, delicate surfaces, and secondary controls (paired with Deep Steel Blue `#4A6B8A` for high-contrast interactive states).
- **Stationery Crimson Red (`#B8293D` / `#8E1B2B`)**: Single deliberate accent requested by the owner for all heart elements (3D red wax heart seal, heart-flap contour, floating mini hearts, heart-photo borders, and letter heart marks; 5.78:1 on `#FBF8F1`, 6.14:1 with `#FFFFFF`).
- **Deep Slate Navy (`#1F3247`)**: Primary text ink (12.33:1 on `#FBF8F1`, 8.44:1 on `#B9D3E8`, 13.08:1 on `#FFFFFF`).
- **Cotton White (`#FFFFFF`)**: Neutral reserved for the 3D white envelope body and flap so the white envelope stands out crisp and tactile against the Warm Ivory canvas.

## Typography (R-06)
- **Display / Headings**: `Cormorant Garamond`, Georgia, serif. Chosen for editorial stationery warmth appropriate for a birthday letter, never monospace or wide-tracked uppercase labels.
- **Body / Controls**: `Plus Jakarta Sans`, system-ui, sans-serif. Chosen for clean mobile readability on phone screens opened from a QR scan.
- **Scale**: Fluid `clamp()` sizing so text adapts smoothly from 360px phones to desktop and survives 200% zoom without clipping.

## Dials & Levers
- **ENERGY 2**: Warm and personal presence without loud gimmicks.
- **RHYTHM 2**: Distinct compositional shift between the centered 3D envelope stage, the asymmetrical heart-photo Hero showcase, and the quiet narrow-measure editorial birthday letter.
- **MOTION 3**: Choreographed 3D CSS envelope opening sequence (seal release -> heart-flap 3D `rotateX` unfold -> card rise -> curved bloom of 5 heart-shaped photo frames + finite floating mini hearts -> smooth transition to main page). No infinite loops after the choreography settles; full `prefers-reduced-motion` support.

## Major Visual Decisions (R-31 One-Line Reasons)
- **Color**: Warm Ivory canvas lets the Cotton White 3D envelope stand out cleanly while honoring the requested Ivory & Powder Blue palette at WCAG AA contrast.
- **Layout**: Full-dvh centered envelope stage transitions into a two-part editorial flow (Hero + Personal Letter) matching the exact confirmed content scope.
- **Typography**: Editorial serif headlines paired with crisp geometric sans body mimic a printed keepsake card that remains legible on small phone screens.
- **Spacing**: Generous stationery margins separate the hero photo cluster from the quiet reading measure of the letter, tightened deliberately on mobile.
- **Shadow**: Soft directional elevation only on the 3D envelope, heart photo frames, and letter sheet to communicate physical paper layers.
- **Radius**: Crisp 4px-6px corners on paper stationery elements, paired with organic heart curves on the flap and photo frames, avoiding uniform pill styling.
