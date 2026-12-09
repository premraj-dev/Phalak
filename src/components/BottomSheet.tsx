import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-[430px] max-h-[86dvh] bg-card rounded-t-[26px] shadow-2xl flex flex-col overflow-hidden animate-sheet-up border-t border-line"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-line" />
        </div>

        <div className="px-5 pt-2 pb-3 flex items-start justify-between gap-3 border-b border-line shrink-0">
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-ink leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-ink-muted mt-1 leading-snug">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 -me-2 -mt-1 rounded-xl flex items-center justify-center text-ink-muted hover:bg-subtle cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 pb-safe border-t border-line bg-card shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
