# Designit Lottie Editor — Complete Architecture & Walkthrough

---

## 1. Vision & Design Philosophy

This is a **local, offline-first desktop application** for designers who need to make targeted edits to Lottie files without understanding After Effects layer hierarchies. The editor hides technical complexity (precomps, track mattes, null objects, clipping groups) and surfaces only what designers care about:

1. **Colors** — change any vector color across the entire file
2. **Images** — swap embedded image assets
3. **Visual Assets** — reposition and rescale the things you can actually *see*

The fundamental insight: **designers don't think in layers, they think in visual outcomes.** The editor parses the Lottie JSON's technical structure and presents a flat, scannable interface of *visual assets* — things that paint pixels on screen.

### Design North Star

The editor should feel like a **native Apple creative tool** — think the polish of Apple's Freeform meets the playfulness of Things 3 meets the information density of Linear. Every interaction should feel intentional, animated, and delightful. The app is built for designers, so the app itself must be beautifully designed.

---

## 2. Design System

This chapter is the visual source of truth. Every component, color, animation, and layout decision is specified here. The design language draws from iOS/macOS Human Interface Guidelines, modern fintech UIs, and creative tool conventions.

### 2.1 Design Principles

```
1. COLOR-CODED SEMANTICS    Everything has a type color. Users scan by color, not by reading.
2. PROGRESSIVE DISCLOSURE    Show the minimum. Reveal controls on hover, expand on click.
3. MICRO-MOTION EVERYWHERE   Every state change has a transition. Nothing "pops" into existence.
4. SPATIAL HIERARCHY         Cards float above surfaces. Depth = importance.
5. PLAYFUL PROFESSIONALISM   Subtle delight in interactions. Never childish, never boring.
```

### 2.2 Color Palette

The palette uses **semantic category colors** for asset types and a neutral foundation for chrome. Every category color has a full tint family (background → text) so cards feel color-coded without being overwhelming.

```
FOUNDATION
──────────────────────────────────────────────
  --bg:              #F2F2F7       App background (cool gray)
  --surface:         #FFFFFF       Card/panel surface
  --surface-2:       #F4F4F6       Recessed surface (input backgrounds)
  --surface-3:       #E8E8ED       Dividers, disabled backgrounds
  --border:          rgba(0,0,0,0.06)    Subtle card borders
  --border-strong:   rgba(0,0,0,0.12)    Input borders

TEXT
──────────────────────────────────────────────
  --text-1:          #1C1C1E       Primary text (near-black, not pure black)
  --text-2:          #636366       Secondary text (descriptions)
  --text-3:          #AEAEB2       Tertiary text (hints, timestamps)
  --text-inverse:    #FFFFFF       Text on dark backgrounds

CATEGORY COLORS — Each has: bg (card tint), light, medium, bold, text
──────────────────────────────────────────────
  SHAPE (Blue)
    --shape-bg:      #EBF5FF       Card background tint
    --shape-light:   #DBEAFE       Icon background
    --shape-medium:  #60A5FA       Hover, focus rings
    --shape-bold:    #2563EB       Icons, badges
    --shape-text:    #1E40AF       Text on shape-bg

  IMAGE (Purple)
    --image-bg:      #F3F0FF       Card background tint
    --image-light:   #EDE9FE       Icon background
    --image-medium:  #A78BFA       Hover, focus rings
    --image-bold:    #7C3AED       Icons, badges
    --image-text:    #5B21B6       Text on image-bg

  TEXT LAYER (Amber)
    --text-layer-bg:    #FFF8EB    Card background tint
    --text-layer-light: #FEF3C7    Icon background
    --text-layer-medium:#FBBF24    Hover, focus rings
    --text-layer-bold:  #D97706    Icons, badges
    --text-layer-text:  #92400E    Text on text-bg

  TRANSFORM (Teal)
    --transform-bg:  #ECFDF5       Card background tint
    --transform-light:#D1FAE5      Icon background
    --transform-medium:#34D399     Hover, focus rings
    --transform-bold: #059669      Icons, badges
    --transform-text: #065F46      Text on transform-bg

SEMANTIC STATUS
──────────────────────────────────────────────
  --success:         #34C759       Replaced images, export complete
  --success-bg:      #ECFDF0       Success card tint
  --warning:         #FF9500       Partially visible, solo mode
  --warning-bg:      #FFF8EB       Warning card tint
  --danger:          #FF3B30       Deleted layers, errors
  --danger-bg:       #FFF1F0       Danger card tint
  --info:            #007AFF       Selection, focus, primary actions
  --info-bg:         #EBF5FF       Info card tint

ACCENT — Primary action color
──────────────────────────────────────────────
  --accent:          #007AFF       Primary buttons, selection ring
  --accent-hover:    #0066DD       Hover state
  --accent-pressed:  #0055CC       Active/pressed state
  --accent-subtle:   rgba(0,122,255,0.08)   Tinted backgrounds
  --accent-glow:     rgba(0,122,255,0.30)   Box shadows on buttons
```

### 2.3 Typography

The font is **Inter** — bundled locally, never loaded from a CDN. Inter has excellent legibility at small sizes and strong tabular-number support for the numeric inputs throughout the editor.

```
SCALE (use rem, base 16px)
──────────────────────────────────────────────
  --text-2xs:    9px / 0.5625rem   Letter-spacing: 0.8px   UPPERCASE LABELS
  --text-xs:     10px / 0.625rem   Letter-spacing: 0.4px   Badges, hints
  --text-sm:     11px / 0.6875rem  Letter-spacing: 0.1px   Card body text
  --text-base:   12px / 0.75rem    Letter-spacing: 0         Default UI text
  --text-md:     13px / 0.8125rem  Letter-spacing: -0.1px   Sidebar titles
  --text-lg:     15px / 0.9375rem  Letter-spacing: -0.2px   Dialog headings
  --text-xl:     18px / 1.125rem   Letter-spacing: -0.3px   Export dialog title
  --text-2xl:    24px / 1.5rem     Letter-spacing: -0.5px   Empty state hero

WEIGHTS
──────────────────────────────────────────────
  400  Regular     Body text, descriptions
  500  Medium      Card titles, layer names
  600  Semibold    Tab labels, section headers, badges
  700  Bold        Dialog titles, primary buttons, counters

SPECIAL
──────────────────────────────────────────────
  Tabular nums:  font-variant-numeric: tabular-nums
                 Used on: frame counter, X/Y/W/H inputs, zoom %, opacity %
                 Prevents layout jitter when numbers change

  Uppercase:     text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700
                 Used on: section labels ("PRIORITY", "SCHEDULED", "COLORS")
```

### 2.4 Spacing & Radius

```
SPACING (4px base grid)
──────────────────────────────────────────────
  --space-1:     4px      Inline gaps (icon to text)
  --space-2:     8px      Card internal padding (tight)
  --space-3:     12px     Card padding, section margins
  --space-4:     16px     Panel padding, card gaps
  --space-5:     20px     Section spacing
  --space-6:     24px     Dialog padding

BORDER RADIUS
──────────────────────────────────────────────
  --radius-xs:   6px      Input fields, inline badges
  --radius-sm:   8px      Small cards, buttons
  --radius-md:   12px     Standard cards, color swatches
  --radius-lg:   16px     Large cards, dialogs
  --radius-xl:   22px     Tab track, pill buttons
  --radius-full: 9999px   Circles, pill shapes, round buttons

ELEVATION (layered shadows for depth)
──────────────────────────────────────────────
  --shadow-xs:   0 1px 2px rgba(0,0,0,0.04)
                 Subtle lift for inputs, small cards

  --shadow-sm:   0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)
                 Resting state for cards

  --shadow-md:   0 4px 16px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)
                 Hover state for cards, toolbar

  --shadow-lg:   0 16px 48px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.06)
                 Lottie preview canvas, active dialogs

  --shadow-glow: 0 4px 20px rgba(0,122,255,0.35)
                 Primary action buttons (Export, Play)
```

