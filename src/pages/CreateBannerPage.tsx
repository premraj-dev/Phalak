import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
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
  Smartphone,
  Square,
  SquareStop,
  Store,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import {
  BANNER_CATEGORIES,
  SIMULATED_VOICE_SAMPLES,
  TOP_BANNER_CATEGORIES,
} from '../mock/data';
import {
  getBannerCategoryLabel,
  getBannerLanguageLabel,
  getShopCategoryLabel,
} from '../i18n';
import { BannerCategory, BannerSize } from '../types';
import { TopBar } from '../components/TopBar';
import { Input } from '../components/Input';
import { Chip } from '../components/Chip';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { BottomSheet } from '../components/BottomSheet';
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

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [shopDetailsOpen, setShopDetailsOpen] = useState(false);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [langSheetOpen, setLangSheetOpen] = useState(false);
  const voiceIdxRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const stopRecordingAndInsert = () => {
    setRecording(false);
    setRecordSeconds(0);
    const langKey = draft.language === 'other' ? language : draft.language;
    const pool = SIMULATED_VOICE_SAMPLES[langKey] || SIMULATED_VOICE_SAMPLES.en;
    const sample = pool[voiceIdxRef.current % pool.length];
    voiceIdxRef.current += 1;
    updateDraft({ requirement: sample });
    if (errors.requirement) setErrors((p) => ({ ...p, requirement: '' }));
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

  const handleGenerate = () => {
    if (!subscription.trialActive) {
      showToast(t('createTrialLockedToast'), 'warning');
      return;
    }
    const nextErrors: Record<string, string> = {};
    if (!draft.requirement.trim()) {
      nextErrors.requirement = t('createRequirementError');
    }
    if (draft.category === 'other' && !(draft.customCategory || '').trim()) {
      nextErrors.customCategory = t('otherBannerCatError');
    }
    if (draft.language === 'other' && !(draft.customLanguage || '').trim()) {
      nextErrors.customLanguage = t('otherLangError');
    }
    if (draft.size === 'other' && !(draft.customSize || '').trim()) {
      nextErrors.customSize = t('otherSizeError');
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    updateDraft({
      customCategory: draft.category === 'other' ? (draft.customCategory || '').trim() : undefined,
      customLanguage: draft.language === 'other' ? (draft.customLanguage || '').trim() : undefined,
      customSize: draft.size === 'other' ? (draft.customSize || '').trim() : undefined,
    });
    setProcessingOverride(subscription.apiQuotaExceeded ? 'quota_exceeded' : 'auto');
    navigate(`/processing${location.search}`);
  };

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

  const visibleCategories: BannerCategory[] = TOP_BANNER_CATEGORIES.includes(draft.category)
    ? TOP_BANNER_CATEGORIES
    : [...TOP_BANNER_CATEGORIES, draft.category];

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <TopBar
        title={t('createTitle')}
        onBack={() => navigate(`/home${location.search}`)}
      />

      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3 space-y-3.5">
        <section className="space-y-2">
          <Input
            multiline
            rows={3}
            label={t('createRequirementLabel')}
            placeholder={t('createRequirementPlaceholder')}
            value={draft.requirement}
            onChange={(e) => {
              updateDraft({ requirement: e.target.value });
              if (errors.requirement) setErrors((p) => ({ ...p, requirement: '' }));
            }}
            error={errors.requirement}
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

        <section>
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
            <div className="p-2.5 rounded-2xl bg-card border border-line flex items-center justify-between gap-2.5">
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
        </section>

        <section>
          <p className="text-xs font-semibold text-ink mb-1.5">
            {t('createCategoryLabel')}
          </p>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
            {visibleCategories.map((cat) => (
              <Chip
                key={cat}
                selected={draft.category === cat}
                showCheck
                onClick={() => {
                  updateDraft({ category: cat });
                  if (cat !== 'other' && errors.customCategory) {
                    setErrors((p) => ({ ...p, customCategory: '' }));
                  }
                }}
              >
                {getBannerCategoryLabel(language, cat)}
              </Chip>
            ))}
            <button
              type="button"
              onClick={() => setCategorySheetOpen(true)}
              className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl border border-line bg-card text-xs font-semibold text-primary hover:border-primary shrink-0 cursor-pointer"
            >
              <span>{t('bannerCatMore')}</span>
              <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>
          {draft.category === 'other' && (
            <div className="mt-2">
              <Input
                maxLength={40}
                placeholder={t('otherBannerCatPlaceholder')}
                value={draft.customCategory || ''}
                onChange={(e) => {
                  updateDraft({ customCategory: e.target.value });
                  if (errors.customCategory) {
                    setErrors((p) => ({ ...p, customCategory: '' }));
                  }
                }}
                error={errors.customCategory}
              />
            </div>
          )}
        </section>

        <section>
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
                {getBannerLanguageLabel(language, draft.language, draft.customLanguage)}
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
        </section>

        <section>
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
                  className={`min-h-[60px] p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-center transition-all active:scale-[0.98] cursor-pointer ${
                    active
                      ? 'bg-primary-tint border-primary text-primary ring-1 ring-primary/20'
                      : 'bg-card border-line text-ink hover:border-primary/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold leading-tight">{label}</span>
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
        </section>

        {shopProfile && (
          <section>
            <Card subtle padding="none" className="overflow-hidden">
              <button
                type="button"
                onClick={() => setShopDetailsOpen((o) => !o)}
                aria-expanded={shopDetailsOpen}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start cursor-pointer"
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
                <div className="px-3.5 pb-3 pt-1 border-t border-line space-y-1.5 text-[11px] text-ink-muted">
                  <p className="truncate font-semibold text-ink">
                    {getShopCategoryLabel(
                      language,
                      shopProfile.category,
                      shopProfile.customCategory
                    )}
                  </p>
                  {shopProfile.tagline && <p className="truncate">{shopProfile.tagline}</p>}
                  <div className="flex items-center justify-between gap-2">
                    <span dir="ltr" className="inline-flex items-center gap-1 tabular-nums">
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
          </section>
        )}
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

      <BottomSheet
        open={categorySheetOpen}
        onClose={() => setCategorySheetOpen(false)}
        title={t('bannerCatSheetTitle')}
        subtitle={t('bannerCatSheetSubtitle')}
      >
        <div className="grid grid-cols-2 gap-2">
          {BANNER_CATEGORIES.map((cat) => {
            const active = draft.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  updateDraft({ category: cat });
                  if (cat !== 'other' && errors.customCategory) {
                    setErrors((p) => ({ ...p, customCategory: '' }));
                  }
                  setCategorySheetOpen(false);
                }}
                className={`min-h-[48px] px-3 py-2 rounded-[14px] border flex items-center justify-between gap-2 text-start transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary-tint border-primary text-primary'
                    : 'bg-card border-line text-ink hover:border-primary/60'
                }`}
              >
                <span className="text-xs font-bold truncate">
                  {getBannerCategoryLabel(language, cat)}
                </span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </BottomSheet>

      <LanguageSelectorSheet
        open={langSheetOpen}
        onClose={() => setLangSheetOpen(false)}
        value={draft.language}
        includeOther
        onSelect={(choice) => {
          updateDraft({ language: choice });
          if (choice !== 'other' && errors.customLanguage) {
            setErrors((p) => ({ ...p, customLanguage: '' }));
          }
        }}
      />
    </div>
  );
};
