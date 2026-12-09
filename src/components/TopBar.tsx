import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../store/AppContext';

interface TopBarProps {
  title?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  onBack?: () => void;
  transparent?: boolean;
  bordered?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  left,
  right,
  onBack,
  transparent = false,
  bordered = true,
}) => {
  const { t } = useApp();

  return (
    <header
      className={`z-20 h-13 px-3 flex items-center justify-between gap-2 shrink-0 ${
        transparent
          ? 'bg-surface text-ink'
          : 'bg-primary text-primary-fg'
      } ${bordered && transparent ? 'border-b border-line' : ''}`}
    >
      <div className="flex items-center gap-1 min-w-0 flex-1">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={t('back')}
            className={`w-10 h-10 -ms-1 rounded-xl flex items-center justify-center active:scale-95 transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
              transparent
                ? 'text-ink hover:bg-subtle focus-visible:ring-primary'
                : 'text-primary-fg hover:bg-black/10 focus-visible:ring-primary-fg'
            }`}
          >
            <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </button>
        )}
        {left}
        {title && (
          <h1
            className={`text-[16px] font-bold tracking-tight truncate ps-1 ${
              transparent ? 'text-ink' : 'text-primary-fg'
            }`}
          >
            {title}
          </h1>
        )}
      </div>

      {right && <div className="flex items-center gap-1 shrink-0">{right}</div>}
    </header>
  );
};
