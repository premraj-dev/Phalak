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
