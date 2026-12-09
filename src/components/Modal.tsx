import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  fullScreen?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  fullScreen = false,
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

  if (fullScreen) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Preview'}
      >
        <div
          className="w-full max-w-[430px] h-full sm:h-auto sm:max-h-[92dvh] flex flex-col justify-between p-4 animate-modal-pop"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2 pb-3 text-white">
            <span className="text-sm font-semibold truncate">{title}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-y-auto py-2">
            {children}
          </div>
          {footer && <div className="pt-4">{footer}</div>}
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
    >
      <div
        className="w-full max-w-[360px] bg-card rounded-[24px] shadow-2xl border border-line overflow-hidden animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="px-5 pt-5 pb-2 flex items-start justify-between gap-3">
            <h2 className="text-[17px] font-bold text-ink leading-snug">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 -me-1.5 -mt-1.5 rounded-xl flex items-center justify-center text-ink-muted hover:bg-subtle cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="px-5 py-3">{children}</div>
        {footer && (
          <div className="px-5 pb-5 pt-2 flex items-center gap-2.5 justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
