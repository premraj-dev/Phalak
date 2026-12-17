import React, { useEffect, useMemo, useState } from 'react';
import { BannerDesign } from '../types';
import { Phone, MapPin } from 'lucide-react';
import { formatIndianPhone } from '../utils/fileUtils';
import { useApp } from '../store/AppContext';
import { getCachedRenderedBanner, renderBannerToPng } from '../lib/renderBanner';

interface BannerArtworkProps {
  banner: BannerDesign;
  compact?: boolean;
  forceAspect?: 'auto' | 'square' | 'whatsapp' | 'story' | 'card';
  className?: string;
}

const DecorativeMotif: React.FC<{
  motif: BannerDesign['motif'];
  color: string;
  opacity?: number;
}> = ({ motif, color, opacity = 0.16 }) => {
  if (motif === 'diya') {
    return (
      <svg
        viewBox="0 0 180 180"
        className="w-full h-full"
        fill="none"
        style={{ opacity }}
        aria-hidden="true"
      >
        <circle cx="90" cy="90" r="80" stroke={color} strokeWidth="2" strokeDasharray="6 6" />
        <circle cx="90" cy="90" r="58" stroke={color} strokeWidth="1.5" />
        <path
          d="M90 28C103 48 103 65 90 78C77 65 77 48 90 28Z"
          fill={color}
        />
        <path
          d="M38 102C48 134 72 146 90 146C108 146 132 134 142 102C122 114 58 114 38 102Z"
          fill={color}
        />
        <path d="M90 10V20M148 34L140 42M32 34L40 42M164 82H154M26 82H16" stroke={color} strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === 'lotus') {
    return (
      <svg viewBox="0 0 180 180" className="w-full h-full" fill="none" style={{ opacity }} aria-hidden="true">
        <path d="M90 24C110 56 110 92 90 120C70 92 70 56 90 24Z" fill={color} />
        <path d="M90 120C112 88 136 70 156 64C144 98 122 122 90 120Z" fill={color} />
        <path d="M90 120C68 88 44 70 24 64C36 98 58 122 90 120Z" fill={color} />
        <path d="M90 126C124 114 150 116 168 126C146 144 118 148 90 126Z" fill={color} />
        <path d="M90 126C56 114 30 116 12 126C34 144 62 148 90 126Z" fill={color} />
        <circle cx="90" cy="90" r="84" stroke={color} strokeWidth="1.5" strokeDasharray="3 5" />
      </svg>
    );
  }
  if (motif === 'burst') {
    return (
      <svg viewBox="0 0 180 180" className="w-full h-full" fill="none" style={{ opacity }} aria-hidden="true">
        <polygon
          points="90,8 109,52 156,34 134,78 174,104 126,116 132,166 90,136 48,166 54,116 6,104 46,78 24,34 71,52"
          fill={color}
        />
      </svg>
    );
  }
  if (motif === 'arch') {
    return (
      <svg viewBox="0 0 180 180" className="w-full h-full" fill="none" style={{ opacity }} aria-hidden="true">
        <path
          d="M22 164V76C22 38 52 16 90 16C128 16 158 38 158 76V164"
          stroke={color}
          strokeWidth="6"
        />
        <path
          d="M42 164V82C42 52 63 36 90 36C117 36 138 52 138 82V164"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
        <circle cx="90" cy="76" r="14" fill={color} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 180" className="w-full h-full" fill="none" style={{ opacity }} aria-hidden="true">
      <circle cx="90" cy="90" r="76" stroke={color} strokeWidth="2.5" />
      <circle cx="90" cy="90" r="54" stroke={color} strokeWidth="1.5" strokeDasharray="8 6" />
      <path d="M90 32L101 79L148 90L101 101L90 148L79 101L32 90L79 79L90 32Z" fill={color} />
    </svg>
  );
};

export const BannerArtwork: React.FC<BannerArtworkProps> = ({
  banner,
  compact = false,
  forceAspect = 'auto',
  className = '',
}) => {
  const { language, shopProfile } = useApp();
  const isWelcomeSample = banner.id.startsWith('welcome-');
  const resolvedLogoUrl = banner.shopLogoUrl || shopProfile?.logoUrl || null;
  const effectiveBanner = useMemo<BannerDesign>(
    () =>
      !isWelcomeSample && !banner.shopLogoUrl && resolvedLogoUrl
        ? {
            ...banner,
            shopLogoUrl: resolvedLogoUrl,
            renderedPngUrl: undefined,
            pngStorageUrl: undefined,
          }
        : banner,
    [banner, isWelcomeSample, resolvedLogoUrl]
  );

  const [pngSrc, setPngSrc] = useState<string | null>(() => {
    if (isWelcomeSample) return null;
    if (effectiveBanner.renderedPngUrl) return effectiveBanner.renderedPngUrl;
    if (effectiveBanner.pngStorageUrl) return effectiveBanner.pngStorageUrl;
    const cached = getCachedRenderedBanner(effectiveBanner, language);
    return cached?.dataUrl || null;
  });
  const [storageFailed, setStorageFailed] = useState(false);

  useEffect(() => {
    if (isWelcomeSample) {
      setPngSrc(null);
      return;
    }

    const directUrl =
      effectiveBanner.renderedPngUrl ||
      (!storageFailed ? effectiveBanner.pngStorageUrl : undefined);
    if (directUrl) {
      setPngSrc(directUrl);
      return;
    }

    const cached = getCachedRenderedBanner(effectiveBanner, language);
    if (cached) {
      setPngSrc(cached.dataUrl);
      return;
    }

    let cancelled = false;
    renderBannerToPng(effectiveBanner, language)
      .then((res) => {
        if (!cancelled) setPngSrc(res.dataUrl);
      })
      .catch(() => {
        // Keep lightweight fallback artwork if canvas fails
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveBanner, language, isWelcomeSample, storageFailed]);

  const aspectKey = forceAspect === 'auto' ? banner.size : forceAspect;
  const aspectClass =
    aspectKey === 'story'
      ? isWelcomeSample
        ? 'aspect-[9/14]'
        : 'aspect-[9/16]'
      : aspectKey === 'whatsapp'
      ? isWelcomeSample
        ? 'aspect-[16/10]'
        : 'aspect-[4/5]'
      : aspectKey === 'card'
      ? 'aspect-[4/3]'
      : 'aspect-square';

  if (pngSrc) {
    return (
      <div className={`relative w-full overflow-hidden select-none bg-subtle ${aspectClass} ${className}`}>
        <img
          src={pngSrc}
          alt={banner.headline || banner.shopName}
          referrerPolicy="no-referrer"
          onError={() => {
            if (banner.pngStorageUrl && pngSrc === banner.pngStorageUrl && !storageFailed) {
              setStorageFailed(true);
              setPngSrc(null);
            }
          }}
          className={`w-full h-full ${
            aspectKey === 'card' ? 'object-cover' : 'object-contain'
          }`}
        />
      </div>
    );
  }

  const isLight = banner.themeStyle === 'light';
  const isWarm = banner.themeStyle === 'warm';
  const isVibrant = banner.themeStyle === 'vibrant';

  const bgGradient = isLight
    ? `linear-gradient(145deg, #FFFFFF 0%, #F1F4FB 58%, ${banner.primaryColor}1A 100%)`
    : isWarm
    ? `linear-gradient(140deg, ${banner.primaryColor} 0%, #7C2D12 58%, #2E1005 100%)`
    : isVibrant
    ? `linear-gradient(135deg, ${banner.primaryColor} 0%, #1E1B4B 65%, #090D1F 100%)`
    : `linear-gradient(145deg, ${banner.primaryColor} 0%, #171923 100%)`;

  const initialLetter = (banner.shopName.trim()[0] || 'B').toUpperCase();
  const isHorizontal = aspectKey === 'whatsapp' || aspectKey === 'card';
  const isStory = aspectKey === 'story';

  return (
    <div
      className={`relative w-full overflow-hidden select-none flex flex-col justify-between ${aspectClass} ${className}`}
      style={{
        background: bgGradient,
        color: isLight ? '#101828' : '#FFFFFF',
      }}
    >
      {/* Subtle geometric corner lines */}
      <div
        className={`pointer-events-none absolute ${
          compact ? 'inset-2 rounded-lg' : 'inset-3 rounded-2xl'
        } border ${isLight ? 'border-slate-900/10' : 'border-white/20'}`}
      />

      {/* Indian festive corner ornament for festive variant */}
      {banner.variant === 'festive' && !compact && (
        <>
          <div
            className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full blur-2xl"
            style={{ backgroundColor: banner.accentColor, opacity: 0.24 }}
          />
          <svg
            viewBox="0 0 120 20"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-4 opacity-35"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 0C15 16 30 16 40 0C50 16 70 16 80 0C90 16 105 16 120 0"
              stroke={banner.accentColor}
              strokeWidth="2.5"
            />
          </svg>
        </>
      )}

      {/* Subtle ambient accent blob */}
      <div
        className={`pointer-events-none absolute ${
          isHorizontal ? '-right-6 top-1/2 -translate-y-1/2 w-36 h-36' : '-right-8 -bottom-6 w-44 h-44'
        }`}
      >
        <DecorativeMotif
          motif={banner.motif}
          color={isLight ? banner.primaryColor : banner.accentColor}
          opacity={isLight ? 0.11 : 0.18}
        />
      </div>

      {/* Top row: Shop Logo + Name */}
      <div
        className={`relative z-10 flex items-center justify-between gap-2 ${
          compact ? 'px-3 pt-3' : 'px-5 pt-5'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {banner.shopLogoUrl ? (
            <img
              src={banner.shopLogoUrl}
              alt={banner.shopName}
              referrerPolicy="no-referrer"
              className={`${
                compact ? 'w-6 h-6 rounded-md' : 'w-8 h-8 rounded-lg'
              } object-cover bg-white ring-1 ring-black/10 shrink-0`}
            />
          ) : (
            <div
              className={`${
                compact ? 'w-6 h-6 rounded-md text-[10px]' : 'w-8 h-8 rounded-lg text-xs'
              } font-extrabold flex items-center justify-center shrink-0 shadow-xs`}
              style={{
                backgroundColor: isLight ? banner.primaryColor : 'rgba(255,255,255,0.16)',
                color: '#FFFFFF',
                border: isLight ? 'none' : '1px solid rgba(255,255,255,0.28)',
              }}
            >
              {initialLetter}
            </div>
          )}
          <div className="min-w-0">
            <p
              className={`${
                compact ? 'text-[10px]' : 'text-xs'
              } font-bold leading-tight truncate`}
            >
              {banner.shopName}
            </p>
            {banner.tagline && !compact && (
              <p
                className={`text-[10px] leading-tight truncate mt-0.5 ${
                  isLight ? 'text-slate-500' : 'text-white/75'
                }`}
              >
                {banner.tagline}
              </p>
            )}
          </div>
        </div>

        {/* Accent stripe marker */}
        {!compact && (
          <span
            className="text-[10px] font-extrabold tracking-wide px-2 py-0.5 rounded-md shrink-0"
            style={{
              backgroundColor: isLight ? `${banner.primaryColor}14` : 'rgba(255,255,255,0.14)',
              color: isLight ? banner.primaryColor : '#FFFFFF',
            }}
          >
            {banner.ctaText}
          </span>
        )}
      </div>

      {/* Main Content Body */}
      <div
        className={`relative z-10 flex ${
          banner.productPhotoUrl && isHorizontal
            ? 'flex-row items-center gap-3'
            : 'flex-col justify-center'
        } my-auto ${compact ? 'px-3 py-1.5' : isStory ? 'px-6 py-8' : 'px-5 py-3'}`}
      >
        <div className="flex-1 min-w-0">
          {/* Offer Stamp */}
          <div
            className={`inline-block font-extrabold tracking-wide ${
              compact
                ? 'text-[9px] px-1.5 py-0.5 rounded mb-1'
                : 'text-[11px] px-2.5 py-1 rounded-lg mb-2.5'
            } shadow-xs`}
            style={{
              backgroundColor: isLight ? banner.primaryColor : banner.accentColor,
              color: isLight ? '#FFFFFF' : '#111827',
            }}
          >
            {banner.offerBadge}
          </div>

          {/* Headline */}
          <h3
            className={`font-extrabold tracking-tight leading-[1.12] [text-wrap:balance] ${
              compact
                ? 'text-xs line-clamp-2'
                : isStory
                ? 'text-[28px]'
                : isHorizontal
                ? 'text-[20px]'
                : 'text-[24px]'
            }`}
          >
            {banner.headline}
          </h3>

          {/* Subheadline */}
          <p
            className={`${
              compact
                ? 'text-[9px] mt-1 line-clamp-2'
                : isStory
                ? 'text-sm mt-3'
                : 'text-xs mt-1.5 line-clamp-2'
            } leading-snug ${isLight ? 'text-slate-600' : 'text-white/85'}`}
          >
            {banner.subheadline}
          </p>

          {/* Price Block */}
          <div
            className={`inline-flex items-center font-extrabold tabular-nums ${
              compact
                ? 'mt-1.5 text-[10px] px-2 py-0.5 rounded-md'
                : isStory
                ? 'mt-5 text-lg px-4 py-2 rounded-xl'
                : 'mt-3 text-sm px-3 py-1.5 rounded-xl'
            } shadow-sm`}
            style={{
              backgroundColor: isLight ? '#101828' : '#FFFFFF',
              color: isLight ? '#FFFFFF' : banner.primaryColor,
            }}
          >
            {banner.priceText}
          </div>
        </div>

        {/* Optional uploaded product photo */}
        {banner.productPhotoUrl && (
          <div
            className={`overflow-hidden border-2 shadow-md shrink-0 bg-white ${
              isLight ? 'border-white' : 'border-white/75'
            } ${
              compact
                ? 'w-12 h-12 rounded-lg mt-1.5'
                : isHorizontal
                ? 'w-24 h-24 rounded-2xl'
                : isStory
                ? 'w-full h-44 rounded-2xl mt-5'
                : 'w-24 h-24 rounded-2xl self-end -mt-12'
            }`}
          >
            <img
              src={banner.productPhotoUrl}
              alt={banner.headline}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Footer Strip: Phone + Address */}
      <div
        className={`relative z-10 flex items-center justify-between gap-2 border-t ${
          isLight
            ? 'border-slate-900/10 bg-white/75 text-slate-800'
            : 'border-white/15 bg-black/25 text-white'
        } ${compact ? 'px-3 py-1.5 text-[8px]' : 'px-5 py-2.5 text-[11px]'}`}
      >
        <span
          dir="ltr"
          className="inline-flex items-center gap-1 font-bold tabular-nums whitespace-nowrap shrink-0"
        >
          <Phone className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} aria-hidden="true" />
          +91 {formatIndianPhone(banner.contactNumber)}
        </span>
        {banner.address && (
          <span
            className={`inline-flex items-center gap-1 truncate ${
              isLight ? 'text-slate-600' : 'text-white/80'
            }`}
          >
            <MapPin className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} shrink-0`} aria-hidden="true" />
            <span className="truncate">{banner.address}</span>
          </span>
        )}
      </div>
    </div>
  );
};
