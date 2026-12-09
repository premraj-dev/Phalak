import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Globe, ImagePlus, Trash2, Upload } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { BRAND_COLOR_PRESETS, SHOP_CATEGORIES } from '../mock/data';
import { getBannerLanguageLabel, getShopCategoryLabel } from '../i18n';
import { BannerLanguageChoice, ShopCategory } from '../types';
import { TopBar } from '../components/TopBar';
import { Stepper } from '../components/Stepper';
import { Input } from '../components/Input';
import { Chip } from '../components/Chip';
import { Button } from '../components/Button';
import { LanguageSelectorSheet } from '../components/LanguageSelectorSheet';
import { compressLogoUnder100KB, readFileAsDataUrl } from '../utils/fileUtils';

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

export const BusinessSetupPage: React.FC = () => {
  const { t, language, phoneNumber, shopProfile, saveShopProfile, setLanguage, showToast } =
    useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(0);
  const [shopName, setShopName] = useState(shopProfile?.shopName || '');
  const [category, setCategory] = useState<ShopCategory>(shopProfile?.category || 'Clothing');
  const [customCategory, setCustomCategory] = useState(shopProfile?.customCategory || '');
  const [logoUrl, setLogoUrl] = useState<string | null>(shopProfile?.logoUrl || null);
  const [logoBlob, setLogoBlob] = useState<Blob | null>(null);
  const [saving, setSaving] = useState(false);
  const [productPhotos, setProductPhotos] = useState<string[]>(
    shopProfile?.productPhotos || []
  );
  const [brandColor, setBrandColor] = useState(shopProfile?.brandColor || '#1E4FD8');
  const [contactNumber, setContactNumber] = useState(
    shopProfile?.contactNumber || phoneNumber || ''
  );
  const [address, setAddress] = useState(shopProfile?.address || '');
  const [preferredLanguage, setPreferredLanguage] = useState<BannerLanguageChoice>(
    shopProfile?.preferredLanguage || language
  );
  const [customLanguage, setCustomLanguage] = useState(shopProfile?.customLanguage || '');
  const [langSheetOpen, setLangSheetOpen] = useState(false);
  const [tagline, setTagline] = useState(shopProfile?.tagline || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const photosInputRef = useRef<HTMLInputElement | null>(null);

  const steps = [
    { id: 'basics', label: t('setupStep1Label') },
    { id: 'branding', label: t('setupStep2Label') },
    { id: 'contact', label: t('setupStep3Label') },
  ];

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { blob, previewUrl } = await compressLogoUnder100KB(file);
      setLogoBlob(blob);
      setLogoUrl(previewUrl);
    } catch {
      showToast(t('logoUploadError'), 'error');
    }
    e.target.value = '';
  };

  const handlePhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 6 - productPhotos.length);
    if (files.length === 0) return;
    const urls = await Promise.all(files.map((f) => readFileAsDataUrl(f, 520)));
    setProductPhotos((prev) => [...prev, ...urls].slice(0, 6));
    e.target.value = '';
  };

  const handleNext = async () => {
    const nextErrors: Record<string, string> = {};
    if (step === 0) {
      if (!shopName.trim()) {
        nextErrors.shopName = t('setupShopNameError');
      }
      if (category === 'Other' && !customCategory.trim()) {
        nextErrors.customCategory = t('otherShopCatError');
      }
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }
      setErrors({});
      setStep(1);
      return;
    }

    if (step === 1) {
      setErrors({});
      setStep(2);
      return;
    }

    const cleanPhone = contactNumber.replace(/\D/g, '');
    if (!INDIAN_PHONE_REGEX.test(cleanPhone)) {
      nextErrors.contactNumber = t('setupContactError');
    }
    if (!address.trim()) {
      nextErrors.address = t('setupAddressError');
    }
    if (preferredLanguage === 'other' && !customLanguage.trim()) {
      nextErrors.customLanguage = t('otherLangError');
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    const ok = await saveShopProfile(
      {
        shopName: shopName.trim(),
        category,
        customCategory: category === 'Other' ? customCategory.trim() : undefined,
        logoUrl,
        productPhotos,
        brandColor,
        contactNumber: cleanPhone,
        address: address.trim(),
        preferredLanguage,
        customLanguage: preferredLanguage === 'other' ? customLanguage.trim() : undefined,
        tagline: tagline.trim(),
      },
      logoBlob
    );
    setSaving(false);
    if (!ok) return;

    if (preferredLanguage !== 'other') {
      setLanguage(preferredLanguage);
    }
    showToast(t('setupSavedToast'), 'success');
    navigate(`/home${location.search}`, { replace: true });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <TopBar
        title={t('setupTitle')}
        onBack={() => {
          if (step > 0) setStep((s) => s - 1);
          else navigate(`/login${location.search}`);
        }}
        right={
          <span className="text-xs font-bold text-primary-fg/90 tabular-nums pe-2">
            {step + 1}/3
          </span>
        }
      />

      <div className="shrink-0 px-4 pt-3 pb-2.5 bg-card border-b border-line">
        <Stepper steps={steps} currentStep={step} />
      </div>

      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3.5">
        {step === 0 && (
          <div className="space-y-4 animate-page-enter">
            <div>
              <h2 className="text-[18px] font-extrabold text-ink tracking-tight">
                {t('setupStep1Heading')}
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                {t('setupStep1Sub')}
              </p>
            </div>

            <Input
              label={t('setupShopNameLabel')}
              placeholder={t('setupShopNamePlaceholder')}
              value={shopName}
              onChange={(e) => {
                setShopName(e.target.value);
                if (errors.shopName) setErrors((p) => ({ ...p, shopName: '' }));
              }}
              error={errors.shopName}
              autoFocus
            />

            <div>
              <p className="text-sm font-semibold text-ink mb-2">
                {t('setupCategoryLabel')}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {SHOP_CATEGORIES.map((cat) => (
                  <Chip
                    key={cat}
                    selected={category === cat}
                    showCheck
                    onClick={() => {
                      setCategory(cat);
                      if (cat !== 'Other' && errors.customCategory) {
                        setErrors((p) => ({ ...p, customCategory: '' }));
                      }
                    }}
                    className="w-full justify-start px-3 min-h-[48px] text-start"
                  >
                    <span className="truncate">{getShopCategoryLabel(language, cat)}</span>
                  </Chip>
                ))}
              </div>
              {category === 'Other' && (
                <div className="mt-2.5">
                  <Input
                    maxLength={40}
                    placeholder={t('otherShopCatPlaceholder')}
                    value={customCategory}
                    onChange={(e) => {
                      setCustomCategory(e.target.value);
                      if (errors.customCategory) {
                        setErrors((p) => ({ ...p, customCategory: '' }));
                      }
                    }}
                    error={errors.customCategory}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3.5 animate-page-enter">
            <div>
              <h2 className="text-[18px] font-extrabold text-ink tracking-tight">
                {t('setupStep2Heading')}
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                {t('setupStep2Sub')}
              </p>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <p className="text-xs font-semibold text-ink">
                  {t('setupLogoLabel')}
                </p>
                <span className="text-[11px] text-ink-muted">{t('optional')}</span>
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
              <div className="p-3 rounded-[16px] bg-card border border-line flex items-center gap-3">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Shop logo preview"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-line shrink-0"
                  />
                ) : (
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-extrabold shrink-0"
                    style={{ backgroundColor: brandColor }}
                  >
                    {(shopName.trim()[0] || 'P').toUpperCase()}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Upload className="w-3.5 h-3.5" />}
                    onClick={() => logoInputRef.current?.click()}
                  >
                    {logoUrl ? t('setupChangeLogo') : t('setupUploadLogo')}
                  </Button>
                  {logoUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setLogoUrl(null);
                        setLogoBlob(null);
                      }}
                      className="text-error"
                    >
                      {t('setupRemoveLogo')}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <p className="text-xs font-semibold text-ink">
                  {t('setupProductsLabel')}
                </p>
                <span className="text-[11px] text-ink-muted tabular-nums">
                  {productPhotos.length}/6 · {t('optional')}
                </span>
              </div>
              <input
                ref={photosInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handlePhotosUpload}
              />
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {productPhotos.length < 6 && (
                  <button
                    type="button"
                    onClick={() => photosInputRef.current?.click()}
                    className="w-18 h-18 rounded-xl border-2 border-dashed border-line bg-card hover:border-primary flex flex-col items-center justify-center gap-1 text-ink text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    <ImagePlus className="w-4 h-4 text-primary" />
                    <span>{t('setupAddPhotos')}</span>
                  </button>
                )}
                {productPhotos.map((src, i) => (
                  <div
                    key={`${i}-${src.slice(0, 18)}`}
                    className="relative w-18 h-18 rounded-xl overflow-hidden border border-line bg-card shrink-0"
                  >
                    <img
                      src={src}
                      alt={`Product ${i + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProductPhotos((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      aria-label={`Remove photo ${i + 1}`}
                      className="absolute top-1 end-1 w-6 h-6 rounded-md bg-black/65 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-ink mb-1.5">
                {t('setupColorLabel')}
              </p>
              <div className="p-3 rounded-[16px] bg-card border border-line space-y-2.5">
                <div className="grid grid-cols-4 gap-2">
                  {BRAND_COLOR_PRESETS.map((preset) => {
                    const active = brandColor.toLowerCase() === preset.value.toLowerCase();
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setBrandColor(preset.value)}
                        aria-label={preset.name}
                        className={`flex flex-col items-center gap-1 p-1 rounded-lg cursor-pointer transition-all ${
                          active ? 'bg-subtle' : ''
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-white shadow-xs transition-transform ${
                            active ? 'scale-105 ring-2 ring-offset-1 ring-primary ring-offset-card' : ''
                          }`}
                          style={{ backgroundColor: preset.value }}
                        >
                          {active && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
                        </span>
                        <span className="text-[10px] font-medium text-ink-muted truncate max-w-full">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-line flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-muted">
                    {t('setupCustomColor')} ({brandColor.toUpperCase()})
                  </span>
                  <input
                    type="color"
                    aria-label={t('setupCustomColor')}
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="w-9 h-7 rounded-md border border-line bg-transparent cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3 animate-page-enter">
            <div>
              <h2 className="text-[18px] font-extrabold text-ink tracking-tight">
                {t('setupStep3Heading')}
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                {t('setupStep3Sub')}
              </p>
            </div>

            <Input
              label={t('setupContactLabel')}
              type="tel"
              inputMode="numeric"
              dir="ltr"
              placeholder="9876543210"
              value={contactNumber}
              onChange={(e) => {
                setContactNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                if (errors.contactNumber)
                  setErrors((p) => ({ ...p, contactNumber: '' }));
              }}
              prefix={
                <span dir="ltr" className="border-e border-line pe-2.5 tabular-nums">
                  +91
                </span>
              }
              error={errors.contactNumber}
            />

            <Input
              multiline
              rows={2}
              label={t('setupAddressLabel')}
              placeholder={t('setupAddressPlaceholder')}
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) setErrors((p) => ({ ...p, address: '' }));
              }}
              error={errors.address}
            />

            <div>
              <p className="text-sm font-semibold text-ink mb-1.5">
                {t('setupPrefLangLabel')}
              </p>
              <button
                type="button"
                onClick={() => setLangSheetOpen(true)}
                className="w-full min-h-[48px] px-3.5 rounded-[14px] bg-card border border-line hover:border-primary flex items-center justify-between gap-2 text-start transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Globe className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm font-semibold text-ink truncate">
                    {getBannerLanguageLabel(language, preferredLanguage, customLanguage)}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 text-ink-muted shrink-0 rtl:rotate-180" />
              </button>
              {preferredLanguage === 'other' && (
                <div className="mt-2">
                  <Input
                    maxLength={40}
                    placeholder={t('otherLangPlaceholder')}
                    value={customLanguage}
                    onChange={(e) => {
                      setCustomLanguage(e.target.value);
                      if (errors.customLanguage) {
                        setErrors((p) => ({ ...p, customLanguage: '' }));
                      }
                    }}
                    error={errors.customLanguage}
                  />
                </div>
              )}
            </div>

            <Input
              label={t('setupTaglineLabel')}
              optionalLabel={t('optional')}
              placeholder={t('setupTaglinePlaceholder')}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </div>
        )}
      </main>

      <div className="shrink-0 px-4 py-3 pb-safe bg-card/95 backdrop-blur-md border-t border-line flex items-center gap-2.5">
        {step > 0 && (
          <Button variant="outline" size="md" onClick={() => setStep((s) => s - 1)}>
            {t('back')}
          </Button>
        )}
        <Button variant="accent" size="md" fullWidth loading={saving} onClick={handleNext}>
          {step === 2 ? t('setupFinish') : t('continue')}
        </Button>
      </div>

      <LanguageSelectorSheet
        open={langSheetOpen}
        onClose={() => setLangSheetOpen(false)}
        value={preferredLanguage}
        includeOther
        onSelect={(choice) => {
          setPreferredLanguage(choice);
          if (choice !== 'other' && errors.customLanguage) {
            setErrors((p) => ({ ...p, customLanguage: '' }));
          }
        }}
      />
    </div>
  );
};