### 2.5 Iconography

Use **Lucide React** (lucide-react) for all icons. Lucide is the maintained fork of Feather Icons with 1400+ icons, consistent 24×24 grid, and tree-shakable imports.

```
ICON SIZING
──────────────────────────────────────────────
  12×12   Inline badges, chevrons, type indicators
  14×14   Card action buttons, input adornments
  16×16   Tab icons, sidebar actions
  20×20   Toolbar buttons, empty state accents
  24×24   Upload zone, dialog icons

ICON STYLING
──────────────────────────────────────────────
  Stroke width:  1.75 (slightly thinner than default 2 for elegance)
  Color:         Inherits from parent (currentColor)
  Line cap:      Round
  Line join:     Round

ASSET TYPE ICONS (displayed in circular tinted backgrounds)
──────────────────────────────────────────────
  Shape layers:    Pentagon / Triangle icon     (--shape-bold on --shape-light)
  Image layers:    Image / Photo icon           (--image-bold on --image-light)
  Text layers:     Type / Text icon             (--text-layer-bold on --text-layer-light)
  Precomp:         FolderOpen icon              (--warning-bold on --warning-light)
  Transform:       Move / Maximize icon         (--transform-bold on --transform-light)

  The circular icon container:
    width: 32px, height: 32px
    border-radius: 50%
    background: category --light color
    display: flex, align-items: center, justify-content: center
    icon size: 16×16, color: category --bold color
```

### 2.6 Layout Architecture

The app uses a **three-panel layout** inspired by professional creative tools, with a dark-accented sidebar, light canvas, and a docked timeline.

```
┌──────────────────────────────────────────────────────────────────┐
│ WINDOW CHROME (native macOS/Windows title bar, traffic lights)   │
├────────────────┬─────────────────────────────────────────────────┤
│                │                                                  │
│   SIDEBAR      │              CANVAS / PREVIEW                   │
│   308px wide   │              (flex: 1)                          │
│                │                                                  │
│  ┌──────────┐  │    ┌────────────────────────────────────┐       │
│  │ HEADER   │  │    │                                    │       │
│  │ Logo +   │  │    │    ┌────────────────────┐          │  ┌──┐ │
│  │ Upload   │  │    │    │                    │          │  │ZM│ │
│  └──────────┘  │    │    │  LOTTIE ANIMATION  │          │  │  │ │
│  ┌──────────┐  │    │    │     (centered)     │          │  └──┘ │
│  │ TABS     │  │    │    │                    │          │       │
│  │ C  I  A  │  │    │    └────────────────────┘          │       │
│  └──────────┘  │    │                                    │       │
│  ┌──────────┐  │    └────────────────────────────────────┘       │
│  │          │  │                                                  │
│  │ SCROLL   │  ├─────────────────────────────────────────────────┤
│  │ CONTENT  │  │  TIMELINE BAR                                   │
│  │          │  │  [▶]  0f  ═══════════●═══════════  120f         │
│  │          │  │                                                  │
│  └──────────┘  ├─────────────────────────────────────────────────┤
│  ┌──────────┐  │                                                  │
│  │ EXPORT   │  │                                                  │
│  │ BUTTON   │  │                                                  │
│  └──────────┘  │                                                  │
└────────────────┴─────────────────────────────────────────────────┘

SIDEBAR (308px)
  Background:  var(--surface)
  Border:      1px solid var(--border) on right edge
  Sections:    Header (fixed) → Tabs (sticky) → Content (scrollable) → Footer (fixed)

CANVAS (flex: 1)
  Background:  var(--bg) with dot-grid pattern
  Dot grid:    radial-gradient(circle, #D1D1D6 1px, transparent 1px) / 20px 20px
  Animation:   Centered, with shadow-lg, scales with zoom

TIMELINE (48px height)
  Background:  var(--surface)
  Border:      1px solid var(--border) on top edge
  Layout:      [Play] [Frame] [━━━━━━━━━━━━━] [Total]

ZOOM TOOLBAR (floating, top-right of canvas)
  Background:  var(--surface), pill-shaped
  Shadow:      var(--shadow-md)
  Buttons:     [–] 100% [+]
```

### 2.7 Component Library

#### Tab Switcher — Animated Segmented Control

Inspired by the iOS segmented control and the voice settings personality selector. The active tab has an animated sliding pill background.

```
STRUCTURE:
  ┌─────────────────────────────────────────┐
  │  ┌─ sliding pill (absolute) ──────┐    │  ← track background: --surface-2
  │  │                                 │    │
  │  │  Colors (12)  Images (4)  Assets│    │  ← tabs with count badges
  │  │                                 │    │
  │  └─────────────────────────────────┘    │
  └─────────────────────────────────────────┘

SLIDING PILL:
  - Positioned absolutely behind the active tab
  - Uses Framer Motion layoutId for shared layout animation
  - Background: var(--surface) with shadow-sm
  - Border-radius: 8px
  - Transition: 350ms spring(1, 80, 10, 0)

TAB BUTTON:
  - Inactive:  color: --text-3, font-weight: 500
  - Active:    color: --text-1, font-weight: 600
  - Hover:     color: --text-2 (when inactive)

BADGE:
  - Inactive:  background: rgba(0,0,0,0.06), color: --text-3
  - Active:    background: category tint color, color: category bold color
    Colors tab active:  bg: --shape-bg, color: --shape-bold (blue tint)
    Images tab active:  bg: --image-bg, color: --image-bold (purple tint)
    Assets tab active:  bg: --transform-bg, color: --transform-bold (teal tint)
  - Dimensions: min-width: 18px, height: 18px, border-radius: full
  - Font: --text-2xs, font-weight: 700

ANIMATION (Framer Motion):
  <motion.div
    layoutId="tab-pill"
    transition={{ type: "spring", stiffness: 400, damping: 30 }}
    className="absolute inset-0 bg-white rounded-lg shadow-sm"
  />
```

#### Color Token Card

Inspired by the task cards in the chore app — color-coded tinted backgrounds, clean hierarchy, playful but professional.

```
STRUCTURE:
  ┌─────────────────────────────────────────────┐
  │                                              │
  │  ┌──────┐  #3B82F6                          │  ← hex label (--text-1, bold)
  │  │      │  ×4 uses · Button, Arrow, Icon…   │  ← usage (--text-3)
  │  │ ████ │                                    │
  │  │      │                           [Split]  │  ← unlink button
  │  └──────┘                                    │
  │                                              │
  └─────────────────────────────────────────────┘

SWATCH:
  - Size: 36×36px
  - Border-radius: --radius-md (12px)
  - Border: 1px solid rgba(0,0,0,0.08) (prevents white-on-white)
  - Hover: scale(1.08) with spring transition
  - Click: opens native color picker
  - Inner shadow: inset 0 0 0 1px rgba(0,0,0,0.06) for depth

CARD STATES:
  Default:     border: 1px solid transparent, background: transparent
  Hover:       background: var(--surface-2), border-color: var(--border)
  Highlighted: background: var(--info-bg), border-color: rgba(0,122,255,0.2)
               (when hovering on canvas highlights matching colors)

HOVER ANIMATION:
  - Card slides up 1px (translateY: -1)
  - Shadow appears (shadow-xs → shadow-sm)
  - Duration: 150ms ease-out
```

#### Asset Card (New — The Visual Asset)

The most important new component. Inspired by the invoice/task cards with circular category icons, status badges, and inline controls.

