import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Moon,
  Share2,
  Store,
  Sun,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { getLanguageMeta } from '../i18n';
import { WELCOME_SAMPLE_BANNERS } from '../mock/data';
import { BrandLogo } from '../components/BrandLogo';
import { BannerArtwork } from '../components/BannerArtwork';
import { Button } from '../components/Button';
import { LanguageSelectorSheet } from '../components/LanguageSelectorSheet';
import { AppLanguage } from '../types';

export const WelcomePage: React.FC = () => {
  const { t, language, setLanguage, theme, toggleTheme } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [slideIdx, setSlideIdx] = useState(0);
  const [langSheetOpen, setLangSheetOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % WELCOME_SAMPLE_BANNERS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  const benefits = [
    {
      Icon: Share2,
      title: t('welcomeBenefit1Title'),
      desc: t('welcomeBenefit1Desc'),
    },
    {
      Icon: CheckCheck,
      title: t('welcomeBenefit2Title'),
      desc: t('welcomeBenefit2Desc'),
    },
    {
      Icon: Store,
      title: t('welcomeBenefit3Title'),
      desc: t('welcomeBenefit3Desc'),
    },
  ];

  const handlePrev = () =>
    setSlideIdx((prev) => (prev - 1 + WELCOME_SAMPLE_BANNERS.length) % WELCOME_SAMPLE_BANNERS.length);
  const handleNext = () =>
    setSlideIdx((prev) => (prev + 1) % WELCOME_SAMPLE_BANNERS.length);

  const activeLangMeta = getLanguageMeta(language);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      {/* Compact Header */}
      <header className="px-4 pt-3 pb-2 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <BrandLogo size="sm" />
          <p className="text-[11px] font-medium text-ink-muted mt-0.5 leading-tight truncate">
            {t('appTagline')}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t('lightMode') : t('darkMode')}
          className="w-12 h-12 rounded-xl bg-card border border-line flex items-center justify-center text-ink hover:bg-subtle active:scale-95 transition-all cursor-pointer shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Content Fitted to Viewport */}
      <main className="flex-1 min-h-0 px-4 py-1 flex flex-col justify-between gap-2 overflow-hidden">
        {/* Hero Carousel of 3 Sample Banners */}
        <section aria-label="Sample banners" className="shrink-0">
          <div className="relative rounded-[18px] overflow-hidden shadow-[var(--shadow-card)] border border-line bg-card" dir="ltr">
            <div
              className="flex transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${slideIdx * 100}%)` }}
            >
              {WELCOME_SAMPLE_BANNERS.map((banner) => (
                <div key={banner.id} className="w-full shrink-0 h-[138px] sm:h-[172px]">
                  <BannerArtwork banner={banner} compact forceAspect="whatsapp" className="h-full" />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous sample"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next sample"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 mt-1.5 px-0.5">
            <span className="text-[11px] font-medium text-ink-muted truncate min-w-0">
              {WELCOME_SAMPLE_BANNERS[slideIdx].shopName} ·{' '}
              {slideIdx === 0 ? 'English' : slideIdx === 1 ? 'हिन्दी' : 'मराठी'}
            </span>
            <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="Banner slides">
              {WELCOME_SAMPLE_BANNERS.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={i === slideIdx}
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => setSlideIdx(i)}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    i === slideIdx ? 'w-4 bg-primary' : 'w-1.5 bg-line'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Hero Copy */}
        <section className="shrink-0 space-y-1">
          <h1 className="text-[18px] sm:text-[21px] leading-[1.22] font-extrabold tracking-tight text-ink [text-wrap:balance]">
            {t('welcomeTitle')}
          </h1>
          <p className="text-[12px] sm:text-[13px] leading-snug text-ink-muted line-clamp-2">
            {t('welcomeSubtitle')}
          </p>
        </section>

        {/* Language Selector Trigger (opens 2-column sheet of all 11 languages) */}
        <section className="shrink-0">
          <button
            type="button"
            onClick={() => setLangSheetOpen(true)}
            className="w-full min-h-[48px] px-3.5 py-2 rounded-2xl bg-card border border-line hover:border-primary/60 shadow-[var(--shadow-card)] flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Globe className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-ink-muted truncate">
                {t('welcomeChooseLang')}
              </span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs font-extrabold text-primary">
                {activeLangMeta.native}
              </span>
              <ChevronDown className="w-4 h-4 text-ink-muted" aria-hidden="true" />
            </span>
          </button>
        </section>

        {/* 3 Compact Benefit Points */}
        <section className="shrink-0 space-y-1.5">
          {benefits.map(({ Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-card border border-line shadow-[var(--shadow-card)]"
            >
              <div className="w-8 h-8 rounded-xl bg-primary-tint text-primary flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-[12px] font-bold text-ink leading-tight truncate">
                  {title}
                </h2>
                <p className="text-[11px] text-ink-muted leading-tight truncate mt-0.5">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>

      {/* Sticky Bottom CTA (Saffron Accent) */}
      <div className="shrink-0 px-4 pt-2 pb-3 pb-safe bg-surface">
        <Button
          variant="accent"
          size="md"
          fullWidth
          rightIcon={<ArrowRight className="w-4 h-4 rtl:rotate-180" />}
          onClick={() => navigate(`/login${location.search}`)}
        >
          {t('welcomeGetStarted')}
        </Button>
      </div>

      <LanguageSelectorSheet
        open={langSheetOpen}
        onClose={() => setLangSheetOpen(false)}
        value={language}
        onSelect={(code) => {
          if (code !== 'other') setLanguage(code as AppLanguage);
        }}
      />
    </div>
  );
};
