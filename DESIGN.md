---
name: Emerald Solutions Design System
description: Reliable water access through scientific precision and authentic hardware
colors:
  aquifer-viridian: "#059669"
  subsurface-forest: "#064e3b"
  viridian-light: "#10b981"
  viridian-subtle: "#ecfdf5"
  deep-well-azure: "#0284c7"
  aquifer-trench: "#0369a1"
  azure-light: "#38bdf8"
  azure-subtle: "#f0f9ff"
  obsidian-slate: "#0f172a"
  deep-slate: "#1e293b"
  lithic-grey: "#64748b"
  strata-border: "#e2e8f0"
  alluvial-canvas: "#f8fafc"
  clean-wellhead: "#ffffff"
  voltage-trip-red: "#dc2626"
  solar-amber: "#d97706"
typography:
  display:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.05em"
rounded:
  sm: "6px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
  4xl: "80px"
components:
  button-primary:
    backgroundColor: "{colors.aquifer-viridian}"
    textColor: "{colors.clean-wellhead}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "14px 28px"
  button-primary-hover:
    backgroundColor: "{colors.subsurface-forest}"
  button-whatsapp:
    backgroundColor: "#16a34a"
    textColor: "{colors.clean-wellhead}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "14px 24px"
  card-surface:
    backgroundColor: "{colors.clean-wellhead}"
    textColor: "{colors.obsidian-slate}"
    rounded: "{rounded.xl}"
    padding: "24px 32px"
  input-field:
    backgroundColor: "{colors.clean-wellhead}"
    textColor: "{colors.obsidian-slate}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
---

# Design System: Emerald Solutions

## Overview

**Creative North Star: "The Hydrogeological Precision"**

Emerald Solutions' visual system translates subterranean geophysical science into clean, tangible digital clarity. Water infrastructure in Nigeria is an essential high-stakes investment: a failed borehole wastes millions of naira, while bad wiring burns pumps underwater. Therefore, the visual tone rejects decorative, generic AI tropes—there are no psychedelic purple gradients, no fake glowing halos, and no disingenuous stock models.

Instead, the interface breathes with the authority of a field engineer's field book: crisp typography, high typographic contrast, authentic photography of genuine equipment (pure copper MART Turkey cables, 220V digital monitors, and heavy-duty wellheads), and generous breathing room. The aesthetic bridges scientific certainty (geophysical resistivity mapping) with life-giving clarity (pure, reliable drinking water).

**Key Characteristics:**
- **Authoritative & Field-Grade**: Utilitarian clarity, precise data indicators, and tactile cards.
- **Genuine & Grounded**: Real imagery of actual equipment and certified credentials from Barracks Junction, Ilese.
- **Frictionless Handoff**: Immediate direct conversion points routing into structured WhatsApp consultations with Consultant Olaoye Damilola.

---

## Colors

The palette draws directly from the geological and hydrological reality of groundwater engineering: subterranean rock strata, deep aquifers, and high-voltage electrical safety.

### Primary
- **Aquifer Viridian** (`#059669`): The primary signifier of brand trust, successful water discovery, verified credentials, and primary call-to-actions.
- **Subsurface Forest** (`#064e3b`): Deep grounding shade used for header gradients, footer boundaries, and button hover states.
- **Viridian Subtle** (`#ecfdf5`): Light mint wash used for success states, badge backings, and feature highlights.

### Secondary
- **Deep Well Azure** (`#0284c7`): The hydrological secondary, representing water treatment, continuous flow, and filtration technologies.
- **Aquifer Trench** (`#0369a1`): High-contrast azure used for technical metadata, secondary interactive tabs, and links.
- **Azure Subtle** (`#f0f9ff`): Refreshing surface wash for water analysis tables and estimator panels.

### Neutral
- **Obsidian Slate** (`#0f172a`): High-contrast foundation for primary headings, hero text, and dark theme command panels.
- **Deep Slate** (`#1e293b`): Body text on light backgrounds and card borders on dark surfaces.
- **Lithic Grey** (`#64748b`): Technical captions, form input hints, and secondary meta values.
- **Strata Border** (`#e2e8f0`): Crisp, subtle perimeter definition for cards and sections.
- **Alluvial Canvas** (`#f8fafc`): Cool, low-glare off-white background ensuring comfortable extended reading.
- **Clean Wellhead** (`#ffffff`): Pure white reserved for elevated cards, modal panels, and input surfaces.

### Accents
- **Voltage Trip Red** (`#dc2626`): Reserved strictly for the 220V digital voltage monitor display, dry-well warnings, and form validation error states.
- **Solar Insolation Amber** (`#d97706`): Used for off-grid solar water pumping badges and physical workshop pinpoints.

### Named Rules
**The Solid Contrast Rule.** Text colors must remain solid, crisp, and meet a minimum 4.5:1 WCAG AA contrast ratio. Decorative gradient text (`background-clip: text`) is prohibited on body copy and metrics.
**The 10% Viridian Rule.** The primary accent (`Aquifer Viridian`) is reserved for high-intent actions, trust certifications, and active toggles; it never occupies more than 10% of any given viewport to maintain its punch.

---

## Typography

**Display Font:** `Outfit`, sans-serif (Fallback: `system-ui, -apple-system, sans-serif`)  
**Body Font:** `Plus Jakarta Sans`, sans-serif (Fallback: `system-ui, -apple-system, sans-serif`)  

**Character:** `Outfit` provides geometric weight and contemporary engineering confidence for headlines, while `Plus Jakarta Sans` delivers impeccable optical legibility across dense specification tables, equipment lists, and mobile form inputs.