```
STRUCTURE:
  ┌─────────────────────────────────────────────────┐
  │                                                  │
  │  ┌────┐  Blue Arrow Button            ⚡ 45-90f │
  │  │ 🔷 │  Shape                                   │
  │  └────┘  ████████████████░░░░░░░░░░░░░           │  ← visibility bar
  │                                                  │
  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐           │
  │  │ X  0 │ │ Y  0 │ │ W 1.0│ │ H 1.0│           │  ← transform grid
  │  └──────┘ └──────┘ └──────┘ └──────┘           │
  │                                                  │
  │  Colors: [██] [██] [██]  3 fills                 │  ← inline color dots
  │                                                  │
  └─────────────────────────────────────────────────┘

CIRCULAR TYPE ICON (left side):
  - Container: 36×36, border-radius: 50%
  - Shape:  icon=Pentagon,  bg: --shape-light,  color: --shape-bold
  - Image:  icon=Image,     bg: --image-light,  color: --image-bold
  - Text:   icon=Type,      bg: --text-layer-light, color: --text-layer-bold
  - Gives instant visual scanning by type (like the chore app room badges)

VISIBILITY BAR (mini timeline):
  - Container: full width, height: 4px, border-radius: 2px
  - Background (track): var(--surface-3)
  - Fill: gradient from category color to lighter variant
  - If always visible: 100% fill, no label
  - If partial: fill only the visible range, show "⚡ 45-90f" badge
  - Badge: font-size: --text-2xs, color: --warning, font-weight: 700

  Visual example for asset visible at frames 30-90 of 120 total:
  ░░░░░░████████████████████░░░░░░░░░
  |     |                   |         |
  0    30                  90       120

TRANSFORM GRID (4-column):
  - Container: display: grid, grid-template-columns: repeat(4, 1fr), gap: 4px
  - Each cell: background: --surface-2, border: 1px solid --border
  - Label: font-size: --text-2xs, uppercase, color: --text-3, width: 16px
  - Input: font-size: --text-sm, tabular-nums, color: --text-1
  - Focus: border-color: --accent, ring: 0 0 0 2px rgba(0,122,255,0.12)

INLINE COLOR DOTS:
  - Row of circular dots, 12×12px each, border-radius: 50%
  - Border: 1px solid rgba(0,0,0,0.08)
  - Max 5 visible, then "+3" overflow label
  - Click any dot → opens color picker for that specific fill
  - Hover dot → highlight the specific fill on canvas

CARD STATES:
  Default:     background: --surface, border: 1px solid --border, shadow-xs
  Hover:       translateY(-1px), shadow-sm, border: --border-strong
  Selected:    border: 2px solid --accent, shadow: 0 0 0 3px rgba(0,122,255,0.12)
  Modified:    Small colored dot indicator in top-right corner (--accent)

EXPAND/COLLAPSE:
  - Card starts collapsed (just icon + name + visibility bar)
  - Click to expand and reveal transform controls + color dots
  - Expand animation: Framer Motion height auto-animate
  - Chevron rotates 180° with spring transition
```

#### Image Card

Grid layout inspired by the task/invoice cards. Thumbnail-forward with a subtle replace interaction.

```
STRUCTURE (in 2-column grid):
  ┌──────────────────────┐
  │  ┌──────────────────┐│
  │  │                  ││
  │  │    THUMBNAIL     ││  ← aspect-ratio: 1, object-fit: cover
  │  │                  ││
  │  └──────────────────┘│
  │                       │
  │  hero_image.png       │  ← name (truncated, --text-1)
  │  img_0                │  ← asset ID (--text-3)
  │                       │
  │  ┌──────────────────┐│
  │  │  Replace Image   ││  ← button with hidden file input
  │  └──────────────────┘│
  │  ✓ Replaced           │  ← success badge (--success, appears after swap)
  └──────────────────────┘

THUMBNAIL:
  - Background: var(--surface-2) with checkerboard for transparency
  - Border-radius: --radius-md (top corners only)
  - If no image: placeholder icon (Image, 24×24, --text-3)

REPLACE BUTTON:
  - Full width, background: --surface-2, border: 1px solid --border-strong
  - Hover: background: --surface-3, border-color darkens
  - Contains hidden <input type="file"> overlay
  - After replacement: button text changes to "Replace Again"

REPLACED BADGE:
  - Appears with a scale-in animation (0 → 1, spring)
  - Color: --success
  - Checkmark icon + "Replaced" text
```

#### Upload Zone

The file drop zone with state transitions.

```
STATES:

  EMPTY (default):
    border: 1.5px dashed rgba(0,0,0,0.15)
    background: --surface-2
    Icon: Upload cloud, 30×30 circle, --info-bg background, --accent color
    Text: "Upload Lottie JSON" (semibold) + "or drag and drop" (hint)

  HOVER / DRAG-OVER:
    border-color: --accent
    background: --accent-subtle
    Icon pulses (scale 1 → 1.05 → 1, repeating)
    Text color shifts to --accent

  LOADED (file selected):
    border-style: solid
    border-color: --success
    background: --success-bg
    Icon: CheckCircle, green
    Text: filename (truncated) + "✓ loaded"
    Entry animation: icon scales up with spring (0.8 → 1.2 → 1)
```

#### Export Dialog — Bottom Sheet

Inspired by the iOS bottom sheet pattern. Slides up from the bottom with a backdrop blur.

```
STRUCTURE:
  ┌─ Backdrop (full screen) ────────────────────────┐
  │  backdrop-filter: blur(8px)                      │
  │  background: rgba(0,0,0,0.3)                     │
  │                                                   │
  │               ┌─────────────────────┐             │
  │               │  ━━━ (drag handle)  │             │
  │               │                     │             │
  │               │  Export Summary     │             │
  │               │  5 changes baked in │             │
  │               │                     │             │
  │               │  ┌─────┐ ┌─────┐  │             │
  │               │  │  3  │ │  1  │  │             │
  │               │  │Color│ │Image│  │             │
  │               │  └─────┘ └─────┘  │             │
  │               │  ┌─────┐ ┌─────┐  │             │
  │               │  │  1  │ │  0  │  │             │
  │               │  │Trnfm│ │Remvd│  │             │
  │               │  └─────┘ └─────┘  │             │
  │               │                     │             │
  │               │  [Cancel]           │             │
  │               │  [███ Download ███] │             │
  │               └─────────────────────┘             │
  └───────────────────────────────────────────────────┘

DIALOG:
  - Max-width: 420px
  - Border-radius: --radius-xl --radius-xl 0 0 (top corners only)
  - Background: --surface
  - Shadow: --shadow-lg
  - Entry: translateY(100%) → translateY(0), 450ms spring
  - Exit: translateY(0) → translateY(100%), 250ms ease-in

STAT BOXES:
  - 2×2 grid
  - Background: --surface-2
  - Border-radius: --radius-md
  - Number: --text-xl, font-weight: 700
  - If count > 0: color uses relevant category color (blue for colors, purple for images)
  - If count = 0: color: --text-3, displays "—" instead of 0

DRAG HANDLE:
  - Width: 36px, height: 4px
  - Background: --surface-3
  - Border-radius: 2px
  - Centered, margin-bottom: 22px

DOWNLOAD BUTTON:
  - Full width, padding: 14px
  - Background: --accent, color: white
  - Border-radius: --radius-full (pill)
  - Box-shadow: --shadow-glow (blue glow)
  - Hover: --accent-hover, glow intensifies
  - Active: scale(0.97), --accent-pressed
  - Icon: Download (16×16) + text "Download JSON"
```

#### Play/Pause Button

```
BUTTON:
  - Size: 38×38px
  - Border-radius: 50%
  - Background: --accent
  - Color: white
  - Box-shadow: --shadow-glow (blue glow)
  - Contains play (triangle) or pause (two bars) icon, 14×14

ANIMATION ON CLICK:
  - Scale: 1 → 1.15 → 1 (spring, 350ms)
  - Icon crossfades between play/pause (opacity transition, 150ms)

TIMELINE SCRUBBER:
  - Track: height 4px, --surface-3, border-radius: full
  - Progress fill: --accent (left of thumb)
  - Thumb: 16×16, white circle, border: 2px solid --accent
  - Thumb hover: scale(1.2), shadow-sm
  - Thumb active: scale(1.1), shadow: 0 0 0 4px rgba(0,122,255,0.15)
```

### 2.8 Animation System

