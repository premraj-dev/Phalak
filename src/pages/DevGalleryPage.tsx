import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { DEFAULT_RETURNING_SHOP } from '../mock/data';
import { getUpcomingFestivals } from '../data/festivals';
import { mapFestivalIdToOccasion } from '../lib/designRules';
import {
  assembleBannerPair,
  buildLocalVariantsFallback,
} from '../lib/generateBanner';
import { renderBannerToPng } from '../lib/renderBanner';
import { BannerValidationResult, validateBanner } from '../lib/validateBanner';
import {
  AppLanguage,
  BannerCategory,
  BannerDesign,
  BannerDraft,
  OccasionKey,
} from '../types';

interface GalleryPresetSpec {
  id: number;
  label: string;
  lang: AppLanguage;
  category: BannerCategory;
  occasion: OccasionKey;
  requirement: string;
  selectedProducts: string[];
  zeroInputGreeting?: boolean;
  headlineHint?: string;
}

interface GalleryRenderedVariant {
  banner: BannerDesign;
  pngUrl: string;
  validation: BannerValidationResult;
}

interface GalleryPresetResult {
  spec: GalleryPresetSpec;
  variants: [GalleryRenderedVariant, GalleryRenderedVariant];
}

function buildGalleryPresets(): GalleryPresetSpec[] {
  const nearestFestival = getUpcomingFestivals(new Date())[0] || null;
  const nearestOccasion: OccasionKey = nearestFestival
    ? mapFestivalIdToOccasion(nearestFestival.id)
    : 'none';
  const nearestCategory: BannerCategory = nearestFestival
    ? nearestFestival.category
    : 'general_announcements';
  const nearestName = nearestFestival ? nearestFestival.name.en : '';

  return [
    {
      id: 1,
      label: 'Diwali + 50% + saree (mr)',
      lang: 'mr',
      category: 'festivals',
      occasion: 'diwali',
      requirement: 'दिवाळी सेल, साड्या वर 50% सूट',
      selectedProducts: ['साड्या'],
    },
    {
      id: 2,
      label: 'Christmas + 30% + shirts (en)',
      lang: 'en',
      category: 'festivals',
      occasion: 'christmas',
      requirement: 'Christmas Sale, 30% off on Shirts',
      selectedProducts: ['Shirts'],
    },
    {
      id: 3,
      label: 'Birthday + 20% + cake (en)',
      lang: 'en',
      category: 'special_offers',
      occasion: 'birthday',
      requirement: 'Birthday Special, 20% off on Cakes',
      selectedProducts: ['Cakes'],
    },
    {
      id: 4,
      label: 'Discount + ₹999 + kurta + date (hi)',
      lang: 'hi',
      category: 'discounts',
      occasion: 'clearance',
      requirement: 'डिस्काउंट सेल, कुर्ता पर ₹999, 31 दिसं तक',
      selectedProducts: ['कुर्ता'],
    },
    {
      id: 5,
      label: 'Grand opening no offer (mr)',
      lang: 'mr',
      category: 'grand_opening',
      occasion: 'grandopening',
      requirement: 'भव्य उद्घाटन',
      selectedProducts: [],
    },
    {
      id: 6,
      label: 'Nothing selected (nearest festival greeting, en)',
      lang: 'en',
      category: nearestCategory,
      occasion: nearestOccasion,
      requirement: nearestName
        ? `Warm ${nearestName} greetings`
        : 'Warm store greetings',
      selectedProducts: [],
      zeroInputGreeting: true,
      headlineHint: nearestName || undefined,
    },
    {
      id: 7,
      label: 'New Year 30% (en)',
      lang: 'en',
      category: 'festivals',
      occasion: 'newyear',
      requirement: 'New Year Sale, 30% off',
      selectedProducts: [],
    },
    {
      id: 8,
      label: 'Holi no offer (hi)',
      lang: 'hi',
      category: 'festivals',
      occasion: 'holi',
      requirement: 'होली सेल',
      selectedProducts: [],
    },
    {
      id: 9,
      label: 'Clearance 50% (en)',
      lang: 'en',
      category: 'clearance_sale',
      occasion: 'clearance',
      requirement: 'Clearance Sale, 50% off',
      selectedProducts: [],
    },
    {
      id: 10,
      label: 'New arrivals (mr)',
      lang: 'mr',
      category: 'new_arrivals',
      occasion: 'newarrivals',
      requirement: 'नवीन स्टॉक आला आहे',
      selectedProducts: [],
    },
    {
      id: 11,
      label: 'Wedding season no offer (en)',
      lang: 'en',
      category: 'festivals',
      occasion: 'wedding',
      requirement: 'Wedding Season',
      selectedProducts: [],
    },
    {
      id: 12,
      label: 'Eid greeting (hi)',
      lang: 'hi',
      category: 'festivals',
      occasion: 'eid',
      requirement: 'ईद मुबारक',
      selectedProducts: [],
      zeroInputGreeting: true,
    },
    {
      id: 13,
      label: 'Rakhi 20% (mr)',
      lang: 'mr',
      category: 'festivals',
      occasion: 'rakhi',
      requirement: 'राखी सेल, 20% सूट',
      selectedProducts: [],
    },
    {
      id: 14,
      label: 'Independence Day greeting (hi)',
      lang: 'hi',
      category: 'festivals',
      occasion: 'independence',
      requirement: 'स्वतंत्रता दिवस की शुभकामनाएं',
      selectedProducts: [],
      zeroInputGreeting: true,
    },
    {
      id: 15,
      label: 'Discount 10% custom product "पैठणी" (mr)',
      lang: 'mr',
      category: 'discounts',
      occasion: 'none',
      requirement: 'डिस्काउंट सेल, पैठणी वर 10% सूट',
      selectedProducts: ['पैठणी'],
    },
    {
      id: 16,
      label: 'Price ₹1,999 + last date (mr)',
      lang: 'mr',
      category: 'special_offers',
      occasion: 'none',
      requirement: 'खास ऑफर, ₹1,999, 31 डिसेंपर्यंत',
      selectedProducts: [],
    },
  ];
}

