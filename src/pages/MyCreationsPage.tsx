import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Download,
  ImageOff,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { BANNER_CATEGORIES } from '../mock/data';
import { getBannerCategoryLabel, getBannerSizeLabel } from '../i18n';
import { BannerCategory, BannerDesign } from '../types';
import { TopBar } from '../components/TopBar';
import { Chip } from '../components/Chip';
import { BannerCard } from '../components/BannerCard';
import { BannerCardSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { BannerArtwork } from '../components/BannerArtwork';
import { WhatsAppShareSheet } from '../components/WhatsAppShareSheet';
import { downloadBannerFile } from '../utils/fileUtils';

type DateFilter = 'all' | 'today' | 'week' | 'month';

export const MyCreationsPage: React.FC = () => {
  const {
    t,
    language,
    creations,
    creationsLoading,
    creationsError,
    refreshUserData,
    isOffline,
    deleteCreation,
    showToast,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<BannerCategory | 'all'>('all');
  const [previewBanner, setPreviewBanner] = useState<BannerDesign | null>(null);
  const [shareBanner, setShareBanner] = useState<BannerDesign | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return creations.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }

      if (dateFilter !== 'all') {
        const ts = new Date(item.createdAt).getTime();
        if (dateFilter === 'today' && ts < startOfToday.getTime()) return false;
        if (dateFilter === 'week' && now - ts > 7 * 86400000) return false;
        if (dateFilter === 'month' && now - ts > 30 * 86400000) return false;
      }

      if (q) {
        const hay = `${item.headline} ${item.subheadline} ${item.offerBadge} ${item.priceText} ${item.requirement} ${item.shopName} ${item.customCategory || ''} ${item.customSize || ''}`.toLowerCase();
        return hay.includes(q);
      }

      return true;
    });
  }, [creations, query, dateFilter, categoryFilter]);

  const hasActiveFilters =
    query.trim().length > 0 || dateFilter !== 'all' || categoryFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setDateFilter('all');
    setCategoryFilter('all');
  };

  const handleRedownload = async (banner: BannerDesign) => {
    await downloadBannerFile(banner, language);
    showToast(t('creationsRedownloadToast'), 'success');
  };

  const handleDelete = async (banner: BannerDesign) => {
    const ok = await deleteCreation(banner.id);
    if (!ok) return;
    setPreviewBanner(null);
    showToast(t('creationsDeletedToast'), 'info');
  };

  const dateTabs: { value: DateFilter; label: string }[] = [
    { value: 'all', label: t('creationsDateAll') },
    { value: 'today', label: t('creationsDateToday') },
    { value: 'week', label: t('creationsDateWeek') },
    { value: 'month', label: t('creationsDateMonth') },
  ];

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <TopBar
        title={t('creationsTitle')}
        right={
          <span className="text-xs font-semibold text-primary-fg/90 tabular-nums pe-2">
            {creations.length}{' '}
            {creations.length === 1 ? t('creationsCountSingle') : t('creationsCount')}
          </span>
        }
      />

      {isOffline && (
        <div
          role="status"
          className="mx-4 mt-2.5 px-3 py-2 rounded-xl bg-warning-tint border border-warning/40 flex items-center gap-2 shrink-0"
        >
          <WifiOff className="w-4 h-4 text-warning shrink-0" />
          <p className="text-xs font-semibold text-ink">{t('offlineBanner')}</p>
        </div>
      )}

      {creationsLoading ? (
        <main className="flex-1 min-h-0 px-4 py-3 overflow-hidden">
          <div className="grid grid-cols-2 gap-2.5">
            <BannerCardSkeleton compact />
            <BannerCardSkeleton compact />
            <BannerCardSkeleton compact />
            <BannerCardSkeleton compact />
          </div>
        </main>
      ) : creationsError && creations.length === 0 ? (
        <main className="flex-1 min-h-0 px-4 flex items-center justify-center overflow-hidden">
          <EmptyState
            icon={<AlertCircle className="w-6 h-6 text-error" />}
            title={creationsError}
            description={isOffline ? t('offlineBanner') : ''}
            className="w-full"
            action={
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw className="w-4 h-4" />}
                onClick={() => refreshUserData()}
              >
                {t('retry')}
              </Button>
            }
          />
        </main>
      ) : creations.length === 0 ? (
        <main className="flex-1 min-h-0 px-4 flex items-center justify-center overflow-hidden">
          <EmptyState
            icon={<ImageOff className="w-6 h-6" />}
            title={t('creationsEmptyTitle')}
            description={t('creationsEmptyDesc')}
            className="w-full"
            action={
              <Button
                variant="accent"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => navigate(`/create${location.search}`)}
              >
                {t('homeCreateCta')}
              </Button>
            }
          />
        </main>
      ) : (
        <>
          <div className="shrink-0 px-4 pt-2.5 pb-2 space-y-2 bg-surface border-b border-line">
            <div className="flex items-center bg-card border border-line rounded-xl px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-colors">
              <Search className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('creationsSearchPlaceholder')}
                className="w-full min-h-[40px] bg-transparent px-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="p-1 rounded-lg text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-subtle">
              {dateTabs.map((tab) => {
                const active = dateFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setDateFilter(tab.value)}
                    className={`min-h-[32px] px-1 rounded-lg text-[11px] font-bold truncate transition-all cursor-pointer ${
                      active
                        ? 'bg-card text-primary shadow-xs'
                        : 'text-ink-muted'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4">
              <Chip
                selected={categoryFilter === 'all'}
                onClick={() => setCategoryFilter('all')}
              >
                {t('all')}
              </Chip>
              {BANNER_CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  selected={categoryFilter === cat}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {getBannerCategoryLabel(language, cat)}
                </Chip>
              ))}
            </div>
          </div>

          <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3">
            {filtered.length === 0 ? (
              <EmptyState
                icon={<Search className="w-6 h-6" />}
                title={t('creationsNoMatchTitle')}
                description={t('creationsNoMatchDesc')}
                action={
                  hasActiveFilters ? (
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      {t('creationsClearFilters')}
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pb-2">
                {filtered.map((banner) => (
                  <BannerCard
                    key={banner.id}
                    banner={banner}
                    compact
                    forceAspect="card"
                    onClick={() => setPreviewBanner(banner)}
                  />
                ))}
              </div>
            )}
          </main>
        </>
      )}

      <Modal
        open={Boolean(previewBanner)}
        onClose={() => setPreviewBanner(null)}
        title={
          previewBanner
            ? `${previewBanner.headline} · ${getBannerSizeLabel(
                language,
                previewBanner.size,
                previewBanner.customSize
              )}`
            : ''
        }
        fullScreen
        footer={
          previewBanner && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Button
                  variant="accent"
                  fullWidth
                  leftIcon={<Download className="w-4 h-4" />}
                  onClick={() => handleRedownload(previewBanner)}
                >
                  {t('creationsRedownload')}
                </Button>
                <Button
                  variant="success"
                  leftIcon={<MessageCircle className="w-4 h-4" />}
                  onClick={() => {
                    const target = previewBanner;
                    setPreviewBanner(null);
                    setShareBanner(target);
                  }}
                >
                  {t('resultsShare')}
                </Button>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(previewBanner)}
                className="w-full min-h-[40px] rounded-xl text-xs font-semibold text-red-300 hover:bg-red-500/20 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t('delete')}</span>
              </button>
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

      <WhatsAppShareSheet banner={shareBanner} onClose={() => setShareBanner(null)} />
    </div>
  );
};