Use **Framer Motion** (`framer-motion`) as the primary animation library. It provides declarative React animations with layout animations, shared layout, AnimatePresence for mount/unmount, and spring physics.

```
LIBRARY: framer-motion (bundled, ~30KB gzipped)

ANIMATION TOKENS (reusable transition presets)
──────────────────────────────────────────────

  SPRING_SNAPPY:    { type: "spring", stiffness: 400, damping: 30 }
    Used for: tab pill slide, card expand/collapse, dialog entry

  SPRING_BOUNCY:    { type: "spring", stiffness: 300, damping: 20 }
    Used for: button press feedback, icon scale, badge pop-in

  SPRING_GENTLE:    { type: "spring", stiffness: 200, damping: 25 }
    Used for: card hover lift, tooltip fade, canvas highlight

  EASE_OUT:         { duration: 0.15, ease: [0.16, 1, 0.3, 1] }
    Used for: opacity fades, color transitions, border changes

  EASE_IN_OUT:      { duration: 0.2, ease: "easeInOut" }
    Used for: sidebar width, panel resize

  STAGGER_CHILDREN: { staggerChildren: 0.03, delayChildren: 0.05 }
    Used for: list items appearing after tab switch

COMPONENT-SPECIFIC ANIMATIONS
──────────────────────────────────────────────

  TAB CONTENT (on tab switch):
    - Outgoing content: opacity 1→0, translateY 0→-8, duration: 100ms
    - Incoming content: opacity 0→1, translateY 8→0, stagger each card 30ms
    - Use AnimatePresence with mode="wait"

  CARD HOVER:
    - whileHover={{ y: -1, boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}
    - transition: SPRING_GENTLE

  CARD SELECT:
    - Border animates to --accent (color transition 150ms)
    - Selection ring appears: boxShadow 0 0 0 0px → 0 0 0 3px
    - transition: SPRING_SNAPPY

  CARD EXPAND (click to reveal controls):
    - Use motion.div with animate={{ height: "auto" }}
    - Inner content fades in: opacity 0→1, stagger 30ms per control row
    - Chevron rotates: rotate 0→180 with SPRING_SNAPPY

  LIST ITEM ENTER (new items appearing):
    - initial={{ opacity: 0, y: 10, scale: 0.97 }}
    - animate={{ opacity: 1, y: 0, scale: 1 }}
    - transition: SPRING_SNAPPY + stagger

  BADGE POP-IN (count badges, status indicators):
    - initial={{ scale: 0 }}
    - animate={{ scale: 1 }}
    - transition: SPRING_BOUNCY

  DIALOG (bottom sheet):
    - Backdrop: opacity 0→1, 200ms linear
    - Sheet: translateY("100%") → translateY("0%"), SPRING_SNAPPY
    - Exit: reverse with faster timing (150ms ease-in)

  UPLOAD SUCCESS:
    - Checkmark icon: scale 0.5→1.3→1, SPRING_BOUNCY
    - Border color transition: dashed gray → solid green, 200ms
    - Background tint fade-in: 300ms

  CANVAS BOUNDING BOX:
    - Selection box: opacity 0→1, scale 0.98→1, 100ms ease-out
    - Hover box: opacity 0→0.6, 80ms (faster, subtler)
    - Both boxes use CSS transitions (not Framer) for 60fps during scrub

  COLOR SWATCH HOVER:
    - whileHover={{ scale: 1.1 }}
    - whileTap={{ scale: 0.95 }}
    - transition: SPRING_BOUNCY

  VISIBILITY BAR (on asset card):
    - Fill animates from 0% to actual width on card enter
    - transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: card stagger }

  EMPTY STATE (when no file is loaded):
    - Icon floats with subtle Y oscillation: y: [-2, 2, -2], duration: 3s, repeat
    - Text fades in with 200ms delay after icon
```

### 2.9 Interaction Patterns

#### Hover Cascades

When hovering over elements in the sidebar, the canvas responds — and vice versa. This creates a **spatial link** between the list and the preview.

```
SIDEBAR → CANVAS:
  Hover color card    → All assets using that color highlight on canvas
  Hover asset card    → That specific asset highlights on canvas
  Hover image card    → The image layer highlights on canvas

CANVAS → SIDEBAR:
  Hover element       → Corresponding asset card gets highlighted border
  Click element       → Asset card scrolls into view, expands, gets selected ring

HIGHLIGHT EFFECT ON CANVAS:
  - All OTHER layers dim to 15% opacity (CSS class, 200ms transition)
  - Highlighted layer stays 100% opacity
  - Selection: solid blue bounding box, 2px, border-radius: 4px
  - Hover: dashed blue bounding box, 2px, 50% opacity

HIGHLIGHT EFFECT ON SIDEBAR:
  - Card gets --info-bg background tint
  - Card gets --info border (subtle blue)
  - Transition: 120ms ease-out
```

#### Drag-to-Edit on Canvas

```
CURSOR STATES:
  Default (over canvas):       default
  Over selectable element:     pointer
  Over selected element body:  grab → grabbing (while dragging)
  Over corner handle:          nwse-resize / nesw-resize
  Over edge handle:            ew-resize / ns-resize

VISUAL FEEDBACK DURING DRAG:
  - Ghost outline shows original position (dashed, 30% opacity)
  - Live position updates in sidebar inputs (tabular nums prevent jitter)
  - Subtle coordinate tooltip near cursor: "X: 142, Y: -38"
  - On drop: brief scale pulse on the bounding box (1 → 1.02 → 1)
```

#### Filter Chips (Assets Tab)

Inspired by the iOS segmented control but as horizontal filter chips.

```
STRUCTURE:
  ┌──────────────────────────────────────┐
  │  ● All (18)   ○ Now (7)   ○ Edited  │
  └──────────────────────────────────────┘

CHIP:
  - Inactive: background: transparent, color: --text-3, border: 1px solid --border
  - Active: background: --text-1, color: --text-inverse, border: transparent
  - Hover (inactive): background: --surface-2
  - Border-radius: --radius-full (pill)
  - Padding: 4px 12px
  - Font: --text-xs, font-weight: 600
  - Transition between states: background 150ms, color 150ms

ACTIVE INDICATOR:
  - Small filled circle (6×6, --accent) appears left of label
  - Animates in with scale 0→1 spring

"NOW" FILTER LIVE UPDATE:
  - When timeline scrubs, the count in "Now (7)" updates live
  - Number change animates: old number slides up + fades out,
    new number slides up from below + fades in (100ms)
```

### 2.10 Dark Mode (Future)

The token system is designed for dark mode expansion. All colors are defined as CSS custom properties, so a dark theme only requires overriding the foundation and surface tokens:

```
DARK MODE OVERRIDES (future):
  --bg:            #1C1C1E
  --surface:       #2C2C2E
  --surface-2:     #3A3A3C
  --surface-3:     #48484A
  --border:        rgba(255,255,255,0.08)
  --text-1:        #F2F2F7
  --text-2:        #AEAEB2
  --text-3:        #636366

  Category colors stay the same (they're already vibrant enough for dark bg).
  Shadows shift to rgba(0,0,0,0.4) base.
  Glow effects become more prominent.
```

---

## 3. High-Level Architecture

The app runs as an **Electron desktop application** with three distinct layers:

```
┌─────────────────────────────────────────────────────┐
│                   ELECTRON WINDOW                    │
│                                                      │
│  ┌──────────────┐    IPC Bridge    ┌──────────────┐ │
│  │  MAIN PROCESS │◄──(preload.ts)──►│   RENDERER   │ │
│  │  (Node.js)    │                  │  (React+Vite)│ │
│  │               │                  │              │ │
│  │  • File I/O   │                  │  • UI/UX     │ │
│  │  • Parse JSON │                  │  • Preview   │ │
│  │  • Save/Export│                  │  • Editing   │ │
│  │  • OS dialogs │                  │  • Tokens    │ │
│  └──────────────┘                  └──────────────┘ │
│                                                      │
│  ┌──────────────────────────────────────────────────┐│
│  │  LOTTIE ENGINE (lottie-react / lottie-web)       ││
│  │  Renders animation in the renderer process       ││
│  └──────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────┘
```

