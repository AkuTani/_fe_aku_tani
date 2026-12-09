# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Smallholder farmers and land owners in Indonesia deciding what to plant this season — a garden plot, sawah, or small kebun. They arrive on a phone, often on a slow connection, with limited digital literacy, and they read Indonesian. Their question is concrete: will this commodity work on my land, now, before I spend a season on it?

AkuTani is currently an academic/capstone project: it is built and evaluated as coursework, not yet a service with a real farmer user base.

## Product Purpose

AkuTani matches a farmer's local climate with the agronomic requirements of a commodity and returns a suitability score with the parameters behind it. It pulls current weather and forecast for the farmer's own village from BMKG, compares it against the crop's temperature, humidity, wind, rainfall, and planting-month ranges, and shows the result as a percentage plus a per-parameter breakdown.

Success means a farmer can check a commodity in a few minutes at registration-to-result speed and decide whether to plant it this season.

## Positioning

Matching is anchored to the farmer's own administrative village (BMKG ADM4 code), not to a province or national average, and it is paired with a plant-profile catalog that grows from what farmers actually search: each new commodity search adds a structured, validated profile. A generic weather app has the forecast but no agronomic ranges; a crop database has the ranges but no village-level forecast. Neither can truthfully copy the combination or the self-expanding profile base.

## Operating Context

- Registration collects username, email, password, and an address taken down to province → regency → district → village, because BMKG forecasts are keyed to ADM4 region codes. Address completeness directly determines forecast precision.
- After login the farmer lands on a dashboard scoped to their saved location: current weather telemetry, indicative commodity recommendations, and a small assistant that explains the top score and how the BMKG data is used.
- A catalog and commodity search let the farmer look up a crop by name or variety and open its requirements page.
- A separate architecture page explains the pipeline, APIs, and technology for evaluators and technically curious readers.
- The interface language is Indonesian throughout (`lang="id"`).

## Capabilities and Constraints

- **Weather:** live BMKG open API, proxied server-side (`/api/proxy`), returning temperature, relative humidity, wind, rainfall, pressure, cloud cover, and description, in 3-hour forecast slots.
- **Plant profiles:** AI-extracted from internet literature into structured agronomic fields (temperature and humidity ranges, wind maximum, rain tolerance, water and light needs, suitable months, soil notes), each marked `AI` or `CURATED` and carrying a `verified` flag. User searches can add new profiles, so the catalog expands with use.
- **Matching:** parameters are compared against the crop's optimal ranges and weighted into a percentage score.
- **Auth:** cookie session (`akutani_token`); `/home` and `/profil` redirect to `/login` without it.
- **Curated display data:** the dashboard's four featured recommendations and their scores (Kentang Granola, Stroberi Mencir, Wortel Berastagi, Kubis Hijau) and the `24 komoditas` figure are hand-curated indicative data, not model output. The static plant detail pages use demo profiles. These must never be presented as live AI results.
- **Stack constraint:** Next.js App Router (Next 16), React 19, Tailwind 4, shadcn/Base UI, GSAP/Motion, three.js. Deployment target: `https://www.akutani.web.id`.
- **Undecided:** monetization, regional scope beyond Indonesia, and whether the catalog's verification workflow is manual or automated.

## Brand Commitments

- Name: **AkuTani** (domain `akutani.web.id`), Indonesian-language product.
- The BMKG integration is a real product claim, not decoration: weather copy must stay tied to actual BMKG data.
- Existing logo, wordmark, favicon, apple-touch icon, and social preview assets in `public/`.
- Footer identity line: "Iklim · Tanaman · Presisi".
- Design output is written in Indonesian: critique findings, recommendations, and `DESIGN.md` prose. Canonical section headings and format vocabulary stay English (`## Overview`, `## Colors`), and technical terms (`ADM4`, `aria-live`, contrast, P1/P2) are not translated.

## Evidence on Hand

- A working BMKG weather integration and a real NestJS backend with user accounts and plant profiles.
- Landing copy, FAQ answers, and an architecture section that already state the mechanism accurately.
- Curated demo data in `lib/home-recommendations.ts` and `lib/plants.ts`; it is illustrative and must stay labelled as such.
- No real farmer testimonials, customer logos, usage statistics, benchmarks, press coverage, pricing, or production metrics exist. As an academic project, future work must not fabricate any of these.

## Product Principles

1. **Answer one question.** Every screen serves "is this crop viable on my land now?" — not general agronomy education for its own sake.
2. **Local beats average.** Decisions come from the farmer's own village-level forecast; never substitute regional or national averages for it.
3. **Show the reasoning.** A score alone is not trustworthy; the parameters that passed and failed are part of the answer.
4. **Grow with the farmer's questions.** Every searched commodity should become a usable, structured profile.
5. **Be honest about provenance.** Live BMKG data, AI-extracted profiles, and curated demo figures are distinct and must be labelled as what they are.
