import React from 'react';
import { BannerDesign } from '../types';
import { BannerArtwork } from './BannerArtwork';
import { useApp } from '../store/AppContext';
import { formatLocalizedDate, getBannerCategoryLabel, getBannerSizeLabel } from '../i18n';

interface BannerCardProps {
  banner: BannerDesign;
  compact?: boolean;
  onClick?: () => void;
  footer?: React.ReactNode;
  selected?: boolean;
  forceAspect?: 'auto' | 'square' | 'whatsapp' | 'story' | 'card';
  className?: string;
}

export const BannerCard: React.FC<BannerCardProps> = ({
  banner,
  compact = false,
  onClick,
  footer,
  selected = false,
  forceAspect = 'card',
  className = '',
}) => {
  const { language } = useApp();
  const catLabel = getBannerCategoryLabel(language, banner.category, banner.customCategory);
  const sizeLabel = getBannerSizeLabel(language, banner.size, banner.customSize);

  return (
    <div
      className={`rounded-[18px] bg-card overflow-hidden transition-all duration-150 ${
        selected
          ? 'ring-2 ring-primary shadow-[var(--shadow-elevated)]'
          : 'border border-line shadow-[var(--shadow-card)]'
      } ${className}`}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="w-full text-start block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary active:opacity-95 cursor-pointer"
        >
          <BannerArtwork banner={banner} compact={compact} forceAspect={forceAspect} />
          <div className={compact ? 'p-2.5' : 'p-3.5'}>
            <p
              className={`${
                compact ? 'text-xs' : 'text-sm'
              } font-semibold text-ink truncate`}
            >
              {banner.headline}
            </p>
            <p className="text-[11px] text-ink-muted truncate mt-0.5 tabular-nums">
              {catLabel} · {sizeLabel} · {formatLocalizedDate(banner.createdAt, language)}
            </p>
          </div>
        </button>
      ) : (
        <>
          <BannerArtwork banner={banner} compact={compact} forceAspect={forceAspect} />
          {!footer && (
            <div className={compact ? 'p-2.5' : 'p-3.5'}>
              <p className="text-sm font-semibold text-ink truncate">
                {banner.headline}
              </p>
              <p className="text-[11px] text-ink-muted truncate mt-0.5 tabular-nums">
                {catLabel} · {sizeLabel}
              </p>
            </div>
          )}
        </>
      )}
      {footer && <div className="p-3.5 border-t border-line">{footer}</div>}
    </div>
  );
};
