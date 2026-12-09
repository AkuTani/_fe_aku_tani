---
name: AkuTani
description: A field instrument for matching crops to local climate — warm paper, hairline rules, and a ladder of measured greens.
colors:
  ink: "#0A0A0A"
  ink-hover: "#1B2A10"
  ink-body: "#1A1A1A"
  ink-botanical: "#1F2A24"
  paper: "#F7F7F5"
  paper-panel: "#FAFAF8"
  paper-dim: "#F7F7F2"
  canvas-app: "#F4F5F2"
  hairline: "#E7E8E0"
  hairline-cool: "#E5E7E1"
  olive: "#4B6B00"
  leaf: "#3F7D26"
  lime-olive: "#7C9C3C"
  forest: "#2E4A32"
  result-green: "#1F7A44"
  console-lime: "#8BD267"
  signal-lime: "#55FF00"
  lime-tint: "#E7F2D4"
  lime-wash: "#F3F8E8"
  amber: "#B7791F"
  clay: "#B3261E"
  clay-wash: "#FBE9E7"
  muted: "#6B6B6B"
  sage: "#6B746D"
  ash: "#8A928B"
typography:
  display-xl:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  display:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "46px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  caption:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "9px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.18em"
  metric:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "42px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.04em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "18px"
  3xl: "22px"
  4xl: "26px"
  full: "999px"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "96px"
  section-lg: "128px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
  button-primary-compact:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  button-secondary:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.full}"
    padding: "10px 20px"
  button-forest:
    backgroundColor: "{colors.forest}"
    textColor: "#ffffff"
    rounded: "{rounded.xl}"
    padding: "14px 24px"
  input-search:
    backgroundColor: "{colors.paper-dim}"
    textColor: "{colors.ink-botanical}"
    rounded: "{rounded.xl}"
    height: "48px"
    padding: "0 44px"
  card-plant:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink-botanical}"
    rounded: "{rounded.3xl}"
    padding: "20px"
  panel-console:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.2xl}"
    padding: "20px"
  chip-score-ok:
    backgroundColor: "{colors.lime-tint}"
    textColor: "{colors.olive}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  chip-score-low:
    backgroundColor: "{colors.clay-wash}"
    textColor: "{colors.clay}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  nav-item-active:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "6px 14px"
---

# Design System: AkuTani

## Overview

**Creative North Star: "The Grow Bench"**

AkuTani is presented as a bench where a crop is actually tested: a warm paper surface, a hairline-drawn card, a small monospaced annotation in the corner, and a live reading from BMKG. The interface borrows the grammar of a field instrument rather than the grammar of a farm brand. The photography is the only organic element; everything else is ruled, labelled, and measured.

The system runs on two materials. Paper — off-white, flat, ruled by one-pixel warm hairlines — carries explanation, browsing, and forms. Ink — a near-black panel with lime monospace values — carries anything that is live, structured, or machine-produced: the commodity shelf on the landing page, the BMKG response in registration, the telemetry tiles on the dashboard. Green never decorates. It encodes: olive for brand and labels, leaf for interaction, result green for a passing score, amber and clay for warnings and failures. There is no pastoral motif and no illustration: the plant photography supplies the life, and the layout supplies the measurement.

Density is compact and deliberately quiet. Type is small, tracking is tight on headlines and wide on labels, radii are generous, shadows are almost absent. The result reads as precise, legible on a mid-range phone, and honest about its data — the kind of interface that shows its sources instead of asking for trust.

**Key Characteristics:**
- Warm paper ground with white cards separated by one-pixel `#E7E8E0` hairlines, not shadows.
- Near-black pills for every primary action; green is reserved for labels, links, status, and data.
- Monospaced uppercase micro-labels (9–11px, 0.12–0.3em tracking) acting as instrument annotations.
- At most one near-black data panel per view, used to display live or structured readings.
- Full-radius pills for actions and chips; 18–22px cards; 24–28px framed panels.
- Real produce photography, cropped edge-to-edge into card headers, never illustration or gradient.

## Colors

