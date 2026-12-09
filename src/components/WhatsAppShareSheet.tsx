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
  const { t, showToast } = useApp();
  const [caption, setCaption] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!banner) return;
    setCaption(
      `${banner.headline} — ${banner.offerBadge} (${banner.priceText})\n${banner.subheadline}\n\n${banner.shopName}\n${t('callLabel')}: +91 ${formatIndianPhone(banner.contactNumber)}${banner.address ? `\n${banner.address}` : ''}`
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

  const handleShareAction = (target: 'chat' | 'status') => {
    showToast(
      target === 'status'
        ? `${t('resultsWhatsappStatus')} · ${t('resultsWhatsappSharedToast')}`
        : t('resultsWhatsappSharedToast'),
      'success'
    );
    onClose();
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
            leftIcon={<MessageCircle className="w-4 h-4" />}
            onClick={() => handleShareAction('chat')}
          >
            {t('resultsWhatsappSend')}
          </Button>
          <Button
            variant="outline"
            fullWidth
            leftIcon={<Share2 className="w-4 h-4" />}
            onClick={() => handleShareAction('status')}
          >
            {t('resultsWhatsappStatus')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl overflow-hidden border border-line">
          <BannerArtwork banner={banner} compact forceAspect="whatsapp" />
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