### Hierarchy
- **Display** (800 Extrabold, `3.75rem` / `60px`, `1.12` line-height, `-0.025em` tracking): Used strictly for the hero title. Commands immediate attention with solid contrast.
- **Headline** (700 Bold, `2.25rem` / `36px`, `1.2` line-height, `-0.02em` tracking): Primary section titles (`Our Services`, `Smart Water Project Estimator`).
- **Title** (700 Bold, `1.25rem` / `20px`, `1.3` line-height): Component and card titles, product names, and pricing tier headers.
- **Body** (400 Regular, `1rem` / `16px`, `1.6` line-height): Explanatory paragraphs, service descriptions, and customer guidance. Max line length constrained to `65–75ch`.
- **Label** (700 Bold, `0.75rem` / `12px`, `0.05em` tracking, Uppercase): Category tags, form field labels, and verification pill badges.

### Named Rules
**The Hierarchy Preservation Rule.** Never place consecutive headings without at least a 1.25× size step. Body text must never drop below 14px on mobile devices.

---

## Layout

- **Spatial Container**: Maximum width capped at `1280px` (`max-w-7xl`), centered with responsive horizontal padding (`px-4 sm:px-6 lg:px-8`).
- **Grid Architecture**: 12-column responsive layout adapting seamlessly:
  - Mobile (`< 640px`): 1 column (vertical stack).
  - Tablet (`640px – 1024px`): 2 columns.
  - Desktop (`> 1024px`): 3 columns for equipment grids; 7/5 split for Hero and Consultation sections.
- **Spacing Scale**: Strict multiples of 4px (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`, `80px`). Major sections separated by `80px` (`py-20`).

---

## Elevation & Depth

Emerald Solutions adheres to a **"Lifted on Response"** philosophy. Surfaces are quiet, flat, and grounded at rest, lifting tactically when the user engages.

### Shadow Vocabulary
- **Resting Card**: `box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.05)` — minimal border-supported separation.
- **Hover Lift**: `box-shadow: 0 20px 25px -5px rgba(5, 150, 105, 0.12), 0 8px 10px -6px rgba(2, 132, 199, 0.08); transform: translateY(-5px);` — responsive tactile feedback on interactive cards.
- **Floating Controls**: `box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25)` — WhatsApp bubble and Lightbox modal.

### Named Rules
**The Grounded Rest Rule.** Surfaces resting in static state do not emit colored glows or heavy dark drop-shadows. Shadows are dynamic feedback mechanisms that appear only on hover, focus, or modal elevation.

---

## Shapes

- **Border Radii**:
  - `sm` (`6px`): Small badges and form controls.
  - `md` (`12px`): Buttons, inputs, and tab toggles.
  - `lg` (`16px`): Sub-feature blocks and image containers.
  - `xl` (`24px`): Primary service cards and estimator panels.
  - `full` (`9999px`): Status pills and floating action buttons.
- **Form Language**: Generous rounding (`16px` to `24px`) reminiscent of polished hydraulic piping and rounded casing sections, balanced with razor-crisp 1px perimeter borders (`#e2e8f0`).

---

## Components

### Buttons
- **Shape**: Rounded rectangle (`12px` radius).
- **Primary Action (Survey/Consultation)**: Background `{colors.aquifer-viridian}`, text pure white, bold 14px. On hover: shifts to `{colors.subsurface-forest}` with `translateY(-2px)`.
- **WhatsApp Direct**: Background `#16a34a`, text white, accompanied by official WhatsApp SVG icon.
- **Secondary / Spec Actions**: Clean slate background with 1px border (`#cbd5e1`), dark text, turning emerald on hover.

### Cards / Containers
- **Resting**: Crisp white (`#ffffff`) background, 1px solid border (`#e2e8f0`), `24px` radius, internal padding `24px` to `32px`.
- **Equipment Showcase Cards**: Overflow-hidden top image bay (aspect ratio 16:10) with zoom transition on hover (`scale-105`), category pill overlay, and dedicated direct-order CTA footer.

### Form Inputs & Fields
- **Architecture**: Strict compliance with `validate-input-after-interaction`.
- **Hints**: Explicit format helper text placed directly above inputs (`.hint`), ensuring mobile keyboards and autofill prompts do not obscure instructions.
- **Validation**: Neutral at rest; shifts to `{colors.voltage-trip-red}` background (`#fef2f2`) and reveals `.error-msg` only after the user blurs an invalid field (`:user-invalid`). Valid inputs show a clean green border (`:user-valid`).

### Interactive Estimator Panel
- **Sizing Controls**: Discrete property selection buttons, interactive fluid range slider (`50 ft – 350 ft`), and live specification readout.
- **Action Footers**: Pre-formats full technical engineering parameters into a pre-filled WhatsApp link with a single click.

---

## Do's and Don'ts

### Do:
- **Do** show authentic equipment photography (MART Turkey cables, 220V digital monitors, So-Safe filters) from the Ilese workshop.
- **Do** preserve the lead consultant's direct accreditation: **Engr. Olaoye Damilola** (`09013834725`).
- **Do** use `:user-invalid` and `:user-valid` pseudo-classes to defer form validation errors until the user blurs or submits.
- **Do** ensure all call-to-actions directly empower the user to get an immediate WhatsApp or phone response.

### Don't:
- **Don't** use decorative gradient text (`background-clip: text`) on body text, metrics, or headings.
- **Don't** use fake, decorative pulsing dots on non-live content; reserve pulse effects for actual real-time status indicators.
- **Don't** invent generic AI-generated 3D render placeholders when real photos of borehole drilling and pumps are available.
- **Don't** nest cards inside cards, creating visual clutter and cramped padding.
