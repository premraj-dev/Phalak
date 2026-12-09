import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const iconBox =
    size === 'sm' ? 'w-8 h-8 rounded-xl' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      <div
        className={`${iconBox} bg-primary text-primary-fg flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 28 28" className="w-[62%] h-[62%]" fill="none">
          <rect
            x="3.5"
            y="4.5"
            width="21"
            height="15"
            rx="3.5"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M8 10h8M8 14h5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M19 10.5L20.5 14L17.5 14L19 10.5Z"
            fill="var(--color-accent)"
          />
          <path
            d="M7 23.5L14 19.5L21 23.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showText && (
        <span
          className={`${textSize} font-extrabold tracking-tight text-ink whitespace-nowrap inline-flex items-baseline gap-1.5`}
        >
          <span>Phalak</span>
          <span className="text-[0.82em] font-bold text-primary">
            फलक
          </span>
        </span>
      )}
    </div>
  );
};