A warm-paper neutral field, near-black ink, and a ladder of measured field greens — no gradients, no saturated brand floods. The source uses a few near-step variations of the greens (#4F6B1C, #435E19, #35561A) for small text on tinted grounds; treat those as tuning of Leaf Green and Field Olive, not as new brand colors.

### Primary

- **Near-Black Ink** (#0A0A0A): the action color. Fills primary buttons, the active navigation pill, and every dark data panel. It is the only color allowed to carry a primary call to action.
- **Field Olive** (#4B6B00): the brand accent on light surfaces. Used for inline links, icon glyphs inside tiles, "Lihat detail", and the score text inside lime chips.

### Secondary

- **Leaf Green** (#3F7D26): interaction green. Hover text on links, focus borders on form fields, GET method labels, eyebrow labels on technical sections.
- **Forest Shade** (#2E4A32): the deepest green, used as a secondary filled action in data surfaces ("Cari tanaman", category filter selected) and as category text on photo overlays.
- **Result Green** (#1F7A44): the passing value. Scores, "Telemetry BMKG Aktif", and green metric accents in the dashboard.
- **Lime Olive** (#7C9C3C): the annotation green on light. Scientific names in italics, section eyebrows, bullet dots, check glyphs.

### Tertiary

- **Console Lime** (#8BD267): values and status dots inside near-black panels only. Never on paper.
- **Signal Lime** (#55FF00): a single live marker on the dark auth console — the location pin and the current weather condition. Do not spread it to other panels.
- **Lime Tint** (#E7F2D4): the background of a passing chip or an icon tile on light.
- **Amber Signal** (#B7791F): a caution, a non-GET method, a marginal reading.
- **Clay Alert** (#B3261E) on **Clay Wash** (#FBE9E7): a failing score or an alert. The only red family in the system.

### Neutral

- **Warm Paper** (#F7F7F5): the page ground of marketing surfaces and the catalog footer.
- **Panel Paper** (#FAFAF8): framed sections and inset cards that sit on Warm Paper.
- **Dim Paper** (#F7F7F2): data strips inside white cards — the four-cell ideal-range grid.
- **Dashboard Canvas** (#F4F5F2): the app shell ground; white cards sit on it.
- **Hairline** (#E7E8E0): the universal 1px border on paper surfaces.
- **Cool Hairline** (#E5E7E1): the 1px border inside app surfaces.
- **Ink Body** (#1A1A1A): headings and paragraph text on paper.
- **Botanical Ink** (#1F2A24): text on plant-data cards — a near-black with a green cast.
- **Muted Graphite** (#6B6B6B): secondary paragraphs and descriptions.
- **Sage Muted** (#6B746D): descriptions on plant and catalog surfaces.
- **Ash Label** (#8A928B): meta labels, stat labels, disabled values.
- **Lime Wash** (#F3F8E8): the faintest hover and empty-state tint.

### Named Rules

**The Black Handle Rule.** Every primary action is a near-black pill (#0A0A0A, hover #1B2A10 on marketing surfaces, #262626 in app chrome) with white text. Brand greens never fill a primary button; they are ink for labels, links, and status.

**The One Dark Panel Rule.** At most one near-black panel per viewport, and only where live or structured data is shown. If a screen has two, one of them is wrong.

**The Signal Ladder Rule.** Green intensity tracks confidence: olive for brand and labels, lime olive for annotations, result green for a passing value, console lime only on ink, signal lime only for a live reading on the auth console, amber for caution, clay for failure. Never use a green to mean "danger" or a red to mean "brand".

## Typography

**Display Font:** Plus Jakarta Sans (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Plus Jakarta Sans — one family carries the whole product
**Label/Mono Font:** the platform monospace stack (ui-monospace, SF Mono, Menlo, Consolas)

**Character:** A geometric-humanist sans with slightly softened terminals, set tightly at display sizes and generously spaced in caps at label sizes. The pairing is the product's voice: a confident, plain-spoken headline followed by a small instrument read-out.

### Hierarchy

- **Display XL** (700, 56px, 0.95, -0.03em): the anatomy headline on the landing page, split across two lines with the second clause in a deeper green.
- **Display** (700, 46px desktop / 32px mobile, 1.1, -0.025em): the hero headline. Max width 760px, two lines.
- **Headline** (700, 34px desktop / 26px mobile, 1.15, -0.02em): section headings; sentence case, one clause, never more than two lines.
- **Title** (600, 20px, 1.3, -0.01em): card titles, dashboard section headers, dialog titles.
- **Body** (400, 14px, 1.65): descriptions. Secondary body drops to 12–13px and Muted Graphite; marketing paragraphs cap near 60ch, FAQ answers at 720px.
- **Caption** (400–600, 12px, 1.6): form labels, helper text, table cells, chip text.
- **Label** (500, 9–11px, uppercase, 0.12–0.3em): monospace metadata — "KATALOG TANAMAN", "INTEGRASI DATA CUACA BMKG", "ADM4: 35.79.02.2001", step numbers, timestamps, API paths.
- **Metric** (600, 42px, 1, -0.04em): a single live reading — temperature on the dashboard. Digits are the subject; never place two metrics of this size side by side.

### Named Rules

**The Instrument Label Rule.** Any text in monospace, uppercase, and wide-tracked is metadata and must carry real metadata — a source, a region code, a step index, an update time. Never use the instrument label for prose, slogans, or decorative filler.

**The Tight Display Rule.** Headlines are 700 weight with letter-spacing between -0.02em and -0.04em and line-height at or below 1.15. If a headline needs a third line, shorten the copy rather than loosening the tracking.

**The Root Type Rule.** Type is set once on the root element by the loaded font class. The theme's `--font-sans` token still points at an unused `--font-poppins`, so do not apply `font-sans` utilities to new elements; inherit the root family instead.

## Layout

Marketing pages run on a 1120px container (`max-w-[1120px]`) with 20px gutters on mobile and 32px from `sm` up, and a vertical rhythm of 96px per section, 128px on desktop (`py-24 sm:py-32`). The hero breaks the rhythm: full viewport height minus the 64px header, centered content, and a 960px dark shelf card that anchors the fold.

Content is set in shallow, asymmetric two-column grids — roughly 1.05fr / 0.95fr — where the copy column leads and the evidence column (specimen card, data-source stack) follows. The FAQ narrows to 860px and the closing banner to 960px, so the eye contracts as the page ends.

App surfaces use a wider 1320px shell with 16–32px padding and a compact 6–8px card gap rhythm. The dashboard opens with a 0.72fr / 1fr split (location card beside telemetry), then a 1fr / 320–390px split (recommendations beside the assistant). The catalog uses `max-w-7xl` and a 1/2/3/4-column card grid at base / sm / lg / xl.

Density is high on purpose: 16–24px card padding, 12–16px between related blocks, 4–8px inside chips. Mobile collapses the four-step flow into a snap-scrolling horizontal rail with 80vw cards; at `lg` the same rail pins and scrubs horizontally as the page scrolls. Navigation links disappear below `lg`, leaving the logo, the pill switcher, and one action.

### Named Rules

**The Two Widths Rule.** Marketing is 1120px; product is 1320px; reading surfaces are 860px. Do not invent a fourth content width for a new page.

**The Rail Rule.** Sequences of four or more items scroll horizontally with snap points on touch, and may pin-scroll at `lg`. Never wrap a process into a grid of unequal cards.

## Elevation & Depth

This system is flat. Separation comes from a 1px warm hairline and a one-step tonal shift (Warm Paper → white card → Dim Paper inset), not from shadow. The resting shadow is barely perceptible — `0 1px 2px rgba(31,42,36,0.04)` — and exists only to keep a white card from dissolving into white. Depth as emphasis is reserved for interaction: a hovered card lifts 2px and takes `0 12px 28px rgba(31,42,36,0.08)`.

Near-black panels are flat too. Their depth is contrast, not blur: an ink panel sits directly on paper with no shadow and no gradient, and content inside is separated by `border-white/10` hairlines and `#111111` insets.

### Shadow Vocabulary

- **rest** (`box-shadow: 0 1px 2px rgba(31,42,36,0.04)`): every white card on paper or canvas. Default state only.
- **lift** (`box-shadow: 0 12px 28px rgba(31,42,36,0.08)`): hover on a clickable card, paired with `translateY(-2px)`.
- **lift-sm** (`box-shadow: 0 8px 20px rgba(20,40,25,0.06)`): hover on small recommendation tiles.
- **nav** (`box-shadow: 0 1px 2px rgba(0,0,0,0.03)`): the floating navigation pill.

### Named Rules

**The Hairline First Rule.** If two surfaces need separating, reach for a 1px `#E7E8E0` border before a shadow. A shadow that is visible at rest is wrong.

**The Lift-Only-On-Hover Rule.** Motion and shadow appear as a response to pointer or focus, never as permanent decoration. Dark panels never lift.

## Shapes

The form language is "instrument hardware": full-radius pills for anything you press, softly rounded rectangles for anything that holds content, hairline strokes everywhere.

Pills (999px) cover primary and secondary buttons, chips, filters, badges, score tags, avatars, the navigation switcher, and the hero badge. Cards take 18px (`rounded-2xl`) for compact data cards, 22px (`rounded-3xl`) for plant cards and detail panels, and 24–28px for large framed compositions such as the auth panel and the anatomy frame. Icon tiles take 10–14px; inputs and search fields take 14px; stat strips inside cards take 14–18px.

Photography is always clipped to the card's radius and bleeds to the top and side edges, with the body padding starting below it. Dividers are 1px and never thicker than 10% white on ink. Dashed 1px `#DCEAC0` outlines appear only for empty or "not found" states. No cut corners, no double borders, no blobs except a single oversized `#F1F7E4` circle that bleeds off one corner of the plant-detail analysis card.

### Named Rules

**The Pill-For-Press Rule.** Anything clickable that is not a card or a text link is a full-radius pill. Squares are for icon tiles only.

**The One-Stroke Rule.** A surface has exactly one border, 1px. Never stack a border and a ring at rest, and never use a 2px stroke for decoration.

## Components

### Buttons

- **Shape:** full-radius pill (`999px`); the forest search action is the one 14px rectangle.
- **Primary:** near-black `#0A0A0A`, white text, 12px/600, padding 12px 24px on marketing and 8px 16px in app chrome. On marketing, hover shifts the fill to `#1B2A10` — a green-black, so the brand appears only on interaction; app chrome hovers to `#262626`.
- **Secondary:** white fill, 1px `#D8D8D2` border, `#1A1A1A` text. Hover moves the border to `#B9C9A6` and the text to `#3F7D26`.
- **Forest:** `#2E4A32` fill, white text, 14px radius, 14px 24px padding. Used for "Cari tanaman" submit and category selection — a data-surface action, not a marketing CTA.
- **Disabled:** 40% opacity, `cursor-not-allowed`, no color shift.
- **Focus:** 2px offset outline in `#3F7D26` (or a 2px ring at 15% opacity on inputs).

### Chips

- **Style:** 999px radius, 10–11px text, 4px 10px padding. Score chips are Lime Tint with Field Olive text; low scores are Clay Wash with Clay text; ideal-range chips are white with a hairline and Muted Graphite text, with the temperature chip tinted green.
- **State:** selected filters fill Forest Shade with white text; unselected stay white with a hairline and turn `#CFE3AE` on hover. Category badges over photography are white at 92% opacity with `#2E4A32` text.

### Cards / Containers

- **Corner Style:** 18px compact, 22px plant/data, 24–28px framed.
- **Background:** white on paper; `#FAFAF8` for nested or framed panels; `#0A0A0A` for data panels.
- **Shadow Strategy:** resting hairline shadow only (see Elevation).
- **Border:** 1px `#E7E8E0` (`#E5E7E1` in app surfaces).
- **Internal Padding:** 20px mobile, 24px desktop; framed composition 24–48px.
- **Photography:** 160–192px tall header, `object-cover`, `#EBF4D3` placeholder tint, 3% scale on group hover.

### Inputs / Fields

- **Style:** 40–48px tall, 10–14px radius, white or `#FBFBFB` fill, 1px `#E4E4E4`–`#E7E8E0` border, 13–14px text.
- **Focus:** border shifts to `#3F7D26` (auth) or `#1B1B1B` (profile) with a 2px ring at 5–15% opacity; the search field sits on `#F4F7EC` and rings in `#7C9C3C`.
- **Search:** 44px left icon inset, placeholder in `#9AA29B`, a 28px clear button appears only when there is a value.
- **Error / Disabled:** error text in Clay with a 1px Clay border; read-only fields use `#F6F6F6` fill, Sage text, and no ring.

### Navigation

- **Marketing:** sticky 64px header, `#F7F7F5/90` with backdrop blur and a 1px `black/5` bottom border. Wordmark at 15px/700, links at 12px in the cool gray-600 tone, hover to `#3F7D26`; the "Daftar" action is a compact near-black pill. Links hide below `lg`.
- **App:** sticky 64px white header in a three-track grid — wordmark left, a floating pill switcher centered, session actions right. The switcher is a white pill with a hairline border and 4px padding; the active item fills near-black, inactive items are 11–12px `#5E5E5E` that tint to `#F4F4F2` on hover. Icons lead, labels hide below `sm`.
- **Footer:** 1px top hairline, 10–11px Ash text, and the identity line "IKLIM · TANAMAN · PRESISI" in mono with 0.14–0.24em tracking.

### Signature Component: The Instrument Panel

The dark shelf is the product's signature object: a near-black `#0A0A0A` rectangle, 18px radius, 20–28px padding, white text. A mono eyebrow in Console Lime names the dataset; a 9px counter sits in a hairline-bordered pill on the right; the contents are `#111111` cards with `border-white/10` and one line of small-print provenance at the bottom. The same anatomy appears three times — the hero commodity rail, the BMKG JSON console in registration, and the weather telemetry card — and it should always show a source and a status, never an advertisement.

### Signature Component: The Specimen Card

The "Meja Uji Tumbuh" card is the most literal expression of the North Star: a white 26px-radius card with a botanical line drawing of a plant on a bench, two analog dials (arc = requirement, needle = current reading), a readout row, a row of three selectable crop chips, and a legend. Its type is deliberately instrument-like — 9px uppercase headers, monospace values, 8px status dots — and its reasoning is visible: every reading is labeled, every chip shows its ideal range. New work may reuse the anatomy of this card (drawing + readout + chips + legend) for any "compare requirement to measurement" moment.

## Do's and Don'ts

### Do:

- **Do** make the primary action a near-black pill (#0A0A0A, hover #1B2A10) with white 12px/600 text.
- **Do** place a monospaced uppercase label above every block of data, at 9–11px with 0.14–0.3em tracking, and let it state a real source, code, or index.
- **Do** separate white cards with a 1px `#E7E8E0` hairline on Warm Paper before reaching for any shadow.
- **Do** use real produce photography, `object-cover`, clipped to the card radius, with a `#EBF4D3` tint behind it.
- **Do** keep the measured rhythm: 1120px marketing container, 96/128px section padding, 16–24px card padding.
- **Do** show provenance wherever a number appears — "BMKG", the adm4 code, the update time, or "contoh data" when the data is illustrative.
- **Do** round every pressable chip, filter, badge, and action to 999px.

### Don't:

- **Don't** fill a primary button with olive, lime, or result green. Only Forest Shade (#2E4A32) may fill a green action, and only for search or selection inside data surfaces.
- **Don't** introduce gradients, glassmorphism, colored glows, or decorative blur; the hero's monochrome ribbon is the only atmospheric layer allowed.
- **Don't** put two near-black panels in one viewport, and don't use an ink panel for anything other than live or structured data.
- **Don't** use more than one 42px metric per screen group, and don't set display type above 56px.
- **Don't** use the monospace stack for headlines, buttons, or body copy — it is an annotation voice only.
- **Don't** exceed 24px for an icon in body content — 12–20px is the working range — or go thicker than a 1.9 stroke; icon-led tiles stay 36–44px square with 10–14px radius.
- **Don't** separate surfaces with a 2px border, a double border, or a visible resting shadow.
