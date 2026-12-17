import React, { useEffect, useState } from 'react';
import { Copy, Check, MessageCircle, Share2 } from 'lucide-react';
import { BannerDesign } from '../types';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { BannerArtwork } from './BannerArtwork';
import { useApp } from '../store/AppContext';
import { formatIndianPhone } from '../utils/fileUtils';

interface WhatsAppShareSheetProps {
  banner: BannerDesign | null;
  onClose: () => void;
}

export const WhatsAppShareSheet: React.FC<WhatsAppShareSheetProps> = ({ banner, onClose }) => {
  const { t, language, showToast } = useApp();
  const [caption, setCaption] = useState('');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (!banner) return;
    const offerLine = [banner.offerBadge, banner.priceText].filter(Boolean).join(' · ');
    setCaption(
      `${banner.headline}${offerLine ? ` — ${offerLine}` : ''}\n${banner.subheadline}\n\n${banner.shopName}\n${t('callLabel')}: +91 ${formatIndianPhone(banner.contactNumber)}${banner.address ? `\n${banner.address}` : ''}`
    );
    setCopied(false);
  }, [banner, t]);

  if (!banner) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      showToast(t('done'), 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(t('done'), 'info');
    }
  };

  const openWhatsAppTextLink = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(caption)}`;
    const a = document.createElement('a');
    a.href = waUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleShareAction = async (target: 'chat' | 'status') => {
    setSharing(true);
    try {
      const { getBannerPngBlob, getBannerPngFilename } = await import(
        '../utils/fileUtils'
      );
      const { blob } = await getBannerPngBlob(banner, language);
      const filename = getBannerPngFilename(banner);
      const file = new File([blob], filename, { type: 'image/png' });

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        navigator.canShare?.({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: banner.shopName,
            text: caption,
          });
          showToast(
            target === 'status'
              ? `${t('resultsWhatsappStatus')} · ${t('resultsWhatsappSharedToast')}`
              : t('resultsWhatsappSharedToast'),
            'success'
          );
          onClose();
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          // Fall through to WhatsApp link fallback
        }
      }

      openWhatsAppTextLink();
      showToast(
        target === 'status'
          ? `${t('resultsWhatsappStatus')} · ${t('resultsWhatsappSharedToast')}`
          : t('resultsWhatsappSharedToast'),
        'success'
      );
      onClose();
    } catch {
      openWhatsAppTextLink();
      onClose();
    } finally {
      setSharing(false);
    }
  };

  return (
    <BottomSheet
      open={Boolean(banner)}
      onClose={onClose}
      title={t('resultsWhatsappTitle')}
      subtitle={t('resultsWhatsappDesc')}
      footer={
        <div className="flex flex-col gap-2">
          <Button
            variant="success"
            fullWidth
            loading={sharing}
            leftIcon={<MessageCircle className="w-4 h-4" />}
            onClick={() => handleShareAction('chat')}
          >
            {t('resultsWhatsappSend')}
          </Button>
          <Button
            variant="outline"
            fullWidth
            disabled={sharing}
            leftIcon={<Share2 className="w-4 h-4" />}
            onClick={() => handleShareAction('status')}
          >
            {t('resultsWhatsappStatus')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl overflow-hidden border border-line bg-subtle flex items-center justify-center max-h-[210px]">
          <BannerArtwork banner={banner} compact forceAspect="auto" className="max-h-[210px]" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-ink">
              {t('resultsWhatsappCaption')}
            </label>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {t('resultsWhatsappCopy')}
            </button>
          </div>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={4}
            className="w-full rounded-[14px] bg-subtle border border-line p-3 text-xs leading-relaxed text-ink focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none"
          />
        </div>
      </div>
    </BottomSheet>
  );
};