### Why Electron + IPC?

- **100% offline.** No CDNs, no external APIs. All libraries bundled in the installer.
- **Native file access.** Read/write Lottie JSON files directly on disk via OS dialogs.
- **Security-compliant.** The React renderer never touches `fs` directly. All file operations go through a controlled IPC bridge.
- **Distributable.** Produces a `.dmg` (Mac) or `.exe` (Windows) that colleagues can install and run immediately.

### Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Shell | Electron | Desktop wrapper, native OS integration |
| Frontend | React + Vite + TypeScript | UI components, state management |
| Styling | TailwindCSS + CSS custom properties | Design tokens + utility classes |
| Animation | **Framer Motion** | Springs, layout animations, AnimatePresence |
| Icons | **Lucide React** | 1400+ consistent icons, tree-shakable |
| State | **Zustand** | Lightweight global store |
| Lottie Render | lottie-react (wraps lottie-web) | Animation preview in renderer |
| Parsing | Custom TypeScript engine | Extract visual assets, apply modifications |
| Bundling | electron-builder | Produce installers for Mac/Windows |

---

## 4. Project Structure

```
designit-lottie-editor/
├── electron/
│   ├── main.ts                    # Electron main process
│   ├── preload.ts                 # IPC bridge (secure API for renderer)
│   └── ipc-handlers.ts            # File I/O handlers (open, save, export)
│
├── src/                           # React renderer (Vite)
│   ├── App.tsx                    # Root layout: Sidebar + Preview + Timeline
│   ├── main.tsx                   # React entry point
│   │
│   ├── engine/                    # THE CORE — Lottie parsing & modification
│   │   ├── types.ts               # All TypeScript interfaces
│   │   ├── parser.ts              # Parses raw JSON → VisualAsset[]
│   │   ├── classifier.ts          # Classifies layers (visual vs structural)
│   │   ├── token-extractor.ts     # Extracts design tokens (colors, images, text)
│   │   ├── flattener.ts           # Flattens precomps into visual asset list
│   │   ├── modifier.ts            # Applies edits back to JSON (sparse diff)
│   │   ├── exporter.ts            # Builds final export JSON
│   │   └── visibility.ts          # Frame range analysis for each asset
│   │
│   ├── state/                     # Global state management
│   │   ├── editor-store.ts        # Zustand store for all editor state
│   │   └── undo-manager.ts        # Undo/redo stack with snapshot diffs
│   │
│   ├── design/                    # Design system
│   │   ├── tokens.css             # CSS custom properties (all tokens from §2)
│   │   ├── animations.ts          # Framer Motion transition presets
│   │   ├── theme.ts               # Tailwind theme extension
│   │   └── icons.ts               # Re-exported Lucide icon set
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx        # Left panel container
│   │   │   ├── Preview.tsx        # Center: animation + canvas interaction
│   │   │   └── Timeline.tsx       # Bottom: playback controls + scrubber
│   │   │
│   │   ├── sidebar/
│   │   │   ├── Header.tsx         # Logo + upload zone
│   │   │   ├── TabSwitcher.tsx    # Animated segmented control
│   │   │   ├── ColorsTab.tsx      # Grouped color tokens with swatches
│   │   │   ├── ImagesTab.tsx      # Image asset grid with replace buttons
│   │   │   ├── AssetsTab.tsx      # Flat visual asset list + filter chips
│   │   │   ├── ColorTokenCard.tsx # Single grouped color with split/unlink
│   │   │   ├── ImageCard.tsx      # Thumbnail + replace interaction
│   │   │   ├── AssetCard.tsx      # Expandable card with transforms
│   │   │   ├── FilterChips.tsx    # All / Now / Modified filter
│   │   │   ├── VisibilityBar.tsx  # Mini timeline bar per asset
│   │   │   └── ExportDialog.tsx   # Bottom sheet export summary
│   │   │
│   │   ├── preview/
│   │   │   ├── LottieCanvas.tsx   # lottie-react wrapper with click-to-select
│   │   │   ├── BoundingBox.tsx    # Selection/hover bounding box overlay
│   │   │   ├── TransformHandles.tsx # Drag-to-move, corner-to-scale
│   │   │   └── ZoomToolbar.tsx    # Floating zoom controls
│   │   │
│   │   └── shared/
│   │       ├── PillInput.tsx      # Styled number input with label
│   │       ├── ColorSwatch.tsx    # Clickable swatch with hover scale
│   │       ├── CategoryIcon.tsx   # Circular tinted icon by asset type
│   │       ├── Badge.tsx          # Count/status badge with pop-in
│   │       └── EmptyState.tsx     # Floating icon + text for empty views
│   │
│   └── assets/
│       └── fonts/
│           └── Inter-Variable.woff2   # Bundled font (no CDN)
│
├── package.json
├── vite.config.ts
├── electron-builder.yml
├── tsconfig.json
└── tailwind.config.ts
```

---

## 5. The IPC Bridge — How File I/O Works

This is the critical architectural piece that makes the app local-only and secure.

### 5.1 Main Process (`electron/main.ts`)

The main process owns the filesystem. It creates the window, registers IPC handlers, and manages native OS dialogs.

```
MAIN PROCESS RESPONSIBILITIES:
• Create BrowserWindow with preload script
• Register IPC handlers:
  - "open-file"   → show native Open dialog → read file → return JSON string
  - "save-file"   → receive JSON string → write to original path
  - "save-as"     → show native Save dialog → write to new path
  - "export-file" → receive final JSON → write with export suffix
• Manage window state (size, position, recent files)
• Menu bar with File > Open, Save, Save As, Export shortcuts
```

### 5.2 Preload Script (`electron/preload.ts`)

The bridge. It exposes a safe, typed API to the renderer via `contextBridge.exposeInMainWorld`.

```
EXPOSED API (window.electronAPI):

  openFile()       → Promise<{ path: string, content: string } | null>
  saveFile(json)   → Promise<{ success: boolean }>
  saveAs(json)     → Promise<{ path: string, success: boolean } | null>
  exportFile(json) → Promise<{ path: string, success: boolean } | null>
  getRecentFiles() → Promise<string[]>
```

### 5.3 Renderer Access

React components call `window.electronAPI.openFile()` — they never import `fs`, `path`, or any Node.js module. The preload script is the **only** bridge.

```
FLOW: User clicks "Open File"

  [React Button Click]
       │
       ▼
  window.electronAPI.openFile()
       │
       ▼ (IPC message crosses process boundary)
       │
  [Main Process: ipcMain.handle('open-file')]
       │
       ├── dialog.showOpenDialog({ filters: [{ name: 'Lottie', extensions: ['json'] }] })
       ├── fs.readFileSync(selectedPath, 'utf-8')
       └── return { path, content }
       │
       ▼ (IPC response crosses back)
       │
  [React receives JSON string]
       │
       ├── JSON.parse(content) → rawLottieData
       ├── parser.extractVisualAssets(rawLottieData) → VisualAsset[]
       ├── tokenExtractor.extractTokens(rawLottieData) → DesignToken[]
       └── Update Zustand store → UI re-renders
```

---

## 6. The Core Engine — Parsing & Classification

This is the "brain" of the editor. It takes raw Lottie JSON and produces a clean, designer-friendly data model.

### 6.1 Core Data Types (`engine/types.ts`)

