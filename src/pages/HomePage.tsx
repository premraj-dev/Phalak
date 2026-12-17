import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  ChevronRight,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Tag,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { MARKETING_SUGGESTIONS } from '../mock/data';
import {
  formatFestivalDate,
  formatFestivalMonthYear,
  getLocalDateKey,
  getUpcomingFestivals,
  UpcomingFestivalItem,
} from '../data/festivals';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { BannerCard } from '../components/BannerCard';
import { BannerCardSkeleton } from '../components/Skeleton';
import { Modal } from '../components/Modal';
import { BottomSheet } from '../components/BottomSheet';
import { BannerArtwork } from '../components/BannerArtwork';
import { BannerDesign } from '../types';
import { downloadBannerFile } from '../utils/fileUtils';

function getGreetingKey(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'homeGreetingMorning';
  if (hour < 17) return 'homeGreetingAfternoon';
  return 'homeGreetingEvening';
}

export const HomePage: React.FC = () => {
  const {
    t,
    language,
    theme,
    toggleTheme,
    shopProfile,
    subscription,
    downloadsRemaining,
    creations,
    creationsLoading,
    creationsError,
    refreshUserData,
    isOffline,
    updateDraft,
    resetDraft,
    showToast,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const loadingRecent = creationsLoading;
  const [previewBanner, setPreviewBanner] = useState<BannerDesign | null>(null);
  const [festivalsSheetOpen, setFestivalsSheetOpen] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  // Auto-refresh festivals when window regains focus or the calendar day changes
  useEffect(() => {
    const refreshNow = () => setNow(new Date());
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refreshNow();
    };
    window.addEventListener('focus', refreshNow);
    document.addEventListener('visibilitychange', onVisibility);

    const interval = window.setInterval(() => {
      const current = new Date();
      setNow((prev) =>
        getLocalDateKey(prev) !== getLocalDateKey(current) ? current : prev
      );
    }, 60000);

    return () => {
      window.removeEventListener('focus', refreshNow);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(interval);
    };
  }, []);

  const upcomingFestivals = useMemo(() => getUpcomingFestivals(now), [now]);
  const topThreeFestivals = upcomingFestivals.slice(0, 3);
  const nearestFestival = topThreeFestivals[0] || null;
  const hasUrgentFestival = Boolean(nearestFestival && nearestFestival.daysUntil <= 7);

  const groupedUpcoming = useMemo(() => {
    const groups: { monthLabel: string; items: UpcomingFestivalItem[] }[] = [];
    for (const item of upcomingFestivals) {
      const monthLabel = formatFestivalMonthYear(item.date, language);
      const last = groups[groups.length - 1];
      if (last && last.monthLabel === monthLabel) {
        last.items.push(item);
      } else {
        groups.push({ monthLabel, items: [item] });
      }
    }
    return groups;
  }, [upcomingFestivals, language]);

  const formatCountdownBadge = (daysUntil: number): string => {
    if (daysUntil === 0) return t('festToday');
    if (daysUntil === 1) return t('festTomorrow');
    return t('festInDays').replace('{n}', String(daysUntil));
  };

  // Prioritize a festival within 10 days inside Today's marketing suggestions
  const suggestionCards = useMemo(() => {
    const festivalWithin10 =
      nearestFestival && nearestFestival.daysUntil <= 10 ? nearestFestival : null;

    const base = MARKETING_SUGGESTIONS.map((item, idx) => ({
      id: item.id,
      category: item.category,
      tag: item.tag[language],
      title: item.title[language],
      subtitle: item.subtitle[language],
      prompt: item.prompt[language],
      surface: idx === 0 ? 'bg-primary text-primary-fg' : `bg-gradient-to-br ${item.surface} text-white`,
      iconIdx: idx,
      emoji: null as string | null,
      festivalName: undefined as string | undefined,
    }));

    if (!festivalWithin10) {
      return base.slice(0, 3);
    }

    const festivalCard = {
      id: `sug-fest-${festivalWithin10.id}`,
      category: festivalWithin10.category,
      tag: formatCountdownBadge(festivalWithin10.daysUntil),
      title: festivalWithin10.name[language],
      subtitle: `${formatFestivalDate(festivalWithin10.date, language)} · ${t('festCreateBtn')}`,
      prompt: festivalWithin10.suggestedText[language],
      surface: 'bg-primary text-primary-fg',
      iconIdx: 2,
      emoji: festivalWithin10.emoji,
      festivalName: festivalWithin10.name[language],
    };

    return [
      festivalCard,
      ...base.slice(0, 2).map((c, i) => ({
        ...c,
        surface:
          i === 0
            ? 'bg-gradient-to-br from-teal-600 to-emerald-700 text-white'
            : 'bg-gradient-to-br from-orange-600 to-amber-700 text-white',
      })),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nearestFestival, language, t]);

  const shopName = shopProfile?.shopName || t('appName');
  const initialLetter = (shopName[0] || 'P').toUpperCase();
  const progressPct = Math.round(
    (downloadsRemaining / Math.max(1, subscription.dailyLimit)) * 100
  );
  const trialExpired = !subscription.trialActive;

  const handleOpenCreate = (preset?: {
    requirement: string;
    category: BannerDesign['category'];
    festivalName?: string;
  }) => {
    if (preset) {
      updateDraft({
        requirement: preset.requirement,
        category: preset.category,
        language: shopProfile?.preferredLanguage || language,
        customLanguage:
          shopProfile?.preferredLanguage === 'other'
            ? shopProfile.customLanguage
            : undefined,
        festivalName: preset.festivalName,
      });
    } else {
      resetDraft(
        shopProfile?.preferredLanguage === 'other'
          ? language
          : shopProfile?.preferredLanguage || language
      );
    }
    navigate(`/create${location.search}`);
  };

  const handleSelectFestival = (fest: UpcomingFestivalItem) => {
    setFestivalsSheetOpen(false);
    handleOpenCreate({
      requirement: fest.suggestedText[language],
      category: fest.category,
      festivalName: fest.name[language],
    });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      {/* Primary Blue Top Bar */}
      <header className="shrink-0 px-4 py-2.5 flex items-center justify-between gap-2.5 bg-primary text-primary-fg">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate(`/profile${location.search}`)}
            aria-label={t('navProfile')}
            className="w-9 h-9 rounded-xl overflow-hidden shrink-0 flex items-center justify-center text-white font-extrabold text-sm shadow-xs ring-1 ring-white/25 cursor-pointer"
            style={{ backgroundColor: shopProfile?.brandColor || '#1E4FD8' }}
          >
            {shopProfile?.logoUrl ? (
              <img
                src={shopProfile.logoUrl}
                alt={shopName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              initialLetter
            )}
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-medium opacity-85 leading-none">
              {t(getGreetingKey())}
            </p>
            <h1 className="text-[15px] font-extrabold tracking-tight truncate mt-0.5">
              {shopName}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t('lightMode') : t('darkMode')}
          className="w-10 h-10 rounded-xl bg-black/15 hover:bg-black/25 flex items-center justify-center text-primary-fg shrink-0 cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Scrollable Home Content */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3 space-y-4">
        {isOffline && (
          <div
            role="status"
            className="p-3 rounded-2xl bg-warning-tint border border-warning/40 flex items-center gap-2.5"
          >
            <WifiOff className="w-4 h-4 text-warning shrink-0" />
            <p className="text-xs font-semibold text-ink leading-snug">
              {t('offlineBanner')}
            </p>
          </div>
        )}

        {trialExpired && (
          <div
            role="alert"
            className="p-3 rounded-2xl bg-warning-tint border border-warning/40 flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink">
                {t('homeTrialExpiredTitle')}
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5 leading-snug">
                {t('homeTrialExpiredDesc')}
              </p>
            </div>
          </div>
        )}

        {subscription.apiQuotaExceeded && !trialExpired && (
          <div
            role="alert"
            className="p-3 rounded-2xl bg-error-tint border border-error/40 flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-error shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink">
                {t('homeQuotaTitle')}
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5 leading-snug">
                {t('homeQuotaDesc')}
              </p>
            </div>
          </div>
        )}

        {/* Hero Card */}
        <section>
          <div className="relative rounded-[18px] overflow-hidden bg-gradient-to-br from-primary-tint via-card to-card border border-primary/20 p-4 shadow-[var(--shadow-card)]">
            <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-bold text-primary">
                {t('homeHeroKicker')}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-primary text-primary-fg whitespace-nowrap tabular-nums">
                {subscription.trialActive
                  ? `${t('homeTrialBadge')} · ${subscription.trialDaysLeft} ${t('homeTrialDaysLeft')}`
                  : t('homeTrialExpiredTitle')}
              </span>
            </div>

            <h2 className="relative z-10 text-[19px] font-extrabold leading-tight tracking-tight text-ink [text-wrap:balance]">
              {t('homeHeroTitle')}
            </h2>
            <p className="relative z-10 text-[12px] text-ink-muted mt-1 line-clamp-2">
              {t('homeHeroDesc')}
            </p>

            <div className="relative z-10 mt-3">
              <Button
                variant="accent"
                size="md"
                fullWidth
                disabled={trialExpired}
                leftIcon={<Plus className="w-4 h-4" strokeWidth={2.6} />}
                onClick={() => handleOpenCreate()}
              >
                {t('homeCreateCta')}
              </Button>
            </div>

            <div className="relative z-10 mt-3 pt-2.5 border-t border-line">
              <div className="flex items-center justify-between text-[11px] mb-1 tabular-nums">
                <span className="font-medium text-ink-muted truncate">
                  {downloadsRemaining > 0
                    ? `${downloadsRemaining} ${t('homeDailyLeft')} ${subscription.dailyLimit} ${t('homeDailyDownloadsLeft')}`
                    : t('homeDailyUsed')}
                </span>
                <span className="font-bold text-primary shrink-0">
                  {downloadsRemaining}/{subscription.dailyLimit}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-subtle overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    downloadsRemaining > 0 ? 'bg-primary' : 'bg-ink-muted/40'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Today's Marketing Suggestions (prioritizes festival within 10 days) */}
        <section>
          <h2 className="text-[14px] font-bold text-ink mb-2">
            {t('homeSuggestionsTitle')}
          </h2>

          <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
            {suggestionCards.map((item) => {
              const Icon =
                item.iconIdx === 0 ? Tag : item.iconIdx === 1 ? TrendingUp : Calendar;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    handleOpenCreate({
                      requirement: item.prompt,
                      category: item.category,
                      festivalName: item.festivalName,
                    })
                  }
                  className={`w-[184px] shrink-0 text-start rounded-[16px] p-3 ${item.surface} shadow-[var(--shadow-card)] active:scale-[0.98] transition-transform cursor-pointer flex flex-col justify-between min-h-[104px]`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold opacity-90 truncate">
                      {item.tag}
                    </span>
                    {item.emoji ? (
                      <span className="text-sm leading-none shrink-0" aria-hidden="true">
                        {item.emoji}
                      </span>
                    ) : (
                      <Icon className="w-3.5 h-3.5 opacity-85 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <div className="mt-2.5">
                    <p className="text-[13px] font-extrabold leading-snug line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-[11px] opacity-85 mt-0.5 line-clamp-1">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Upcoming Festivals (real-time, date-aware, next 3 events + View more) */}
        {topThreeFestivals.length > 0 && (
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-bold text-ink">
                {t('homeFestivalsTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setFestivalsSheetOpen(true)}
                className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline px-1 cursor-pointer shrink-0 min-h-[36px]"
              >
                <span>{t('festViewMore')}</span>
                <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>

            {hasUrgentFestival && nearestFestival ? (
              <div className="space-y-2">
                {/* Highlighted nearest event within 7 days */}
                <div className="p-3 rounded-2xl bg-primary-tint border border-primary/30 flex items-center justify-between gap-2.5 shadow-[var(--shadow-card)]">
                  <button
                    type="button"
                    onClick={() => handleSelectFestival(nearestFestival)}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-start cursor-pointer"
                  >
                    <span
                      className="w-10 h-10 rounded-xl bg-card border border-line flex items-center justify-center text-xl shrink-0"
                      aria-hidden="true"
                    >
                      {nearestFestival.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-primary text-primary-fg whitespace-nowrap tabular-nums">
                          {formatCountdownBadge(nearestFestival.daysUntil)}
                        </span>
                        <span className="text-[11px] font-semibold text-ink-muted tabular-nums">
                          {formatFestivalDate(nearestFestival.date, language)}
                        </span>
                      </div>
                      <p className="text-[13px] font-extrabold text-ink truncate mt-0.5">
                        {nearestFestival.name[language]}
                      </p>
                    </div>
                  </button>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleSelectFestival(nearestFestival)}
                    className="min-h-[36px] px-3 text-xs shrink-0"
                  >
                    {t('festCreateBtn')}
                  </Button>
                </div>

                {/* Next 2 events as compact horizontal row */}
                {topThreeFestivals.length > 1 && (
                  <div className="grid grid-cols-2 gap-2">
                    {topThreeFestivals.slice(1).map((fest) => (
                      <button
                        key={fest.id}
                        type="button"
                        onClick={() => handleSelectFestival(fest)}
                        className="p-2.5 rounded-2xl bg-card border border-line shadow-[var(--shadow-card)] text-start hover:border-primary/60 active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2 min-w-0"
                      >
                        <span className="text-lg leading-none shrink-0" aria-hidden="true">
                          {fest.emoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-ink truncate">
                            {fest.name[language]}
                          </p>
                          <p className="text-[10px] font-semibold text-primary truncate mt-0.5 tabular-nums">
                            {formatFestivalDate(fest.date, language)} ·{' '}
                            {formatCountdownBadge(fest.daysUntil)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Compact horizontal scroll of next 3 events */
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
                {topThreeFestivals.map((fest) => (
                  <button
                    key={fest.id}
                    type="button"
                    onClick={() => handleSelectFestival(fest)}
                    className="w-[154px] shrink-0 p-2.5 rounded-2xl bg-card border border-line shadow-[var(--shadow-card)] text-start hover:border-primary/60 active:scale-[0.98] transition-all cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-lg leading-none" aria-hidden="true">
                        {fest.emoji}
                      </span>
                      <span className="text-[10px] font-bold text-primary bg-primary-tint px-1.5 py-0.5 rounded-md tabular-nums whitespace-nowrap">
                        {formatCountdownBadge(fest.daysUntil)}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-ink truncate">
                        {fest.name[language]}
                      </p>
                      <p className="text-[10px] text-ink-muted tabular-nums mt-0.5">
                        {formatFestivalDate(fest.date, language)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Recent Creations Row */}
        <section className="pb-1">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[14px] font-bold text-ink">
              {t('homeRecentTitle')}
            </h2>
            {creations.length > 0 && (
              <button
                type="button"
                onClick={() => navigate(`/creations${location.search}`)}
                className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline px-1 cursor-pointer"
              >
                <span>{t('seeAll')}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            )}
          </div>

          {loadingRecent ? (
            <div className="grid grid-cols-2 gap-2.5">
              <BannerCardSkeleton compact />
              <BannerCardSkeleton compact />
            </div>
          ) : creationsError && creations.length === 0 ? (
            <Card subtle padding="sm" className="text-center py-4 space-y-2">
              <p className="text-xs font-medium text-error">{creationsError}</p>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={() => refreshUserData()}
              >
                {t('retry')}
              </Button>
            </Card>
          ) : creations.length === 0 ? (
            <Card subtle padding="sm" className="text-center py-4">
              <p className="text-xs font-medium text-ink-muted">
                {t('homeRecentEmpty')}
              </p>
            </Card>
          ) : (
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
              {creations.slice(0, 3).map((banner) => (
                <div key={banner.id} className="w-[146px] shrink-0">
                  <BannerCard
                    banner={banner}
                    compact
                    forceAspect="card"
                    onClick={() => setPreviewBanner(banner)}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* All Upcoming Festivals Bottom Sheet (grouped by month) */}
      <BottomSheet
        open={festivalsSheetOpen}
        onClose={() => setFestivalsSheetOpen(false)}
        title={t('festAllUpcoming')}
        subtitle={t('festAllSubtitle')}
        footer={
          <Button variant="outline" fullWidth onClick={() => setFestivalsSheetOpen(false)}>
            {t('close')}
          </Button>
        }
      >
        <div className="space-y-4">
          {groupedUpcoming.map((group) => (
            <div key={group.monthLabel} className="space-y-1.5">
              <h3 className="text-xs font-bold text-ink-muted px-1">
                {group.monthLabel}
              </h3>
              <div className="space-y-1.5">
                {group.items.map((fest) => {
                  const isSoon = fest.daysUntil <= 7;
                  return (
                    <button
                      key={fest.id}
                      type="button"
                      onClick={() => handleSelectFestival(fest)}
                      className={`w-full min-h-[54px] px-3 py-2 rounded-2xl border text-start flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                        isSoon
                          ? 'bg-primary-tint border-primary/30'
                          : 'bg-subtle/60 border-line hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-9 h-9 rounded-xl bg-card border border-line flex items-center justify-center text-lg shrink-0"
                          aria-hidden="true"
                        >
                          {fest.emoji}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink truncate">
                            {fest.name[language]}
                          </p>
                          <p className="text-[11px] text-ink-muted tabular-nums">
                            {formatFestivalDate(fest.date, language)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md tabular-nums whitespace-nowrap ${
                            isSoon
                              ? 'bg-primary text-primary-fg'
                              : 'bg-card border border-line text-primary'
                          }`}
                        >
                          {formatCountdownBadge(fest.daysUntil)}
                        </span>
                        <ChevronRight className="w-4 h-4 text-ink-muted rtl:rotate-180" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* Quick Preview Modal */}
      <Modal
        open={Boolean(previewBanner)}
        onClose={() => setPreviewBanner(null)}
        title={previewBanner?.headline}
        fullScreen
        footer={
          previewBanner && (
            <div className="flex gap-2.5">
              <Button
                variant="accent"
                fullWidth
                onClick={async () => {
                  await downloadBannerFile(previewBanner, language);
                  showToast(t('creationsRedownloadToast'), 'success');
                }}
              >
                {t('creationsRedownload')}
              </Button>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  setPreviewBanner(null);
                  navigate(`/creations${location.search}`);
                }}
              >
                {t('seeAll')}
              </Button>
            </div>
          )
        }
      >
        {previewBanner && (
          <div className="w-full max-w-[340px] rounded-2xl overflow-hidden shadow-2xl">
            <BannerArtwork banner={previewBanner} />
          </div>
        )}
      </Modal>
    </div>
  );
};
