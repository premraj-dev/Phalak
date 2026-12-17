import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  Flag,
  Info,
  Lock,
  Maximize2,
  MessageCircle,
  Plus,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { DEFAULT_RETURNING_SHOP, generateMockBannerPair } from '../mock/data';
import { AppLanguage, BannerDesign } from '../types';
import { TopBar } from '../components/TopBar';
import { BannerArtwork } from '../components/BannerArtwork';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { BottomSheet } from '../components/BottomSheet';
import { WhatsAppShareSheet } from '../components/WhatsAppShareSheet';
import {
  getBannerPngBlob,
  getBannerPngFilename,
  triggerBlobDownload,
} from '../utils/fileUtils';
import { getBannerSizeLabel } from '../i18n';
import { Input } from '../components/Input';

const FALLBACK_LOCAL_NOTE: Record<AppLanguage, string> = {
  en: 'Quick offline layout',
  hi: 'क्विक ऑफ़लाइन लेआउट',
  mr: 'क्विक ऑफलाइन लेआउट',
  bn: 'কুইক অফলাইন লেআউট',
  ta: 'விரைவு ஆஃப்லைன் வடிவமைப்பு',
  te: 'క్విక్ ఆఫ్‌లైన్ లేఅవుట్',
  gu: 'ક્વિક ઓફલાઇન લેઆઉટ',
  kn: 'ಕ್ವಿಕ್ ಆಫ್‌ಲೈನ್ ಲೇಔಟ್',
  ml: 'ക്വിക്ക് ഓഫ്‌ലൈൻ ലേഔട്ട്',
  pa: 'ਕੁਇੱਕ ਆਫ਼ਲਾਈਨ ਲੇਆਉਟ',
  ur: 'فوری آف لائن لے آؤٹ',
};