```
─────────────────────────────────────────────
VisualAsset — One thing that paints pixels
─────────────────────────────────────────────

  id:              string          // Unique ID: "main__3" or "asset_precomp1__2"
  name:            string          // Cleaned AE layer name (strip # prefixes)
  type:            "shape" | "image" | "text"
  
  // Visibility
  frameIn:         number          // First visible frame
  frameOut:        number          // Last visible frame
  alwaysVisible:   boolean         // true if visible entire duration
  totalFrames:     number          // Animation total frames
  
  // Extracted tokens (inline editing)
  colors:          ColorToken[]    // All color fills/strokes in this asset
  imageRef:        string | null   // Asset ID if this is an image layer
  textContent:     string | null   // Text string if this is a text layer
  
  // Transform state (what the user modifies)
  transform: {
    dx:    number    // Position X offset (default 0)
    dy:    number    // Position Y offset (default 0)
    sx:    number    // Scale X multiplier (default 1)
    sy:    number    // Scale Y multiplier (default 1)
    opacity: number  // Opacity 0-100 (default 100)
  }
  
  // Internal mapping (never shown to designer)
  _layerPath:      string          // JSON path: "assets[3].layers[2]"
  _layerId:        string          // Internal layer ID
  _context:        string          // "main" or asset ID
  _parentChain:    string[]        // For resolving world-space transforms
  _originalLayer:  object          // Reference to original layer data

─────────────────────────────────────────────
DesignToken — A single editable property
─────────────────────────────────────────────

  type:            "color" | "image" | "text"
  value:           string          // Original: hex color, asset ID, or text
  currentValue:    string          // Current (after user edits)
  path:            string          // JSON dot-path to the property
  assetId:         string          // Which VisualAsset owns this
  label:           string          // "Fill", "Stroke", "Background"
  contextLabel:    string          // "Button Arrow → Fill"

─────────────────────────────────────────────
ColorGroup — Multiple tokens sharing a hex
─────────────────────────────────────────────

  hex:             string          // The shared hex value
  count:           number          // How many instances
  tokens:          DesignToken[]   // All tokens with this color
  assetNames:      string[]        // Which assets use this color
```

### 6.2 Layer Classification (`engine/classifier.ts`)

Every layer in the Lottie JSON gets classified into one of three buckets. Only "visual" layers become `VisualAsset` objects.

```
CLASSIFICATION RULES:

  VISUAL (shown to designer as editable assets):
  ├── ty=4 (Shape)     → IF it contains at least one fill (fl), stroke (st),
  │                       gradient fill (gf), or gradient stroke (gs)
  ├── ty=2 (Image)     → Always visual
  └── ty=5 (Text)      → Always visual

  STRUCTURAL (hidden from designer, preserved in export):
  ├── ty=0 (Precomp)   → Container only — its CHILDREN get flattened up
  ├── ty=3 (Null)      → Transform parent, no visual content
  └── ty=1 (Solid)     → Usually a background or matte element

  INVISIBLE (hidden, preserved in export):
  ├── hd=true          → Explicitly hidden in AE
  ├── td≠0             → Track matte (masking mechanics)
  ├── ty=4 with no     → Empty shape layer (no fills/strokes)
  │   fills/strokes
  └── Clipping layers  → The clip path itself
```

### 6.3 Precomp Flattening (`engine/flattener.ts`)

This is the key algorithm that eliminates the nested complexity designers hate.

```
ALGORITHM: flattenToVisualAssets(lottieData)

  Input:  Raw Lottie JSON
  Output: VisualAsset[] (flat list, no nesting)

  1. Start with lottieData.layers (main composition)
  
  2. For each layer:
     a. CLASSIFY the layer
     
     b. If VISUAL → Create a VisualAsset, add to output list
     
     c. If PRECOMP (ty=0):
        - Find the referenced asset in lottieData.assets by refId
        - RECURSE into that asset's layers
        - For each visual layer found inside:
          • Create a VisualAsset
          • Set _parentChain to include the precomp's path
          • Inherit parent transforms for world-space calculation
          • Merge frame ranges: visible only when BOTH the precomp
            AND the inner layer are visible
            
            innerFrameIn  = max(precomp.ip, innerLayer.ip)
            innerFrameOut = min(precomp.op, innerLayer.op)
        - Do NOT add the precomp itself to the output
        
     d. If STRUCTURAL or INVISIBLE → Skip (but preserve in data)
  
  3. Handle nested precomps (precomp inside precomp):
     - Same recursion, accumulate _parentChain
     - Frame ranges intersect at each level
     - Transform offsets accumulate for world-space positioning
  
  4. Handle track matte pairs:
     - When a layer has tt≠undefined, the previous layer is its matte
     - KEEP the matted layer (the visual one)
     - HIDE the matte layer (it's invisible plumbing)
     - Tag the VisualAsset with hasMatte=true so we know not to
       break the pair during export
  
  5. Sort output by frame-in time, then by original layer order

RESULT: A flat list of 10-30 visual assets instead of 50-200 nested layers
```

### 6.4 Visibility Analysis (`engine/visibility.ts`)

For assets that appear/disappear during the animation:

```
VISIBILITY DATA PER ASSET:

  {
    frameIn:       30,        // First frame this asset is visible
    frameOut:      90,        // Last frame this asset is visible
    totalFrames:   120,       // Animation duration
    alwaysVisible: false,     // frameIn=0 && frameOut=totalFrames
    visibleRatio:  0.5,       // 50% of the animation
    
    // For the mini timeline bar in the UI
    barStart:      0.25,      // 30/120 = starts at 25% through
    barEnd:        0.75,      // 90/120 = ends at 75% through
  }

FRAME RANGE MERGING (for layers inside precomps):

  Precomp is visible:     frames 10-100
  Inner layer is visible: frames 30-80
  ─────────────────────────────────────
  Effective visibility:   frames 30-80  (intersection)

  Precomp is visible:     frames 50-100
  Inner layer is visible: frames 30-80
  ─────────────────────────────────────
  Effective visibility:   frames 50-80  (intersection)
```

---

## 7. The Three-Tab Interface

### Tab Layout

```
┌─────────────────────────────────┐
│  ┌───────┬────────┬──────────┐  │
│  │Colors │ Images │  Assets  │  │  ← Animated segmented control (see §2.7)
│  │  (12) │   (4)  │   (18)   │  │     Sliding pill background
│  └───────┴────────┴──────────┘  │     Color-coded badges per tab
│                                  │
│  [Tab content scrolls here]     │
│                                  │
└─────────────────────────────────┘
```

### 7.1 Colors Tab

```
COLORS TAB STRUCTURE:

  ┌─ Tab Header ──────────────────┐
  │  12 colors     click to edit  │
  └───────────────────────────────┘

  ┌─ Color Token Card (see §2.7) ─┐
  │  [████]  #3B82F6              │
  │          ×4 instances          │
  │          Button, Arrow, Icon…  │
  │                       [Split]  │
  └───────────────────────────────┘

INTERACTION:
  • Hover color card → Highlight ALL assets using that color on canvas
  • Click swatch → Open color picker, change propagates to all instances
  • Click "Split" → Expand to show individual instances with own pickers
  • Color cards sorted: saturated colors first, then grays by lightness
  
ANIMATIONS:
  • Cards enter with stagger (30ms each) using SPRING_SNAPPY
  • Swatch hover: scale(1.1) with SPRING_BOUNCY
  • Split expand: height auto-animate with Framer Motion
```

### 7.2 Images Tab

```
IMAGES TAB STRUCTURE:

  ┌─ Tab Header ──────────────────┐
  │  4 images                      │
  └───────────────────────────────┘

  Grid (2 columns, 10px gap):

  ┌──────────┐  ┌──────────┐
  │ [thumb]  │  │ [thumb]  │
  │ hero.png │  │ icon.png │
  │ [Replace] │  │ [Replace] │
  │  ✓ Done  │  │          │
  └──────────┘  └──────────┘

ANIMATIONS:
  • Grid cards enter with stagger (50ms each)
  • Thumbnail swap: crossfade old→new (200ms)
  • "✓ Replaced" badge: scale pop-in with SPRING_BOUNCY
  • Replace button hover: background darkens 100ms
```

### 7.3 Assets Tab (THE NEW TAB)

Instead of the raw layer tree, shows a **flat list of visual assets**.

