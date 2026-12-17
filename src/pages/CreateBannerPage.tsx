import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Globe,
  ImagePlus,
  MapPin,
  Maximize2,
  Mic,
  Phone,
  RectangleHorizontal,
  RotateCcw,
  Smartphone,
  Sparkles,
  Square,
  SquareStop,
  Store,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { getUpcomingFestivals } from '../data/festivals';
import { SIMULATED_VOICE_SAMPLES } from '../mock/data';
import {
  getBannerLanguageLabel,
  getShopCategoryLabel,
} from '../i18n';
import { BannerSize } from '../types';
import {
  BannerPurposeId,
  buildRequirementFromSelections,
  OfferChipId,
  SHOP_PRODUCT_CHIPS,
} from '../lib/requirementBuilder';
import { mapCategoryToFallbackOccasion } from '../lib/designRules';
import { resolveBannerLanguage } from '../lib/generateBanner';
import { TopBar } from '../components/TopBar';
import { Input } from '../components/Input';
import { Chip } from '../components/Chip';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LanguageSelectorSheet } from '../components/LanguageSelectorSheet';
import { formatIndianPhone, readFileAsDataUrl } from '../utils/fileUtils';

export const CreateBannerPage: React.FC = () => {
  const {
    t,
    language,
    shopProfile,
    subscription,
    draft,
    updateDraft,
    setProcessingOverride,
    showToast,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const nearestFestival = useMemo(
    () => getUpcomingFestivals(new Date())[0] || null,
    []
  );

  // Detect once on mount whether the user opened Create from a festival or suggestion card
  const initialPrefillRef = useRef<{
    active: boolean;
    baseRequirement: string;
    festivalName?: string;
  }>({
    active: Boolean(draft.festivalName || draft.requirement.trim()),
    baseRequirement: draft.requirement.trim(),
    festivalName: draft.festivalName,
  });

  const isPrefilled = initialPrefillRef.current.active;

  const [purpose, setPurpose] = useState<BannerPurposeId | null>(() => {
    if (isPrefilled) return null;
    return nearestFestival ? 'festival' : 'special_offers';
  });
  const [customPurpose, setCustomPurpose] = useState('');
  const [offerChip, setOfferChip] = useState<OfferChipId>(null);
  const [customOfferNum, setCustomOfferNum] = useState('');
  const [price, setPrice] = useState('');
  const [lastDate, setLastDate] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [customProduct, setCustomProduct] = useState('');
  const [sayMore, setSayMore] = useState('');
  const [manualPreview, setManualPreview] = useState<string | null>(() =>
    isPrefilled ? initialPrefillRef.current.baseRequirement : null
  );

  const [moreOptionsOpen, setMoreOptionsOpen] = useState(false);
  const [shopDetailsOpen, setShopDetailsOpen] = useState(false);
  const [langSheetOpen, setLangSheetOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const voiceIdxRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Default size to square and language to saved profile language on mount when not explicitly customized
  useEffect(() => {
    const profileLang = shopProfile?.preferredLanguage || language;
    const patch: Partial<typeof draft> = {};
    if (!isPrefilled && draft.size !== 'square') {
      patch.size = 'square';
    }
    if (!draft.language) {
      patch.language = profileLang;
    }
    if (Object.keys(patch).length > 0) {
      updateDraft(patch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!recording) return;
    const tick = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
    const autoStop = window.setTimeout(() => {
      stopRecordingAndInsert();
    }, 3400);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(autoStop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording]);

  const effectiveBannerLang = resolveBannerLanguage(
    draft.language,
    shopProfile?.preferredLanguage && shopProfile.preferredLanguage !== 'other'
      ? shopProfile.preferredLanguage
      : language
  );

  const shopCategory = shopProfile?.category || 'Clothing';
  const productChips = useMemo(
    () => SHOP_PRODUCT_CHIPS[shopCategory] || SHOP_PRODUCT_CHIPS.Clothing || [],
    [shopCategory]
  );

  const selectedProductLabels = useMemo(() => {
    const labels: string[] = [];
    for (const id of selectedProductIds) {
      if (id === 'other') {
        if (customProduct.trim()) labels.push(customProduct.trim());
      } else {
        const chip = productChips.find((c) => c.id === id);
        if (chip) labels.push(chip.label[effectiveBannerLang]);
      }
    }
    return labels;
  }, [selectedProductIds, customProduct, productChips, effectiveBannerLang]);

  const builtRequirement = useMemo(() => {
    if (isPrefilled) {
      const hasExtraSelections = Boolean(
        offerChip ||
          price.trim() ||
          lastDate.trim() ||
          selectedProductLabels.length > 0 ||
          sayMore.trim()
      );
      if (!hasExtraSelections) {
        return {
          requirement: initialPrefillRef.current.baseRequirement,
          category: draft.category,
          occasion: mapCategoryToFallbackOccasion(
            draft.category,
            initialPrefillRef.current.baseRequirement
          ),
          zeroInputGreeting: false,
          headlineHint: initialPrefillRef.current.festivalName,
        };
      }
      const extraBuilt = buildRequirementFromSelections({
        purpose: null,
        nearestFestival: null,
        offerChip,
        customOfferNum,
        price,
        lastDate,
        selectedProductLabels,
        sayMore,
        lang: effectiveBannerLang,
        shopCategory,
        customShopCategory: shopProfile?.customCategory,
      });
      const base = initialPrefillRef.current.baseRequirement;
      const combined = extraBuilt.zeroInputGreeting
        ? base
        : [base, extraBuilt.requirement].filter(Boolean).join(' · ');
      return {
        requirement: combined,
        category: draft.category,
        occasion: mapCategoryToFallbackOccasion(draft.category, combined),
        zeroInputGreeting: false,
        headlineHint: initialPrefillRef.current.festivalName,
      };
    }

    return buildRequirementFromSelections({
      purpose,
      customPurpose,
      nearestFestival,
      offerChip,
      customOfferNum,
      price,
      lastDate,
      selectedProductLabels,
      sayMore,
      lang: effectiveBannerLang,
      shopCategory,
      customShopCategory: shopProfile?.customCategory,
    });
  }, [
    isPrefilled,
    draft.category,
    purpose,
    customPurpose,
    nearestFestival,
    offerChip,
    customOfferNum,
    price,
    lastDate,
    selectedProductLabels,
    sayMore,
    effectiveBannerLang,
    shopCategory,
    shopProfile?.customCategory,
  ]);

  const previewText =
    manualPreview !== null ? manualPreview : builtRequirement.requirement;

  const stopRecordingAndInsert = () => {
    setRecording(false);
    setRecordSeconds(0);
    const pool =
      SIMULATED_VOICE_SAMPLES[effectiveBannerLang] || SIMULATED_VOICE_SAMPLES.en;
    const sample = pool[voiceIdxRef.current % pool.length];
    voiceIdxRef.current += 1;
    setSayMore(sample);
    setManualPreview(null);
  };

  const handleToggleVoice = () => {
    if (recording) {
      stopRecordingAndInsert();
    } else {
      setRecordSeconds(0);
      setRecording(true);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file, 560);
    updateDraft({ productPhotoUrl: url });
    e.target.value = '';
  };

  const toggleProductChip = (id: string) => {
    setManualPreview(null);
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = () => {
    if (!subscription.trialActive) {
      showToast(t('createTrialLockedToast'), 'warning');
      return;
    }

    const nextErrors: Record<string, string> = {};
    if (!isPrefilled && purpose === 'other' && !customPurpose.trim()) {
      nextErrors.customPurpose = t('createPurposeOtherPlaceholder');
    }
    if (draft.language === 'other' && !(draft.customLanguage || '').trim()) {
      nextErrors.customLanguage = t('otherLangError');
      setMoreOptionsOpen(true);
    }
    if (draft.size === 'other' && !(draft.customSize || '').trim()) {
      nextErrors.customSize = t('otherSizeError');
      setMoreOptionsOpen(true);
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    // Use edited preview if provided, otherwise fall back cleanly to builtRequirement (including zero-input greeting)
    const finalRequirement = previewText.trim() || builtRequirement.requirement;
    const finalIsZeroInput =
      manualPreview === null
        ? builtRequirement.zeroInputGreeting
        : false;

    updateDraft({
      requirement: finalRequirement,
      category: builtRequirement.category,
      occasion: builtRequirement.occasion,
      zeroInputGreeting: finalIsZeroInput,
      selectedProducts: finalIsZeroInput ? [] : selectedProductLabels,
      headlineHint: finalIsZeroInput
        ? undefined
        : builtRequirement.headlineHint || draft.festivalName,
      hasMoreInfo: !finalIsZeroInput && Boolean(sayMore.trim()),
      customCategory:
        builtRequirement.category === 'other' && purpose === 'other'
          ? customPurpose.trim()
          : draft.customCategory,
      customLanguage:
        draft.language === 'other'
          ? (draft.customLanguage || '').trim()
          : undefined,
      customSize:
        draft.size === 'other' ? (draft.customSize || '').trim() : undefined,
    });

    setProcessingOverride(
      subscription.apiQuotaExceeded ? 'quota_exceeded' : 'auto'
    );
    navigate(`/processing${location.search}`);
  };

  const purposeOptions: { id: BannerPurposeId; label: string }[] = [
    ...(nearestFestival
      ? [
          {
            id: 'festival' as const,
            label: `${nearestFestival.emoji} ${t('createPurposeFestival')} · ${nearestFestival.name[language]}`,
          },
        ]
      : []),
    { id: 'discounts', label: t('createPurposeDiscount') },
    { id: 'new_arrivals', label: t('createPurposeNewArrivals') },
    { id: 'grand_opening', label: t('createPurposeGrandOpening') },
    { id: 'special_offers', label: t('createPurposeSpecialOffer') },
    { id: 'thank_you', label: t('createPurposeThankYou') },
    { id: 'other', label: t('other') },
  ];

  const offerOptions: { id: Exclude<OfferChipId, null>; label: string }[] = [
    { id: '10', label: '10%' },
    { id: '20', label: '20%' },
    { id: '30', label: '30%' },
    { id: '50', label: t('createOffer50Off') },
    { id: 'bogo', label: t('createOfferBogo') },
    { id: 'custom', label: t('createOfferCustom') },
  ];

  const sizeOptions: {
    value: BannerSize;
    label: string;
    ratio: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    {
      value: 'square',
      label: t('size.square'),
      ratio: t('size.squareRatio'),
      Icon: Square,
    },
    {
      value: 'story',
      label: t('size.story'),
      ratio: t('size.storyRatio'),
      Icon: Smartphone,
    },
    {
      value: 'whatsapp',
      label: t('size.whatsapp'),
      ratio: t('size.whatsappRatio'),
      Icon: RectangleHorizontal,
    },
    {
      value: 'other',
      label: t('size.other'),
      ratio: t('size.otherRatio'),
      Icon: Maximize2,
    },
  ];

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <TopBar
        title={t('createTitle')}
        onBack={() => navigate(`/home${location.search}`)}
      />

      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3 space-y-3.5">
        {/* 1. What is this banner for? (Skipped when opened from festival / suggestion card) */}
        {isPrefilled ? (
          <div className="px-3 py-2.5 rounded-2xl bg-primary-tint border border-primary/25 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-primary text-primary-fg flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-primary uppercase tracking-wide truncate">
                {t('createPrefilledLabel')}
              </p>
              {initialPrefillRef.current.festivalName && (
                <p className="text-xs font-extrabold text-ink truncate">
                  {initialPrefillRef.current.festivalName}
                </p>
              )}
            </div>
          </div>
        ) : (
          <section className="space-y-1.5">
            <p className="text-xs font-bold text-ink">
              {t('createPurposeLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {purposeOptions.map((item) => (
                <Chip
                  key={item.id}
                  selected={purpose === item.id}
                  showCheck
                  onClick={() => {
                    setManualPreview(null);
                    setPurpose((prev) => (prev === item.id ? null : item.id));
                    if (item.id !== 'other' && errors.customPurpose) {
                      setErrors((p) => ({ ...p, customPurpose: '' }));
                    }
                  }}
                >
                  {item.label}
                </Chip>
              ))}
            </div>
            {purpose === 'other' && (
              <div className="pt-1">
                <Input
                  maxLength={40}
                  placeholder={t('createPurposeOtherPlaceholder')}
                  value={customPurpose}
                  onChange={(e) => {
                    setManualPreview(null);
                    setCustomPurpose(e.target.value);
                    if (errors.customPurpose) {
                      setErrors((p) => ({ ...p, customPurpose: '' }));
                    }
                  }}
                  error={errors.customPurpose}
                />
              </div>
            )}
          </section>
        )}

        {/* 2. Optional Offer Chips */}
        <section className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <p className="text-xs font-bold text-ink">{t('createOfferLabel')}</p>
            <span className="text-[11px] text-ink-muted">{t('optional')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {offerOptions.map((item) => (
              <Chip
                key={item.id}
                selected={offerChip === item.id}
                showCheck
                onClick={() => {
                  setManualPreview(null);
                  setOfferChip((prev) => (prev === item.id ? null : item.id));
                }}
              >
                {item.label}
              </Chip>
            ))}
          </div>
          {offerChip === 'custom' && (
            <div className="pt-1">
              <Input
                type="text"
                inputMode="numeric"
                maxLength={2}
                placeholder={t('createOfferCustomPlaceholder')}
                value={customOfferNum}
                onChange={(e) => {
                  setManualPreview(null);
                  setCustomOfferNum(e.target.value.replace(/\D/g, '').slice(0, 2));
                }}
              />
            </div>
          )}
        </section>

        {/* 3. Optional Price & Last Date */}
        <section className="grid grid-cols-2 gap-2.5">
          <Input
            type="text"
            inputMode="numeric"
            maxLength={7}
            label={`${t('createPriceLabel')} (${t('optional')})`}
            placeholder={t('createPricePlaceholder')}
            value={price}
            onChange={(e) => {
              setManualPreview(null);
              setPrice(e.target.value.replace(/[^\d]/g, '').slice(0, 7));
            }}
          />
          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-xs font-semibold text-ink tracking-tight truncate">
              {t('createLastDateLabel')}
            </label>
            <div className="relative flex items-center bg-card border border-line rounded-[14px] min-h-[48px] px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <Calendar className="w-4 h-4 text-ink-muted shrink-0 me-1.5" />
              <input
                type="date"
                value={lastDate}
                onChange={(e) => {
                  setManualPreview(null);
                  setLastDate(e.target.value);
                }}
                className="w-full bg-transparent text-xs font-medium text-ink focus:outline-none min-w-0"
              />
            </div>
          </div>
        </section>

        {/* 4. Optional Product Chips for Shop Category */}
        <section className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <p className="text-xs font-bold text-ink">
              {t('createProductsLabel')}
            </p>
            <span className="text-[11px] text-ink-muted">{t('optional')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {productChips.map((chip) => (
              <Chip
                key={chip.id}
                selected={selectedProductIds.includes(chip.id)}
                showCheck
                onClick={() => toggleProductChip(chip.id)}
              >
                {chip.label[effectiveBannerLang]}
              </Chip>
            ))}
            <Chip
              selected={selectedProductIds.includes('other')}
              showCheck
              onClick={() => toggleProductChip('other')}
            >
              {t('other')}
            </Chip>
          </div>
          {selectedProductIds.includes('other') && (
            <div className="pt-1">
              <Input
                maxLength={40}
                placeholder={t('createProductOtherPlaceholder')}
                value={customProduct}
                onChange={(e) => {
                  setManualPreview(null);
                  setCustomProduct(e.target.value);
                }}
              />
            </div>
          )}
        </section>

        {/* 5. Optional Say More + Voice */}
        <section className="space-y-2">
          <Input
            multiline
            rows={2}
            label={`${t('createSayMoreLabel')} (${t('optional')})`}
            placeholder={t('createSayMorePlaceholder')}
            value={sayMore}
            onChange={(e) => {
              setManualPreview(null);
              setSayMore(e.target.value);
            }}
          />

          <button
            type="button"
            onClick={handleToggleVoice}
            className={`w-full min-h-[44px] px-3.5 rounded-[14px] border flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
              recording
                ? 'bg-error-tint border-error text-error'
                : 'bg-card border-line text-ink hover:border-primary'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  recording
                    ? 'bg-error text-error-fg'
                    : 'bg-primary-tint text-primary'
                }`}
              >
                {recording ? (
                  <SquareStop className="w-3.5 h-3.5" />
                ) : (
                  <Mic className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="text-xs font-bold truncate">
                {recording ? t('createVoiceListening') : t('createVoiceStart')}
              </span>
            </div>

            {recording ? (
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-0.5 h-4" aria-hidden="true">
                  {[0, 120, 240, 80, 180].map((delay, i) => (
                    <span
                      key={i}
                      className="w-1 h-full rounded-full bg-error animate-voice-bar"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold tabular-nums">
                  0:0{recordSeconds}
                </span>
              </div>
            ) : (
              <span className="text-[11px] font-medium text-ink-muted shrink-0">
                {t('createVoiceHint')}
              </span>
            )}
          </button>
        </section>

        {/* 6. Editable Live Preview */}
        <section className="p-3 rounded-2xl bg-card border border-primary/30 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="banner-preview-input"
              className="text-xs font-extrabold text-primary"
            >
              {t('createPreviewLabel')}
            </label>
            {manualPreview !== null && (
              <button
                type="button"
                onClick={() =>
                  setManualPreview(
                    isPrefilled ? initialPrefillRef.current.baseRequirement : null
                  )
                }
                className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t('createResetPreview')}
              </button>
            )}
          </div>
          <textarea
            id="banner-preview-input"
            rows={2}
            value={previewText}
            onChange={(e) => setManualPreview(e.target.value)}
            className="w-full rounded-xl bg-subtle/70 border border-line px-3 py-2 text-sm font-medium text-ink focus:outline-none focus:border-primary resize-none"
          />
        </section>

        {/* 7. More Options (Size defaults to Square, Language defaults to Profile, Photo, Shop Details) */}
        <section>
          <Card padding="none" className="overflow-hidden">
            <button
              type="button"
              onClick={() => setMoreOptionsOpen((o) => !o)}
              aria-expanded={moreOptionsOpen}
              className="w-full min-h-[48px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-start cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-ink">
                  {t('createMoreOptions')}
                </p>
                <p className="text-[11px] text-ink-muted truncate">
                  {t(`size.${draft.size}`)} ·{' '}
                  {getBannerLanguageLabel(
                    language,
                    draft.language,
                    draft.customLanguage
                  )}
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-ink-muted transition-transform shrink-0 ${
                  moreOptionsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {moreOptionsOpen && (
              <div className="px-3.5 pb-3.5 pt-2 border-t border-line space-y-3.5">
                {/* Banner Size */}
                <div>
                  <p className="text-xs font-semibold text-ink mb-1.5">
                    {t('createSizeLabel')}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {sizeOptions.map(({ value, label, ratio, Icon }) => {
                      const active = draft.size === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            updateDraft({ size: value });
                            if (value !== 'other' && errors.customSize) {
                              setErrors((p) => ({ ...p, customSize: '' }));
                            }
                          }}
                          aria-pressed={active}
                          className={`min-h-[56px] p-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-center transition-all cursor-pointer ${
                            active
                              ? 'bg-primary-tint border-primary text-primary ring-1 ring-primary/20'
                              : 'bg-card border-line text-ink hover:border-primary/60'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="text-xs font-bold leading-tight">
                            {label}
                          </span>
                          <span className="text-[10px] text-ink-muted leading-tight truncate max-w-full">
                            {ratio}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {draft.size === 'other' && (
                    <div className="mt-2">
                      <Input
                        maxLength={40}
                        placeholder={t('otherSizePlaceholder')}
                        value={draft.customSize || ''}
                        onChange={(e) => {
                          updateDraft({ customSize: e.target.value });
                          if (errors.customSize) {
                            setErrors((p) => ({ ...p, customSize: '' }));
                          }
                        }}
                        error={errors.customSize}
                      />
                    </div>
                  )}
                </div>

                {/* Banner Language */}
                <div>
                  <p className="text-xs font-semibold text-ink mb-1.5">
                    {t('createLanguageLabel')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLangSheetOpen(true)}
                    className="w-full min-h-[48px] px-3.5 rounded-[14px] bg-card border border-line hover:border-primary flex items-center justify-between gap-2 text-start transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Globe className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-sm font-semibold text-ink truncate">
                        {getBannerLanguageLabel(
                          language,
                          draft.language,
                          draft.customLanguage
                        )}
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-ink-muted shrink-0 rtl:rotate-180" />
                  </button>
                  {draft.language === 'other' && (
                    <div className="mt-2">
                      <Input
                        maxLength={40}
                        placeholder={t('otherLangPlaceholder')}
                        value={draft.customLanguage || ''}
                        onChange={(e) => {
                          updateDraft({ customLanguage: e.target.value });
                          if (errors.customLanguage) {
                            setErrors((p) => ({ ...p, customLanguage: '' }));
                          }
                        }}
                        error={errors.customLanguage}
                      />
                    </div>
                  )}
                </div>

                {/* Product Photo */}
                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <p className="text-xs font-semibold text-ink">
                      {t('createPhotoLabel')}
                    </p>
                    <span className="text-[11px] text-ink-muted">
                      {t('optional')}
                    </span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />

                  {draft.productPhotoUrl ? (
                    <div className="p-2.5 rounded-2xl bg-subtle/60 border border-line flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={draft.productPhotoUrl}
                          alt="Selected product"
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-xl object-cover border border-line shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink truncate">
                            {t('createPhotoLabel')}
                          </p>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                          >
                            {t('edit')}
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateDraft({ productPhotoUrl: null })}
                        aria-label="Remove product photo"
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-error hover:bg-error-tint cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full min-h-[44px] px-4 rounded-[14px] border border-dashed border-line bg-card hover:border-primary flex items-center justify-center gap-2 text-xs font-semibold text-ink transition-colors cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4 text-primary" />
                      <span>{t('createUploadPhoto')}</span>
                    </button>
                  )}

                  {shopProfile && shopProfile.productPhotos.length > 0 && (
                    <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
                      {shopProfile.productPhotos.map((src, i) => {
                        const active = draft.productPhotoUrl === src;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() =>
                              updateDraft({ productPhotoUrl: active ? null : src })
                            }
                            className={`w-11 h-11 rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer transition-transform ${
                              active ? 'border-primary scale-95' : 'border-line'
                            }`}
                          >
                            <img
                              src={src}
                              alt={`Saved product ${i + 1}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Shop Details Preview */}
                {shopProfile && (
                  <Card subtle padding="none" className="overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShopDetailsOpen((o) => !o)}
                      aria-expanded={shopDetailsOpen}
                      className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-start cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shrink-0 overflow-hidden"
                          style={{ backgroundColor: shopProfile.brandColor }}
                        >
                          {shopProfile.logoUrl ? (
                            <img
                              src={shopProfile.logoUrl}
                              alt={shopProfile.shopName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Store className="w-3.5 h-3.5" />
                          )}
                        </span>
                        <span className="text-xs font-bold text-ink truncate">
                          {t('createShopDetailsTitle')}: {shopProfile.shopName}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-ink-muted transition-transform shrink-0 ${
                          shopDetailsOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {shopDetailsOpen && (
                      <div className="px-3 pb-2.5 pt-1 border-t border-line space-y-1 text-[11px] text-ink-muted">
                        <p className="truncate font-semibold text-ink">
                          {getShopCategoryLabel(
                            language,
                            shopProfile.category,
                            shopProfile.customCategory
                          )}
                        </p>
                        {shopProfile.tagline && (
                          <p className="truncate">{shopProfile.tagline}</p>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            dir="ltr"
                            className="inline-flex items-center gap-1 tabular-nums"
                          >
                            <Phone className="w-3 h-3" />
                            +91 {formatIndianPhone(shopProfile.contactNumber)}
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate(`/profile${location.search}`)}
                            className="font-bold text-primary hover:underline cursor-pointer"
                          >
                            {t('createShopDetailsEdit')}
                          </button>
                        </div>
                        <p className="inline-flex items-center gap-1 truncate max-w-full">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{shopProfile.address}</span>
                        </p>
                      </div>
                    )}
                  </Card>
                )}
              </div>
            )}
          </Card>
        </section>
      </main>

      {/* Sticky Bottom CTA (Saffron Accent) */}
      <div className="shrink-0 px-4 py-2.5 bg-card/95 backdrop-blur-md border-t border-line">
        <Button
          variant="accent"
          size="md"
          fullWidth
          leftIcon={<Wand2 className="w-4 h-4" />}
          onClick={handleGenerate}
        >
          {t('createGenerateBtn')}
        </Button>
      </div>

      <LanguageSelectorSheet
        open={langSheetOpen}
        onClose={() => setLangSheetOpen(false)}
        value={draft.language}
        includeOther
        onSelect={(choice) => {
          setManualPreview(null);
          updateDraft({ language: choice });
          if (choice !== 'other' && errors.customLanguage) {
            setErrors((p) => ({ ...p, customLanguage: '' }));
          }
        }}
      />
    </div>
  );
};