export const BannerResultsPage: React.FC = () => {
  const {
    t,
    language,
    latestResults,
    setLatestResults,
    draft,
    shopProfile,
    subscription,
    downloadsRemaining,
    recordDownload,
    showToast,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (latestResults.length === 0) {
      const pair = generateMockBannerPair(
        {
          ...draft,
          requirement:
            draft.requirement.trim() ||
            'Diwali Mega Sale! Flat 30% off on silk sarees starting ₹999.',
        },
        shopProfile || DEFAULT_RETURNING_SHOP
      );
      setLatestResults(pair);
    }
  }, [latestResults.length, draft, shopProfile, setLatestResults]);

  const [selectedId, setSelectedId] = useState<string>('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewBanner, setPreviewBanner] = useState<BannerDesign | null>(null);
  const [shareBanner, setShareBanner] = useState<BannerDesign | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportOtherText, setReportOtherText] = useState('');
  const [reportOtherError, setReportOtherError] = useState('');
  const [reportNote, setReportNote] = useState('');

  useEffect(() => {
    if (latestResults.length > 0 && !latestResults.some((b) => b.id === selectedId)) {
      setSelectedId(latestResults[0].id);
    }
  }, [latestResults, selectedId]);

  const isBannerDownloaded = (b: BannerDesign) =>
    b.downloaded || subscription.downloadedBatchIds[b.batchId] === b.id;

  const isBannerDownloadLocked = (b: BannerDesign) => {
    if (isBannerDownloaded(b)) return false;
    return downloadsRemaining <= 0;
  };

  const handleDownload = async (banner: BannerDesign) => {
    if (isBannerDownloadLocked(banner)) {
      showToast(t('resultsLimitTitle'), 'warning');
      return;
    }
    setDownloadingId(banner.id);
    try {
      const { blob } = await getBannerPngBlob(banner, language);
      const ok = await recordDownload(banner, blob);
      if (!ok) {
        if (downloadsRemaining <= 0) {
          showToast(t('resultsLimitTitle'), 'warning');
        }
        return;
      }
      triggerBlobDownload(blob, getBannerPngFilename(banner));
      showToast(t('resultsDownloadSuccess'), 'success');
    } catch {
      showToast(t('downloadRecordError'), 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  const reportReasons = [
    { id: 'r1', label: t('resultsReportReason1') },
    { id: 'r2', label: t('resultsReportReason2') },
    { id: 'r3', label: t('resultsReportReason3') },
    { id: 'r4', label: t('resultsReportReason4') },
    { id: 'other', label: t('resultsReportReason5') },
  ];

  const handleReportSubmit = () => {
    if (reportReason === 'other' && !reportOtherText.trim()) {
      setReportOtherError(t('otherReportError'));
      return;
    }
    setReportOpen(false);
    setReportReason('');
    setReportOtherText('');
    setReportOtherError('');
    setReportNote('');
    showToast(t('resultsReportSuccess'), 'success');
  };

  const activeBanner =
    latestResults.find((b) => b.id === selectedId) || latestResults[0];

  const activeDownloaded = activeBanner ? isBannerDownloaded(activeBanner) : false;
  const activeLocked = activeBanner ? isBannerDownloadLocked(activeBanner) : false;

  return (
    <div className="h-full flex flex-col overflow-hidden bg-surface animate-page-enter">
      <TopBar
        title={t('resultsTitle')}
        onBack={() => navigate(`/create${location.search}`)}
        right={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => navigate(`/create${location.search}`)}
              aria-label={t('resultsCreateAnother')}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-primary-fg hover:bg-black/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              aria-label={t('resultsReport')}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-primary-fg hover:bg-black/10 cursor-pointer"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Status Bar */}
      <div className="shrink-0 px-4 pt-2">
        {downloadsRemaining <= 0 ? (
          <div
            role="status"
            className="px-3 py-2 rounded-xl bg-warning-tint border border-warning/40 flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
            <p className="text-[11px] font-semibold text-ink truncate">
              {t('resultsLimitTitle')}
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-success min-w-0">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t('resultsSubtitle')}</span>
            </div>
            {activeBanner?.usedFallback && (
              <span className="shrink-0 text-[10px] font-medium text-ink-muted inline-flex items-center gap-1">
                <Info className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{FALLBACK_LOCAL_NOTE[language]}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Option 1 / Option 2 Switcher */}
      <div className="shrink-0 px-4 pt-2">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-subtle">
          {latestResults.map((banner, idx) => {
            const isSelected = banner.id === activeBanner?.id;
            const downloaded = isBannerDownloaded(banner);
            const locked = isBannerDownloadLocked(banner);

            return (
              <button
                key={banner.id}
                type="button"
                onClick={() => setSelectedId(banner.id)}
                className={`min-h-[48px] px-2.5 py-1.5 rounded-xl text-start flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-card text-primary shadow-xs ring-1 ring-primary/30'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold leading-tight truncate">
                    {idx === 0 ? t('resultsOption1') : t('resultsOption2')}
                  </p>
                  <p className="text-[10px] font-medium opacity-80 truncate">
                    {banner.variantLabel}
                  </p>
                </div>
                <span className="shrink-0">
                  {downloaded ? (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  ) : locked ? (
                    <Lock className="w-3.5 h-3.5 text-warning" />
                  ) : isSelected ? (
                    <Check className="w-4 h-4 text-primary" />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Banner Showcase */}
      <main className="flex-1 min-h-0 px-4 py-2.5 flex items-center justify-center overflow-hidden">
        {activeBanner && (
          <button
            type="button"
            onClick={() => setPreviewBanner(activeBanner)}
            aria-label={t('resultsPreview')}
            className={`relative group rounded-[20px] overflow-hidden shadow-[var(--shadow-elevated)] border border-line cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeBanner.size === 'story'
                ? 'h-full max-h-[340px] sm:max-h-[440px] aspect-[9/16] max-w-full'
                : activeBanner.size === 'whatsapp'
                ? 'h-full max-h-[330px] sm:max-h-[420px] aspect-[4/5] max-w-full'
                : 'h-full max-h-[300px] sm:max-h-[360px] aspect-square max-w-full'
            }`}
          >
            <BannerArtwork
              banner={activeBanner}
              forceAspect={activeBanner.size === 'other' ? 'square' : activeBanner.size}
              className="w-full h-full"
            />
            <span className="absolute top-2.5 end-2.5 h-7 px-2 rounded-lg bg-black/55 backdrop-blur-xs text-white text-[10px] font-semibold inline-flex items-center gap-1 max-w-[85%] truncate">
              <Maximize2 className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {t('resultsPreview')} ·{' '}
                {getBannerSizeLabel(language, activeBanner.size, activeBanner.customSize)}
              </span>
            </span>
          </button>
        )}
      </main>

      {/* Sticky Action Bar: Saffron Download CTA + WhatsApp Share */}
      {activeBanner && (
        <div className="shrink-0 px-4 py-2.5 bg-card/95 backdrop-blur-md border-t border-line flex items-center gap-2">
          <Button
            variant={activeDownloaded ? 'secondary' : activeLocked ? 'outline' : 'accent'}
            size="sm"
            fullWidth
            disabled={activeLocked}
            loading={downloadingId === activeBanner.id}
            leftIcon={
              activeDownloaded ? (
                <Check className="w-4 h-4" />
              ) : activeLocked ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Download className="w-4 h-4" />
              )
            }
            onClick={() => handleDownload(activeBanner)}
          >
            {activeDownloaded
              ? t('resultsDownloaded')
              : activeLocked
              ? t('resultsLimitLockedBtn')
              : t('resultsDownload')}
          </Button>

          <Button
            variant="success"
            size="sm"
            leftIcon={<MessageCircle className="w-4 h-4" />}
            onClick={() => setShareBanner(activeBanner)}
            className="shrink-0"
          >
            {t('resultsShare')}
          </Button>
        </div>
      )}

      {/* Full-screen Banner Preview Modal */}
      <Modal
        open={Boolean(previewBanner)}
        onClose={() => setPreviewBanner(null)}
        title={previewBanner ? `${previewBanner.variantLabel} · ${previewBanner.shopName}` : ''}
        fullScreen
        footer={
          previewBanner && (
            <div className="flex items-center gap-2.5">
              <Button
                variant={isBannerDownloadLocked(previewBanner) ? 'outline' : 'accent'}
                fullWidth
                disabled={isBannerDownloadLocked(previewBanner)}
                loading={downloadingId === previewBanner.id}
                leftIcon={
                  isBannerDownloadLocked(previewBanner) ? (
                    <Lock className="w-4 h-4" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )
                }
                onClick={() => handleDownload(previewBanner)}
              >
                {isBannerDownloaded(previewBanner)
                  ? t('resultsDownloaded')
                  : isBannerDownloadLocked(previewBanner)
                  ? t('resultsLimitLockedBtn')
                  : t('resultsDownload')}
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
          )
        }
      >
        {previewBanner && (
          <div className="w-full max-w-[350px] rounded-2xl overflow-hidden shadow-2xl">
            <BannerArtwork banner={previewBanner} />
          </div>
        )}
      </Modal>

      <WhatsAppShareSheet banner={shareBanner} onClose={() => setShareBanner(null)} />

      <BottomSheet
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={t('resultsReportTitle')}
        subtitle={`${t('resultsReportDesc')}${
          activeBanner ? ` (${activeBanner.variantLabel})` : ''
        }`}
        footer={
          <Button variant="primary" fullWidth disabled={!reportReason} onClick={handleReportSubmit}>
            {t('resultsReportSubmit')}
          </Button>
        }
      >
        <div className="space-y-3">
          <div className="space-y-2">
            {reportReasons.map((reason) => {
              const active = reportReason === reason.id;
              return (
                <button
                  key={reason.id}
                  type="button"
                  onClick={() => {
                    setReportReason(reason.id);
                    if (reason.id !== 'other') setReportOtherError('');
                  }}
                  className={`w-full min-h-[48px] px-3.5 rounded-xl border text-start text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-tint border-primary text-primary'
                      : 'bg-card border-line text-ink'
                  }`}
                >
                  <span>{reason.label}</span>
                  {active && <Check className="w-4 h-4 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>

          {reportReason === 'other' && (
            <Input
              maxLength={40}
              placeholder={t('otherReportPlaceholder')}
              value={reportOtherText}
              onChange={(e) => {
                setReportOtherText(e.target.value.slice(0, 40));
                if (reportOtherError) setReportOtherError('');
              }}
              error={reportOtherError}
              autoFocus
            />
          )}

          <textarea
            rows={2}
            value={reportNote}
            onChange={(e) => setReportNote(e.target.value)}
            placeholder={t('resultsReportNotePlaceholder')}
            className="w-full rounded-[14px] bg-subtle border border-line p-3 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none"
          />
        </div>
      </BottomSheet>
    </div>
  );
};