```
ASSETS TAB STRUCTURE:

  ┌─ Filter Chips (see §2.9) ─────┐
  │  ● All (18)   ○ Now (7)   ○ Edited │
  └───────────────────────────────┘

  ┌─ Search ──────────────────────┐
  │  🔍 Search assets…            │
  └───────────────────────────────┘

  ┌─ Asset Card (see §2.7) ──────┐
  │  [🔷] Blue Arrow Button       │
  │       Shape · always visible  │
  │  ████████████████████████████ │
  │                                │
  │  X [0] Y [0] W [1.0] H [1.0] │
  │  Colors: [██][██]  2 fills    │
  └───────────────────────────────┘

FILTER MODES:
  "All"      → Every visual asset, sorted by frame-in then layer order
  "Now"      → Only assets visible at current timeline frame (updates live)
  "Edited"   → Only assets with user modifications

AUTO-SEEK:
  Click an asset not visible at current frame →
    Timeline seeks to asset's frameIn
    Animation pauses
    Asset highlights on canvas
    Toast: "Jumped to frame 45"

ANIMATIONS:
  • Filter switch: outgoing cards fade out + slide up (100ms),
    incoming cards fade in + slide down with stagger (30ms each)
  • "Now" count updates with number crossfade animation
  • Asset cards expand on click with height auto-animate
  • Visibility bar fill animates on card entry (500ms ease-out)
```

---

## 8. Canvas Interaction — Direct Manipulation

### 8.1 Click-to-Select

```
CLICK FLOW ON CANVAS:

  1. User clicks on a visible element in the animation preview
  2. Hit detection walks the SVG DOM (lottie-web renders to SVG)
  3. Find the nearest parent <g> with a class like "lottie-layer-main__3"
  4. Map that class back to a VisualAsset ID
  5. Select the asset:
     • Blue bounding box appears (animated, scale 0.98→1, opacity 0→1)
     • Asset card in sidebar scrolls into view + expands + gets selection ring
     • Transform handles appear at corners and edges
  6. If clicked asset is inside a precomp, resolve through the flat map
```

### 8.2 Hover Preview

```
HOVER:
  • Dashed blue bounding box (50% opacity) appears around hovered element
  • ALL other layers dim to 15% opacity (200ms CSS transition)
  • Hovered element stays at full opacity
  • Corresponding sidebar card gets subtle highlight tint

FROM SIDEBAR:
  • Hover asset card → highlight that asset on canvas
  • Hover color card → highlight ALL assets using that color
```

### 8.3 Transform Handles (Drag-to-Edit)

```
WHEN SELECTED:

  ┌──[○]──────────────[○]──┐
  │                          │
  [○]    Selected Asset     [○]     ← Edge handles: resize one axis
  │                          │
  └──[○]──────────────[○]──┘

  Handles: 8×8 white circles, border: 2px solid --accent, shadow-xs
  On hover: scale(1.3), cursor changes to resize direction

DRAG BEHAVIOR:
  • Drag body → Updates dx, dy (with coordinate tooltip)
  • Drag corner → Updates sx, sy (Shift = unlock aspect ratio)
  • Drag edge → Updates sx OR sy only
  • Ghost outline shows original position
  • Sidebar inputs update live (tabular nums prevent jitter)
  • On release → push undo state, bounding box pulses briefly
```

---

## 9. State Management

### 9.1 Zustand Store

```
EDITOR STATE:

  // File
  filePath, fileName, rawLottieData (immutable)
  
  // Parsed (derived)
  visualAssets: VisualAsset[]
  designTokens: DesignToken[]
  colorGroups: ColorGroup[]
  imageAssets: ImageAsset[]
  
  // User modifications (sparse diff)
  tokenDiffs:       Map<string, string>
  transformDiffs:   Map<string, Transform>
  imageOverrides:   Map<string, { base64, filename }>
  deletedAssetIds:  Set<string>
  hiddenAssetIds:   Set<string>
  
  // UI state
  activeTab, selectedAssetId, hoveredAssetId, hoveredColorHex
  assetFilter: "all" | "now" | "edited"
  searchQuery, currentFrame, isPlaying, zoomLevel
  
  // Undo/Redo
  undoStack: Snapshot[], redoStack: Snapshot[]
```

### 9.2 Sparse Diff Model

```
PRINCIPLE: Original data is NEVER mutated.

  originalData (frozen)  +  userDiffs (sparse)  =  previewData (computed)

  User changes 3 colors and repositions 1 asset:
  
  tokenDiffs = {
    "layers[2].shapes[0].it[1].c.k": "#FF0000",
    "layers[2].shapes[0].it[2].c.k": "#FF0000",
    "assets[1].layers[0].shapes[0].it[1].c.k": "#00FF00"
  }
  
  transformDiffs = {
    "main__5": { dx: 50, dy: -20, sx: 1.2, sy: 1.2, opacity: 80 }
  }
  
  Everything else: untouched. Export applies only these changes.
```

---

## 10. After Effects → Lottie Edge Cases

```
┌────────────────────────┬────────────────────────────────────┐
│ AE Export Pattern       │ Editor Handling                    │
├────────────────────────┼────────────────────────────────────┤
│ Nested precomps         │ Flatten recursively. Frame ranges  │
│                         │ intersect at each nesting level.   │
├────────────────────────┼────────────────────────────────────┤
│ Track matte pairs       │ Hide matte layer. Keep matted      │
│                         │ layer. Tag hasMatte=true.           │
├────────────────────────┼────────────────────────────────────┤
│ Null objects            │ Skip entirely. No visual content.   │
├────────────────────────┼────────────────────────────────────┤
│ Clipping groups         │ Hide clip mask. Show clipped        │
│                         │ content as one visual asset.        │
├────────────────────────┼────────────────────────────────────┤
│ Trim paths              │ Show as visual. Flag "animated".    │
├────────────────────────┼────────────────────────────────────┤
│ Repeaters               │ Show as one asset. Color edits      │
│                         │ affect all repetitions.             │
├────────────────────────┼────────────────────────────────────┤
│ Shape layer groups      │ Walk into groups recursively.       │
│                         │ Present as one asset, multiple      │
│                         │ color tokens.                       │
├────────────────────────┼────────────────────────────────────┤
│ Gradient fills (gf,gs)  │ Extract start/end colors as tokens. │
│                         │ Allow editing each stop.            │
├────────────────────────┼────────────────────────────────────┤
│ # prefix in layer names │ Strip from display. Preserve in     │
│                         │ export (cl property).               │
├────────────────────────┼────────────────────────────────────┤
│ Animated color          │ Extract first keyframe color.       │
│                         │ User edit shifts ALL keyframes.     │
├────────────────────────┼────────────────────────────────────┤
│ Assets not visible at   │ Visibility bar shows frame range.   │
│ frame 0                 │ "Now" filter hides until visible.   │
│                         │ Click auto-seeks to first frame.    │
├────────────────────────┼────────────────────────────────────┤
│ Guide layers (hd=true)  │ Classified invisible. Never shown.  │
├────────────────────────┼────────────────────────────────────┤
│ Solid layers            │ Structural. Hidden from Assets tab. │
│                         │ Color appears in Colors tab.        │
└────────────────────────┴────────────────────────────────────┘
```

---

## 11. The Export Pipeline

### 11.1 Export Flow

```
USER CLICKS "EXPORT" →

  1. Bottom sheet dialog slides up (see §2.7 Export Dialog)
  2. Shows change summary with color-coded stat boxes
  3. On confirm:
     a. Deep clone originalData
     b. Apply tokenDiffs (colors)
     c. Apply transformDiffs (position, scale, opacity)
     d. Apply imageOverrides (embed base64)
     e. Remove deleted layers
     f. Apply visibility
     g. Cleanup (strip internal metadata)
  4. Send JSON to main process via IPC
  5. Main process shows native Save dialog
  6. Write to disk
```

### 11.2 Modification Order