export const DevGalleryPage: React.FC = () => {
  const { shopProfile } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [results, setResults] = useState<GalleryPresetResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const profile = shopProfile || DEFAULT_RETURNING_SHOP;
    const presets = buildGalleryPresets();

    const generateAll = async () => {
      setLoading(true);
      const out: GalleryPresetResult[] = [];

      for (const spec of presets) {
        if (cancelled) return;
        const draft: BannerDraft = {
          requirement: spec.requirement,
          productPhotoUrl: null,
          category: spec.category,
          language: spec.lang,
          size: 'square',
          occasion: spec.occasion,
          zeroInputGreeting: spec.zeroInputGreeting,
          selectedProducts: spec.selectedProducts,
          headlineHint: spec.headlineHint,
        };

        const copyPair = buildLocalVariantsFallback(
          {
            requirement: spec.requirement,
            category: spec.category,
            language: spec.lang,
          },
          {
            occasionHint: spec.occasion,
            zeroInputGreeting: spec.zeroInputGreeting,
            selectedProducts: spec.selectedProducts,
            headlineHint: spec.headlineHint,
          }
        );

        const [b0, b1] = assembleBannerPair(copyPair, draft, profile);
        const [r0, r1] = await Promise.all([
          renderBannerToPng(b0, spec.lang),
          renderBannerToPng(b1, spec.lang),
        ]);

        const v0: GalleryRenderedVariant = {
          banner: b0,
          pngUrl: r0.dataUrl,
          validation: validateBanner(b0, r0.renderedAllText),
        };
        const v1: GalleryRenderedVariant = {
          banner: b1,
          pngUrl: r1.dataUrl,
          validation: validateBanner(b1, r1.renderedAllText),
        };

        out.push({ spec, variants: [v0, v1] });
      }

      if (!cancelled) {
        setResults(out);
        setLoading(false);
      }
    };

    generateAll().catch((err) => {
      console.warn('[DevGallery] render error:', err);
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [shopProfile]);

  const totalVariants = results.length * 2;
  const passCount = results.reduce(
    (sum, item) =>
      sum +
      (item.variants[0].validation.valid ? 1 : 0) +
      (item.variants[1].validation.valid ? 1 : 0),
    0
  );

  return (
    <div className="h-full flex flex-col bg-surface overflow-hidden">
      <header className="shrink-0 px-3 py-2.5 border-b border-line bg-surface flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(`/home${location.search}`)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-ink hover:text-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Dev Gallery</span>
        </button>

        {!loading && (
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${
              passCount === totalVariants
                ? 'bg-emerald-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            {passCount}/{totalVariants} PASS
          </span>
        )}
      </header>

      <main className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-4">
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-2 text-ink-muted">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <p className="text-xs font-semibold">Rendering 16 presets (32 banners)...</p>
          </div>
        ) : (
          results.map(({ spec, variants }) => (
            <section
              key={spec.id}
              className="rounded-xl border border-line bg-card p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-ink">
                  #{spec.id} {spec.label}
                </h2>
                <span className="text-[10px] font-semibold uppercase text-ink-muted">
                  {spec.lang}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {variants.map((item, idx) => {
                  const ok = item.validation.valid;
                  return (
                    <div key={item.banner.id} className="space-y-1">
                      <div className="relative rounded-lg overflow-hidden border border-line bg-subtle aspect-square">
                        <img
                          src={item.pngUrl}
                          alt={`${spec.label} variant ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-extrabold shadow ${
                            ok
                              ? 'bg-emerald-600 text-white'
                              : 'bg-red-600 text-white'
                          }`}
                        >
                          {ok ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          {ok ? 'PASS' : 'FAIL'}
                        </span>
                      </div>
                      {!ok && (
                        <p className="text-[10px] font-semibold text-red-600 break-words leading-tight">
                          {item.validation.failures.join(', ')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>
    </div>
  );
};
