# Phalak (फलक) — Your shop's marketing friend

Frontend-only, mobile-first marketing banner studio prototype for Indian shopkeepers. All data, voice input, and AI generation/validation stages are mocked locally with timers and persisted in `localStorage`.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Demo Controls

- **Mobile login:** Any valid 10-digit Indian mobile number starting with `6`, `7`, `8`, or `9`.
- **Demo OTP:** `1234` (supports switching between new customer → Business Setup and returning customer → Home).
- **Hidden Dev State Panel:** Append `?dev=1` to the URL (e.g. `/?dev=1` or `/home?dev=1`) and click **Dev States** to toggle all 12 UI states (`new customer`, `returning customer`, `empty gallery`, `generating`, `validating`, `correcting`, `success`, `generation failure`, `daily limit reached`, `API quota exceeded`, `free trial active`, `free trial expired`).
- **Languages & Theme:** Switch between English, हिन्दी, and मराठी, and toggle Light / Dark mode from Welcome, Home, or Profile.

## Folder Structure

- `src/components/` — Reusable UI primitives (`Button`, `Input`, `Select`, `Chip`, `Card`, `BannerArtwork`, `BannerCard`, `BottomNav`, `TopBar`, `Toast`, `BottomSheet`, `Modal`, `EmptyState`, `Skeleton`, `Stepper`, `DevPanel`, `PhoneShell`, `WhatsAppShareSheet`)
- `src/pages/` — All 9 application pages
- `src/store/` — React Context store with `localStorage` persistence
- `src/i18n/` — English / हिन्दी / मराठी translations
- `src/mock/` — Sample banners, seeded creations, marketing templates, upcoming festivals, and mock banner pair generator
- `src/utils/` — Image upload resizing and SVG-to-PNG banner export

## Milestone 2: Dynamic Professional Banner Engine
- Upgraded rendering architecture to a flexible, layer-based dynamic composition engine supporting multiple design families (Minimalist, Product-Focused, Offer-Focused, Festival-Specific, Editorial, Modern Commercial).
- Integrated content-aware visual hierarchy, collision prevention, professional colour systems with WCAG contrast checks, and robust fact validation.
- Verified across all 16 test presets (English, Hindi, Marathi) with successful rendering and 100% pass rates. Detailed report available in `MILESTONE_2_REPORT.md`.

## Milestone 3: Professional Visual Asset and Background Engine
- Implemented an intelligent visual asset selection and professional background generation engine under the mandatory zero-cost development policy (₹0 budget, zero paid APIs).
- Upgraded studio-lighting vignettes, subtle textures, drop shadows, and category-specific vector illustrations.
- Verified across all aspect ratios and test presets. Detailed report available in `MILESTONE_3_REPORT.md`.

## Milestones 4, 5 and 6: Professional Typography, Quality Inspection & Automatic Error Correction
- Upgraded typography engine with professional font registries supporting English, Hindi (`हिन्दी`), and Marathi (`मराठी`) with correct Devanagari character and matra shaping.
- Implemented a comprehensive quality inspection engine and bounded automated repair loops with re-render verification.
- Verified across all test presets with 100% pass rates. Detailed report available in `MILESTONE_4_5_6_REPORT.md`.

## Milestone 7: Final Engine Integration, Performance, Reliability & Free Resource Optimization
- Completed end-to-end integration of M1–M6 into a unified generation pipeline with optimized single-request Gemini contracts, LRU canvas caching, quota exhaustion handling, and reliable fallback generation.
- Optimized mobile memory and rendering performance under the mandatory zero-cost resource policy. Detailed report available in `MILESTONE_7_REPORT.md`.

## Milestone 8: Complete Commercial-Quality Acceptance Testing & Final Bug Fixing
- Completed comprehensive acceptance testing across expanded test datasets (clothing, grocery, restaurant, jewellery, mobile, beauty) in English, Hindi, and Marathi across all 3 aspect ratios.
- Verified factual accuracy, multilingual typography, quality inspection, automatic error correction, and fallback reliability. Detailed reports available in `MILESTONE_8_REPORT.md` and `PHALAK_BANNER_ENGINE_FINAL_REPORT.md`.

## Milestone 9: Gemini-Powered Photorealistic Visual Engine
- Implemented the Visual Provider Architecture and curating a professional Photographic Asset Registry for 12+ retail categories under the strict ₹0 zero-cost policy.
- Integrated intelligent fallback hierarchy prioritizing customer product uploads followed by category-matched photorealistic assets, studio lighting, and procedural canvas vignettes. Detailed report available in `MILESTONE_9_REPORT.md`.

## Milestone 10: Advanced AI Visual Composition and Professional Creative Design
- Implemented advanced composition strategies, artistic styles (luxury, minimalist, premium editorial, modern commercial, festival elegance), image-aware text placement, studio lighting, and contact shadows.
- Guaranteed meaningful creative diversity across variants while maintaining strict factual accuracy under the ₹0 zero-cost policy. Detailed report available in `MILESTONE_10_REPORT.md`.

## Phase 2: Complete Customer Experience and UI/UX Implementation
- Implemented the official Indian Modern brand theme, color system (`#E85D04` primary orange, `#FFF8F1` warm background), and Plus Jakarta Sans / Noto Sans Devanagari typography.
- Fully wired and implemented all 13 customer-facing screens (Landing, Language Selection, Login, Shop Setup, Home Dashboard, Create Banner, AI Processing, Banner Results, Banner Editor, My Gallery, My Shop, Plans & Usage, Settings & Help).
- Configured 5-item mobile bottom navigation with prominent central Create action and left desktop sidebar.
- Detailed reports available in `PHASE_2_UI_UX_IMPLEMENTATION_REPORT.md`, `PHASE_2_TEST_REPORT.md`, and `PHALAK_FINAL_UI_COMPLETION_REPORT.md`.