```
  1. Canvas size (w, h)
  2. Color token diffs (by JSON path)
  3. Image asset overrides (replace asset.p)
  4. Layer deletions (reverse index order to keep paths valid)
  5. Layer visibility (set hd=true)
  6. Transform modifications (dx, dy, sx, sy, opacity on layer.ks)
  7. Cleanup (strip cl, remove markers)
```

---

## 12. Build & Distribution

### 12.1 Development

```bash
npm install
npm run dev        # Vite + Electron with hot reload
```

### 12.2 Production

```bash
npm run build      # Build React + bundle Electron
npm run package    # Produce .dmg / .exe / .AppImage
```

### 12.3 Offline Guarantee

```
BUNDLED:                    NOT FETCHED:
  ✓ React runtime             ✗ No CDN links
  ✓ lottie-web                ✗ No Google Fonts
  ✓ Framer Motion             ✗ No external APIs
  ✓ Lucide icons              ✗ No telemetry
  ✓ Inter font (woff2)        ✗ No license servers
  ✓ Electron Chromium
  ✓ TailwindCSS (compiled)

Works on air-gapped machines.
```

---

## 13. Implementation Phases

### Phase 1: Foundation + Design System (Week 1)
- Electron + Vite + React scaffold
- IPC bridge for file open/save
- Set up all CSS custom properties from §2.2-2.4
- Configure Tailwind theme extension with design tokens
- Install and configure Framer Motion, Lucide React
- Bundle Inter font locally
- Basic Lottie preview with lottie-react
- Timeline with animated play/pause button

### Phase 2: Engine (Week 2)
- Layer classifier
- Precomp flattener
- Design token extractor (colors, images, text)
- Sparse diff state model (Zustand store)
- Undo/redo

### Phase 3: Colors & Images Tabs (Week 3)
- Build reusable components: CategoryIcon, Badge, ColorSwatch, PillInput
- Animated TabSwitcher with sliding pill (Framer Motion layoutId)
- Colors tab with color token cards, hover highlighting, split/unlink
- Images tab with grid layout, replace interaction, success badges
- Canvas ↔ sidebar hover cascades with dimming effect

### Phase 4: Visual Assets Tab (Week 3-4)
- AssetCard component with expand/collapse animation
- VisibilityBar component with animated fill
- FilterChips component (All / Now / Edited) with live count updates
- Asset list with staggered entry animation
- Auto-seek on click for non-visible assets
- Search with filtered list animation

### Phase 5: Canvas Interaction (Week 4-5)
- Click-to-select with animated bounding box
- Hover highlight with dashed box
- Transform handles (8 points) with cursor states
- Drag-to-move with ghost outline + coordinate tooltip
- Drag-to-scale with aspect ratio lock
- Live sidebar input updates during drag

### Phase 6: Export & Polish (Week 5-6)
- Export pipeline with sparse diff application
- Animated bottom sheet dialog with stat boxes
- Keyboard shortcuts (⌘Z, ⌘S, Space, ⌘E)
- Recent files menu
- Empty state with floating animation
- Error handling and edge case coverage
- Test with 20+ real-world Lottie files
- Dark mode token preparation (future toggle)

---

## 14. Agent Prompt — What to Give Your AI Coding Tool

When you're ready to start building, feed your AI agent this prompt:

```
Role: You are a Senior Electron & React Developer with strong design sensibilities.

Goal: Create a local, offline-first Desktop Lottie Editor called "Designit Lottie Editor".

Architecture Overview:
- Electron app with Main Process (Node.js file I/O) and Renderer (React + Vite + TypeScript).
- IPC bridge via preload.ts exposes window.electronAPI with: openFile, saveFile, saveAs, exportFile.
- The React renderer NEVER imports fs or any Node.js module.
- All libraries bundled — zero CDN links, zero external API calls.

Tech Stack:
- Electron, React, Vite, TypeScript, TailwindCSS
- Framer Motion for all animations (springs, layout, AnimatePresence)
- Lucide React for icons (stroke-width: 1.75)
- Zustand for state management
- lottie-react for animation preview
- Custom Lottie parsing engine (standard JSON manipulation, no relottie)
- Inter font bundled locally (Inter-Variable.woff2)

Design System (CRITICAL — follow exactly):
- Color-coded asset types: Shape=blue (#2563EB), Image=purple (#7C3AED),
  Text=amber (#D97706). Each has a tint family: bg, light, medium, bold, text.
- Category icons: Lucide icon inside a 36×36 circle with tinted background.
- Animated tab switcher: segmented control with Framer Motion layoutId sliding pill.
- Card interactions: hover lifts 1px + shadow-sm, select adds blue ring + glow.
- All list entries use staggered enter animations (staggerChildren: 0.03).
- Export dialog: iOS-style bottom sheet, slides up with spring, backdrop blur.
- Play button: 38×38 circle, blue with glow shadow, scale pulse on click.
- Pill-shaped inputs and buttons throughout.
- Elevation hierarchy: inputs (shadow-xs) → cards (shadow-sm) → canvas (shadow-lg).
- Never use flat/plain borders alone — always combine with subtle shadow for depth.
- CSS custom properties for all tokens (colors, spacing, radii, shadows).
- Minimum spacing unit: 4px grid.

Animation Presets (Framer Motion):
- SPRING_SNAPPY: { type: "spring", stiffness: 400, damping: 30 }
- SPRING_BOUNCY: { type: "spring", stiffness: 300, damping: 20 }
- SPRING_GENTLE: { type: "spring", stiffness: 200, damping: 25 }
- Tab switch: AnimatePresence mode="wait", stagger cards 30ms
- Badge pop-in: scale 0→1 with SPRING_BOUNCY
- Card expand: height auto-animate, chevron rotates 180° with spring
- Dialog: translateY 100%→0% SPRING_SNAPPY, backdrop opacity 0→1

Core Engine Requirements:
1. CLASSIFIER: Categorize every Lottie layer as "visual" (ty=4 with fills, ty=2, ty=5),
   "structural" (ty=0 precomp, ty=3 null, ty=1 solid), or "invisible" (hd=true, td≠0, empty shapes).
2. FLATTENER: Recursively walk into precomps and extract visual layers into a flat list.
   Merge frame ranges at each nesting level. Skip structural/invisible layers.
3. TOKEN EXTRACTOR: Extract all color fills/strokes (including inside shape groups),
   image references, and text content as DesignToken objects with JSON paths.
4. MODIFIER: Apply user edits as a sparse diff on top of the original frozen data.
   Only changed properties are touched. Everything else passes through byte-identical.

UI Requirements:
- Three-tab sidebar: Colors (grouped by hex), Images (grid with replace), Assets (flat visual asset list)
- Tab switcher: animated segmented control with sliding pill background and color-coded badges
- Assets tab: circular type icons, visibility bar, expandable cards with inline transforms
- Assets tab filter chips: "All", "Now" (visible at current frame, updates live), "Edited"
- Auto-seek: clicking an asset not visible at current frame jumps timeline to its first visible frame
- Canvas: click-to-select with animated bounding box, hover-to-highlight with dimming
- Canvas: drag-to-move with ghost outline, corner-drag-to-scale with aspect ratio lock
- Timeline: animated play/pause button with glow, smooth scrubber with styled thumb
- Export: bottom sheet dialog with color-coded stat boxes, animated entry/exit
- Empty state: floating icon with subtle oscillation, staggered text fade-in

Keyboard Shortcuts:
- Space: play/pause
- ⌘/Ctrl+Z: undo
- ⌘/Ctrl+Shift+Z: redo
- ⌘/Ctrl+S: save
- ⌘/Ctrl+Shift+S: save as
- ⌘/Ctrl+E: export

Start with Phase 1: Electron + Vite + React scaffold with IPC bridge,
design system setup (all CSS tokens, Tailwind config, Framer Motion presets,
Lucide icons, bundled Inter font), and basic Lottie preview.
```

---

*This document is the single source of truth for the Designit Lottie Editor architecture and design system. Every component, token, animation, data flow, and edge case is defined here. Feed the relevant sections to your AI agent as you work through each phase.*
