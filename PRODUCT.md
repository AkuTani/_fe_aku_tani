# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Inferred from repository copy and flows — not confirmed by the user (the init interview probe was dismissed):

- Primary: Indonesian farmers and land managers ("petani dan pengelola lahan") deciding which commodity to plant this season on a specific plot, in the language of their village and season. The register/login metadata calls the app a "portal petani".
- They may arrive on a phone from a search or shared link, then register with a full address down to desa/kelurahan so the app can resolve a BMKG ADM4 region code.
- Whether the product is used by extension workers, students, or the team itself is undecided and must not be assumed in future copy.

## Product Purpose

AkuTani tells a grower whether a crop is worth planting on their land now, before the season starts. It combines local BMKG weather for the user's village-level region code with structured agronomic requirements of each commodity, then produces a suitability score, per-parameter reasons, and a short forecast. A second capability detects pests from a leaf photo and records scan history. Success means a grower can move from address to a clear plant/no-plant decision quickly and honestly, including when data is missing.

## Positioning

Location-specific agronomic matching rather than regional averages: weather is read from BMKG forecast slots keyed to the ADM4 village code, and each plant profile is verified or sourced — scientific and local names through GBIF, temperature/pH/rainfall/cycle through FAO ECOCROP, with planting months assisted by AI and recorded in `source_refs` (explicitly not yet human-verified). Plant profiles can be resolved and added from a search, so the catalog can grow with what users ask for. Pest scanning uses YOLO11n over 12 AgroPest-12 fauna classes, mapped to a pest catalog with deterministic fallbacks and AI-assisted advice. (Mechanism claims are drawn from repository copy and FAQ; user confirmation was unavailable.)

## Operating Context

- Indonesian language (`lang="id"`, locale `id_ID`), public site at `https://www.akutani.web.id`.
- Stack: Next.js 16 App Router, React 19, Tailwind CSS v4, shadcn/Base UI components, GSAP/Motion and Three.js for landing motion. Route handlers under `app/api/*` proxy to a separate backend (NestJS per `.env.example`) via `API_BASE_URL`, with cookie-based session auth.
- Main routes: `/` public landing with chapters Meja Uji Tumbuh, Iklim Lokal, Pindai Hama, Cara Kerja, FAQ; `/arsitektur` pipeline explainer (noindex); `/register` and `/login`; `/home` dashboard (location card, BMKG telemetry, top suitability-ranked commodities, AkuTani assistant chat); `/tanaman` catalog with search; `/tanaman/[slug]` plant detail with suitability and 3-day forecast; `/pindai` photo-based pest scan; `/riwayat` scan history; `/profil` account, location/address, password, logout; `/bibit` redirects to `/tanaman`.
- Core user flow: register with username, email, password, and address down to village → login → dashboard reads weather for the stored `adm4` → browse/search catalog → inspect match score and reasons → optionally scan a leaf photo and review history.
- `meja-uji-tumbuh/` holds a standalone prototype/sketch of the "Meja Uji Tumbuh" interactive section with its own build, shots, and React island pieces.

## Capabilities and Constraints

- Auth and account: register/login/logout/session through `/api/auth/*`, profile read/update and password change, region lookup through `/api/wilayah`, all proxied to the backend.
- Weather: nearest BMKG forecast slot for the user's ADM4 code yields temperature, humidity, wind, rain, pressure, cloud cover, description, and location names.
- Suitability: backend `/plants/{id}/suitability` and `/plants/{id}/suitability/forecast?days=3` return checks grouped by weather and season with statuses pass/warn/fail/skipped, plus confidence and warnings. Client-side scoring weights temperature 30, humidity 25, rain 20, wind 15, light 10, month 10; empty parameters are marked limited rather than guessed.
- Plant catalog: `/plants` plus `POST /plants/resolve` to add a searched commodity; plant fields include temperature and humidity ranges, wind max, rain tolerance, water need, light need, suitable months, soil notes, photo, source (`AI` | `CURATED` | `GROUNDED`), citations/`source_refs`, and `verified`.
- Pest scan: photos are compressed on-device (`lib/image-compress.ts`) before upload; inference returns boxes, class, and confidence for 12 classes (Ulat, Kumbang moncong, Ngengat, Belalang, Siput bercangkang, Siput tanpa cangkang, Semut, Kumbang, Cocopet, Lebah, Cacing tanah, Tawon). Published model metrics in landing copy: mAP50 75,1%, precision 77,7%, recall 74,8%. Results are explicitly provisional and not a final diagnosis; the UI shows a disclaimer directing verification with a penyuluh pertanian before action, especially pesticides.
- Assistant: `sendChat` posts to the backend chat endpoint; a preview fallback message exists in the code when unconnected.
- Some demo content remains in code (`lib/plants.ts` `demoPlants`, landing specimen data such as Weather sample 31°C / 78% RH) and some UI strings still hardcode sample locations (e.g. "Desa Punten", 18°C / 74% RH in the catalog header). Whether production data behind the proxy is live or staged was not confirmed.
- No benchmark, user count, pricing, testimonial, or adoption claim is evidenced in the repository; do not invent them.

## Brand Commitments

- Product name: AkuTani (occasionally written "Aku Tani" in page metadata).
- Existing logo assets: `public/logo.png`, `public/logo-wordmark.png`, favicon and app icons, `public/og-image.png`.
- Voice: plain, direct Indonesian addressed to the grower ("lahanmu", "Anda"), honest about uncertainty (limited data, provisional scan results, not a final diagnosis).
- Registered domain `akutani.web.id`.

## Evidence on Hand

- Working Next.js codebase implementing the routes and API client above.
- `public/` brand and plant image assets; `meja-uji-tumbuh/` standalone prototype with exported SVGs/PNGs and `shots/`.
- Landing content constants in `components/landing/landing-content.ts`, including the 12 pest classes and model metrics.
- Absent: real user testimonials, case studies, press, adoption numbers, human-verified agronomic review records, and field-test results for the pest model.

## Product Principles

Derived from the repository (not explicitly confirmed by the user):

1. Location-specific truth over regional averages: every recommendation is anchored to the grower's actual village-level climate.
2. Answer the planting question plainly: show score, reasons, and a short forecast rather than raw weather data alone.
3. Mark uncertainty instead of guessing: missing parameters and provisional model outputs are labeled, not hidden.
4. Grow the catalog with real demand: commodities users search for become structured, sourced profiles.
5. Farmer-first Indonesian: short sentences, local terms (desa, kecamatan, penyuluh), actions safe to take in the field.

## Open Decisions

- Primary audience and whether this is a production service or academic/capstone project.
- Evidence status of catalog scores and weather behind the proxy (live backend vs demo data).
- Which surfaces are the priority for upcoming design work.
