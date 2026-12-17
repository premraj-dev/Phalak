1. Exactly what Gemini generates
Gemini generates a structured JSON object containing two banner variants via the Supabase Edge Function generate-banner (/supabase/functions/generate-banner or /src/lib/generateBanner.ts). Specifically, it returns:
variants: Array of 2 variant specifications ([BannerVariantSpec, BannerVariantSpec]), each containing:
headline: Main hook title (e.g. occasion or event title).
subline: Supplementary text or greeting.
offer: Offer string (e.g. 30% OFF or discount details).
cta: Call-to-action button text.
occasion: Standardized occasion key (e.g. diwali, christmas, birthday, none).
mentions: Array of detected visual motif keywords (e.g. cake, diya, balloon, gift).
style / tone: Stylistic hints (e.g. split, centered_stack, bold, clean).
(Note: As established in recent codebase updates, Gemini's generated headline, subline, and cta are strictly gated or overridden by a robust local deterministic textLibrary.ts unless the user explicitly types "More info" / sayMore, ensuring reliable localized copywriting in English, Hindi, and Marathi. Gemini output is primarily used for identifying the occasion and visual mentions).
2. How layouts, colours, fonts and images are selected
Layouts (renderBanner.ts): The app uses two distinct template layouts chosen by variant index:
Variant A ("Split Focus" / split): Dark or strong brand-colored background, left-aligned text stack, large prominent offer badge, and right-hand visual zone (70%–94% width) for product photos and vector motifs.
Variant B ("Centered Stack" / centered_stack): Light neutral canvas (#FAF9F6) with a solid brand-color top header band, top-corner motifs, a large circular offer badge or centered product photo, and bottom-center CTA.
Colours (designRules.ts, renderBanner.ts):
Selected via resolveDesignRule based on the banner's occasion, shopCategory, and shop brand color (primaryColor).
Strict WCAG contrast checks ensure text colors on backgrounds meet at least 4.5:1 contrast ratio, dynamically flipping between white and dark ink (#111827).
Fonts (renderBanner.ts, i18n.ts):
Dynamically loads language-specific Google Fonts (e.g. Plus Jakarta Sans, Tiro Devanagari Hindi/Marathi, etc.) via runtime <link> injection and document.fonts.load() before canvas painting.
Images (renderBanner.ts):
Shop Logo: Loaded from shopProfile.logoUrl (with CORS handling and cache-busting). If missing, rendered as a rounded tile with the shop's initial letter.
Product Photo: Loaded from draft.productPhotoUrl and rendered into the designated visual container.
3. Which design elements are hardcoded and which are AI-generated
Hardcoded:
Typography & Structural Layout Rules: Split focus and centered stack geometry, padding rules, font sizing hierarchies, and text wrapping algorithms.
Vector Motif Library (renderBanner.ts): Solid flat geometric vector shapes (diya, tree, snowflake, balloon, cake, gift, ring, crescent, lantern, ribbon, smartphone, etc.) drawn via native Canvas 2D path commands.
Text Library (textLibrary.ts): Deterministic multi-lingual occasion titles, greetings, CTAs, and grammatical product declensions for English, Hindi, and Marathi.
Footer Elements: Phone number formatting (+91 ...), normalized address wrapping, and phone icon geometry.
AI-Generated (Gemini):
Occasion Classification: Detecting the underlying festival or event from free-text user requirements.
Visual Mentions: Extracting entity tags (e.g. diya, cake) to inform decorative motif selection.
Optional Extra Subline: AI-generated supplementary detail (strictly gated when the user inputs additional description via sayMore).
4. Why generated banners may look basic or repetitive
Deterministic Structural Templates: To guarantee clean commercial output and prevent AI layout hallucinations, the renderer uses two fixed layout templates (split and centered_stack) across all banners.
Restricted Palette & Motif Mapping: Occasions and categories map to predefined design rules and vector icon sets, limiting visual variety across identical category prompts.
Strict Compliance Guardrails: To avoid unsupported claims ("best", "trusted") and formatting errors, Phalak heavily relies on the deterministic textLibrary.ts, which reduces unstructured generative variance in favor of high reliability.
5. Current Canvas rendering limitations
Client-Side Rasterization: Rendering happens entirely in-browser using HTML5 Canvas 2D (canvas.toDataURL / toBlob), which is bound by browser memory and single-threaded execution limits.
Fixed Aspect Ratios: Supports only standard dimensions (Square 1080x1080, Story 1080x1920, WhatsApp 1080x1350).
Static Vector Motifs: Vector shapes are procedural canvas paths rather than complex editable SVG vectors or raster layer effects (drop shadows, glows, gradients are kept minimal to maintain crispness).
6. Existing visual quality validation capabilities
validateBanner.ts & validateAndRepairBanner:
Runs automated checks on every generated and rendered banner (renderedAllText).
Verifies absence of banned marketing words (today, now, best, quality, सर्वोत्तम, आजच, etc.).
Ensures every required customer fact (prices, percentages, dates, selected products like inflected forms कुर्त्यांवर, साड़ियों पर) is present in the final rendered text.
Prevents duplicate blocks, duplicate shop names, and headline/offer overlaps.
Automatically attempts up to 2 repair cycles or falls back to pure library copy if validation fails, ensuring zero malformed banners reach the user.
7. Generation time and API cost, where measurable
Generation Time:
Gemini Edge Function call: ~1.5s to 4s (capped by a 15-second timeout with local fallback).
Client-side Canvas rendering (renderBannerToPng): ~50ms to 200ms per variant.
API Cost:
Uses free-tier Supabase Edge Functions and Gemini models with zero paid external APIs or SMS gateways.
8. Which components should be retained, improved or replaced
Retain:
textLibrary.ts & validateBanner.ts: Essential for rock-solid multilingual copy, grammatical product declension, and fact-checking.
renderBanner.ts Canvas Pipeline: Highly performant, precise text-wrapping, balanced headline breaking, and WCAG contrast enforcement.
Improve:
Motif & Background Variety: Expand procedural vector motifs and subtle gradient/background treatments to increase visual richness without sacrificing commercial layout stability.
Replace:
None required for current core functionality; the architecture successfully balances AI semantic understanding with strict deterministic rendering and validation.
Complete Pipeline Trace (File Paths)
User Input / Form: /src/pages/CreateBannerPage.tsx -> builds requirements via /src/lib/requirementBuilder.ts.
Orchestration: /src/pages/ProcessingPage.tsx -> calls /src/lib/generateBanner.ts.
AI / Fallback Generation: /src/lib/generateBanner.ts -> invokes Supabase Edge Function generate-banner or falls back to /src/lib/textLibrary.ts.
Assembly: assembleBannerPair(...) in /src/lib/generateBanner.ts combines copy specs with /src/lib/designRules.ts.
Canvas Rendering: /src/lib/renderBanner.ts (renderBannerToPng) paints templates, wraps text, draws vector motifs, and extracts rendered text.
Validation & Repair: /src/lib/validateBanner.ts validates fact coverage and banned words, repairing or falling back if necessary.
Presentation: /src/pages/BannerResultsPage.tsx & /src/components/BannerArtwork.tsx display the final rendered PNGs.
