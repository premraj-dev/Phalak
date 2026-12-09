import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  Globe,
  HelpCircle,
  LogOut,
  Mail,
  Moon,
  Palette,
  Phone,
  ShieldCheck,
  Store,
  Sun,
  Upload,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import {
  BRAND_COLOR_PRESETS,
  DEFAULT_RETURNING_SHOP,
  SHOP_CATEGORIES,
} from '../mock/data';
import { getLanguageMeta, getShopCategoryLabel } from '../i18n';
import { ShopCategory } from '../types';
import { TopBar } from '../components/TopBar';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Button } from '../components/Button';
import { BottomSheet } from '../components/BottomSheet';
import { LanguageSelectorSheet } from '../components/LanguageSelectorSheet';
import { Modal } from '../components/Modal';
import { compressLogoUnder100KB, formatIndianPhone } from '../utils/fileUtils';

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

export const ProfilePage: React.FC = () => {
  const {
    t,
    language,
    setLanguage,
    theme,
    setTheme,
    shopProfile,
    saveShopProfile,
    subscription,
    downloadsRemaining,
    logout,
    showToast,
    isOffline,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const activeProfile = shopProfile || DEFAULT_RETURNING_SHOP;

  const [shopName, setShopName] = useState(activeProfile.shopName);
  const [category, setCategory] = useState<ShopCategory>(activeProfile.category);
  const [customCategory, setCustomCategory] = useState(
    activeProfile.customCategory || ''
  );
  const [contactNumber, setContactNumber] = useState(activeProfile.contactNumber);
  const [address, setAddress] = useState(activeProfile.address);
  const [tagline, setTagline] = useState(activeProfile.tagline);
  const [logoUrl, setLogoUrl] = useState<string | null>(activeProfile.logoUrl);
  const [logoBlob, setLogoBlob] = useState<Blob | null>(null);
  const [saving, setSaving] = useState(false);
  const [brandColor, setBrandColor] = useState(activeProfile.brandColor);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [businessOpen, setBusinessOpen] = useState(false);
  const [brandingOpen, setBrandingOpen] = useState(false);
  const [planSheetOpen, setPlanSheetOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [langSheetOpen, setLangSheetOpen] = useState(false);

  const logoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!shopProfile) return;
    setShopName(shopProfile.shopName);
    setCategory(shopProfile.category);
    setCustomCategory(shopProfile.customCategory || '');
    setContactNumber(shopProfile.contactNumber);
    setAddress(shopProfile.address);
    setTagline(shopProfile.tagline);
    setLogoUrl(shopProfile.logoUrl);
    setLogoBlob(null);
    setBrandColor(shopProfile.brandColor);
  }, [shopProfile]);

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

  const persistProfile = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!shopName.trim()) nextErrors.shopName = t('setupShopNameError');
    if (category === 'Other' && !customCategory.trim()) {
      nextErrors.customCategory = t('otherShopCatError');
    }
    const cleanPhone = contactNumber.replace(/\D/g, '');
    if (!INDIAN_PHONE_REGEX.test(cleanPhone))
      nextErrors.contactNumber = t('setupContactError');
    if (!address.trim()) nextErrors.address = t('setupAddressError');

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setBusinessOpen(true);
      return;
    }

    setErrors({});
    setSaving(true);
    const ok = await saveShopProfile(
      {
        shopName: shopName.trim(),
        category,
        customCategory: category === 'Other' ? customCategory.trim() : undefined,
        logoUrl,
        productPhotos: activeProfile.productPhotos,
        brandColor,
        contactNumber: cleanPhone,
        address: address.trim(),
        preferredLanguage:
          activeProfile.preferredLanguage === 'other' ? 'other' : language,
        customLanguage:
          activeProfile.preferredLanguage === 'other'
            ? activeProfile.customLanguage
            : undefined,
        tagline: tagline.trim(),
      },
      logoBlob
    );
    setSaving(false);
    if (ok) {
      setLogoBlob(null);
      showToast(t('profileUpdatedToast'), 'success');
    }
  };

  const handleLogoutConfirm = async () => {
    setLogoutOpen(false);
    await logout();
    navigate(`/login${location.search}`, { replace: true });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <TopBar title={t('profileTitle')} />

      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3 space-y-3">
        {isOffline && (
          <div
            role="status"
            className="px-3 py-2 rounded-xl bg-warning-tint border border-warning/40 flex items-center gap-2"
          >
            <WifiOff className="w-4 h-4 text-warning shrink-0" />
            <p className="text-xs font-semibold text-ink">{t('offlineBanner')}</p>
          </div>
        )}
        <Card padding="sm" className="p-3.5 space-y-3">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={shopName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-2xl object-cover border border-line shrink-0"
              />
            ) : (
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-extrabold shrink-0"
                style={{ backgroundColor: brandColor }}
              >
                {(shopName.trim()[0] || 'P').toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-extrabold text-ink truncate">
                {shopName}
              </h2>
              <p className="text-[11px] text-ink-muted truncate tabular-nums">
                {getShopCategoryLabel(language, category, customCategory)} ·{' '}
                <span dir="ltr">+91 {formatIndianPhone(contactNumber)}</span>
              </p>
            </div>
          </div>

          <div
            className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 ${
              subscription.trialActive
                ? 'bg-success-tint border-success/35'
                : 'bg-warning-tint border-warning/40'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <ShieldCheck
                  className={`w-3.5 h-3.5 shrink-0 ${
                    subscription.trialActive ? 'text-success' : 'text-warning'
                  }`}
                />
                <span className="text-xs font-bold text-ink truncate">
                  {subscription.trialActive
                    ? `${t('profileTrialActiveTitle')} (${subscription.trialDaysLeft}d)`
                    : t('profileTrialExpiredCardTitle')}
                </span>
              </div>
              <p className="text-[11px] text-ink-muted mt-0.5 tabular-nums">
                {subscription.trialActive
                  ? `${downloadsRemaining}/${subscription.dailyLimit} ${t('homeDailyDownloadsLeft')}`
                  : t('profileTrialExpiredCardDesc')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPlanSheetOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-card border border-line text-[11px] font-bold text-primary shrink-0 cursor-pointer flex items-center gap-1"
            >
              <Crown className="w-3 h-3" />
              <span className="tabular-nums">{t('profileProPrice')}{t('profileProPerMonth')}</span>
            </button>
          </div>
        </Card>

        {/* Accordion 1: Business Details */}
        <Card padding="none" className="overflow-hidden">
          <button
            type="button"
            onClick={() => setBusinessOpen((v) => !v)}
            aria-expanded={businessOpen}
            className="w-full min-h-[52px] px-4 flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-subtle/60"
          >
            <span className="flex items-center gap-2.5 text-sm font-bold text-ink">
              <span className="w-8 h-8 rounded-xl bg-primary-tint text-primary flex items-center justify-center">
                <Store className="w-4 h-4" />
              </span>
              {t('profileBusinessSection')}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-ink-muted transition-transform ${
                businessOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {businessOpen && (
            <form
              onSubmit={persistProfile}
              className="px-4 pb-4 pt-2 border-t border-line space-y-3"
            >
              <Input
                label={t('setupShopNameLabel')}
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                error={errors.shopName}
              />

              <Select
                label={t('setupCategoryLabel')}
                value={category}
                onChange={(e) => {
                  const val = e.target.value as ShopCategory;
                  setCategory(val);
                  if (val !== 'Other' && errors.customCategory) {
                    setErrors((p) => ({ ...p, customCategory: '' }));
                  }
                }}
                options={SHOP_CATEGORIES.map((c) => ({
                  value: c,
                  label: getShopCategoryLabel(language, c),
                }))}
              />

              {category === 'Other' && (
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
              )}

              <Input
                label={t('setupContactLabel')}
                type="tel"
                inputMode="numeric"
                dir="ltr"
                value={contactNumber}
                onChange={(e) =>
                  setContactNumber(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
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
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                error={errors.address}
              />

              <Input
                label={t('setupTaglineLabel')}
                optionalLabel={t('optional')}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />

              <Button type="submit" variant="accent" size="sm" fullWidth loading={saving}>
                {t('saveChanges')}
              </Button>
            </form>
          )}
        </Card>

        {/* Accordion 2: Logo & Brand Colours */}
        <Card padding="none" className="overflow-hidden">
          <button
            type="button"
            onClick={() => setBrandingOpen((v) => !v)}
            aria-expanded={brandingOpen}
            className="w-full min-h-[52px] px-4 flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-subtle/60"
          >
            <span className="flex items-center gap-2.5 text-sm font-bold text-ink">
              <span className="w-8 h-8 rounded-xl bg-primary-tint text-primary flex items-center justify-center">
                <Palette className="w-4 h-4" />
              </span>
              {t('profileBrandingSection')}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-ink-muted transition-transform ${
                brandingOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {brandingOpen && (
            <div className="px-4 pb-4 pt-3 border-t border-line space-y-3">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={shopName}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-line shrink-0"
                  />
                ) : (
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-base font-extrabold shrink-0"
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

              <div className="pt-2 border-t border-line">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-ink-muted">
                    {t('setupColorLabel')}
                  </span>
                  <input
                    type="color"
                    aria-label={t('setupCustomColor')}
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="w-8 h-7 rounded-md border border-line bg-transparent cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between gap-1">
                  {BRAND_COLOR_PRESETS.map((preset) => {
                    const active =
                      brandColor.toLowerCase() === preset.value.toLowerCase();
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        aria-label={preset.name}
                        onClick={() => setBrandColor(preset.value)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white cursor-pointer transition-transform ${
                          active
                            ? 'scale-110 ring-2 ring-offset-2 ring-primary ring-offset-card'
                            : ''
                        }`}
                        style={{ backgroundColor: preset.value }}
                      >
                        {active && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                variant="primary"
                size="sm"
                fullWidth
                loading={saving}
                onClick={() => persistProfile()}
              >
                {t('saveChanges')}
              </Button>
            </div>
          )}
        </Card>

        {/* Preferences: Language & Theme */}
        <Card padding="sm" className="p-3.5 space-y-3">
          <div>
            <p className="text-xs font-semibold text-ink-muted mb-1.5">
              {t('profileLanguageLabel')}
            </p>
            <button
              type="button"
              onClick={() => setLangSheetOpen(true)}
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-subtle hover:bg-subtle/80 border border-line flex items-center justify-between gap-2 text-start transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Globe className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm font-bold text-ink truncate">
                  {getLanguageMeta(language).native}
                </span>
                {language !== 'en' && (
                  <span className="text-xs text-ink-muted truncate">
                    ({getLanguageMeta(language).label})
                  </span>
                )}
              </span>
              <ChevronRight className="w-4 h-4 text-ink-muted shrink-0 rtl:rotate-180" />
            </button>
          </div>

          <div className="pt-2 border-t border-line">
            <p className="text-xs font-semibold text-ink-muted mb-1.5">
              {t('profileThemeLabel')}
            </p>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-subtle">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`min-h-[38px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  theme === 'light' ? 'bg-card text-primary shadow-xs' : 'text-ink-muted'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>{t('lightMode')}</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`min-h-[38px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  theme === 'dark' ? 'bg-card text-primary shadow-xs' : 'text-ink-muted'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>{t('darkMode')}</span>
              </button>
            </div>
          </div>
        </Card>

        {/* Help & Support + Logout Rows */}
        <Card padding="none" className="overflow-hidden divide-y divide-line">
          <button
            type="button"
            onClick={() => setSupportOpen(true)}
            className="w-full min-h-[52px] px-4 flex items-center justify-between gap-3 text-start hover:bg-subtle/60 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-ink">
              <span className="w-8 h-8 rounded-xl bg-subtle text-ink-muted flex items-center justify-center">
                <HelpCircle className="w-4 h-4" />
              </span>
              {t('profileSupport')}
            </span>
            <ChevronRight className="w-4 h-4 text-ink-muted rtl:rotate-180" />
          </button>

          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="w-full min-h-[52px] px-4 flex items-center justify-between gap-3 text-start hover:bg-error-tint/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-error">
              <span className="w-8 h-8 rounded-xl bg-error-tint text-error flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </span>
              {t('profileLogout')}
            </span>
            <ChevronRight className="w-4 h-4 text-error rtl:rotate-180" />
          </button>
        </Card>
      </main>

      <BottomSheet
        open={planSheetOpen}
        onClose={() => setPlanSheetOpen(false)}
        title={`${t('profileProPlanName')} · ${t('profileProPrice')}${t('profileProPerMonth')}`}
        subtitle={t('comingSoon')}
        footer={
          <Button
            variant="primary"
            fullWidth
            onClick={() => {
              setPlanSheetOpen(false);
              showToast(t('profileProToast'), 'info');
            }}
          >
            {t('profileProBtn')}
          </Button>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-ink-muted leading-relaxed">
            {t('profileProDesc')}
          </p>
          <ul className="space-y-2 text-xs font-medium text-ink">
            {[t('profileProFeat1'), t('profileProFeat2')].map((feat) => (
              <li key={feat} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      </BottomSheet>

      <BottomSheet
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        title={t('profileSupportTitle')}
        subtitle={t('profileSupportDesc')}
        footer={
          <Button variant="outline" fullWidth onClick={() => setSupportOpen(false)}>
            {t('close')}
          </Button>
        }
      >
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-subtle border border-line flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-success-tint text-success flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-ink-muted">
                {t('profileWhatsappSupport')}
              </p>
              <p dir="ltr" className="text-sm font-bold text-ink tabular-nums">
                +91 1800 120 4488
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-subtle border border-line flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-ink-muted">
                {t('profileEmailSupport')}
              </p>
              <p className="text-sm font-bold text-ink">
                care@phalak.in
              </p>
            </div>
          </div>

          <p className="text-xs text-center text-ink-muted pt-1">
            {t('profileSupportHours')}
          </p>
        </div>
      </BottomSheet>

      <LanguageSelectorSheet
        open={langSheetOpen}
        onClose={() => setLangSheetOpen(false)}
        value={language}
        onSelect={(choice) => {
          if (choice !== 'other') {
            setLanguage(choice);
          }
        }}
      />

      <Modal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={t('profileLogoutConfirmTitle')}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setLogoutOpen(false)}>
              {t('cancel')}
            </Button>
            <Button variant="danger" size="sm" onClick={handleLogoutConfirm}>
              {t('profileLogout')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted leading-relaxed">
          {t('profileLogoutConfirmDesc')}
        </p>
      </Modal>
    </div>
  );
};
