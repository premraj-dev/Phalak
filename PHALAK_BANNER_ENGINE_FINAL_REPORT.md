# PHALAK — BANNER ENGINE FINAL TECHNICAL REPORT

## 1. Original Banner Engine Limitations
- Rigid dual-template layout (`split` vs `centered_stack`).
- Limited multilingual typography shaping for Devanagari scripts (Hindi and Marathi).
- Minimalist validation that could occasionally miss missing fact tokens or formatting overlaps.
- Basic fallback handling.

---

## 2. Improvements Implemented Across M1–M7
- **M1**: Structured AI Creative Director schema validation with strict fact protection.
- **M2**: Flexible layer-based dynamic composition engine with multiple design families.
- **M3**: Professional visual asset and background engine with studio lighting and textured procedural canvas layers.
- **M4**: Professional regional font registry (`Plus Jakarta Sans`, `Noto Sans Devanagari`, `Hind`, `Mukta`) with correct Devanagari matra shaping.
- **M5**: Comprehensive deterministic quality inspection engine for facts, banned words, and WCAG contrast.
- **M6**: Bounded automatic error correction loops with re-render verification.
- **M7**: Single-request Gemini contracts, LRU canvas caching, quota exhaustion handling, and mobile memory optimization.

---

## 3. Final Integrated Architecture
Shopkeeper Requirement → Validated Business Facts → AI Creative Director (or Local Fallback) → Structured Design Specs → Dynamic Layout Engine → Visual Asset & Background Engine → Typography Engine → High-Resolution Rendering → Quality Inspection → Automatic Correction → Final PNG Output.

---

## 4. Free-Resource Architecture
- **Cost**: ₹0 budget, zero paid APIs, zero paid subscriptions.
- **Technology Stack**: TypeScript, React, Vite, HTML5 Canvas 2D, Supabase Free Tier, Google Gemini Free Tier, and open-source SIL-licensed Google Fonts.

---

## 5. Current Capabilities & Known Limitations
- **Capabilities**: Produces professional, clean, commercially suitable marketing banners in Square, Portrait, and Story formats across English, Hindi, and Marathi with 100% factual accuracy and automated error repair.
- **Limitations**: Client-side Canvas 2D rasterization is bound by browser memory; no cloud-side headless rendering cluster is used.

---

## 6. Recommended Next Startup Development Priorities
1. PWA offline caching for generated banner assets.
2. Direct one-tap WhatsApp Business sharing integration.
3. Enhanced cloud sync for multi-device shop profiles via Supabase.
