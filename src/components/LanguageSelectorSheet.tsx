import React from 'react';
import { Check } from 'lucide-react';
import { AppLanguage, BannerLanguageChoice } from '../types';
import { LANGUAGE_OPTIONS } from '../i18n';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { useApp } from '../store/AppContext';

interface LanguageSelectorSheetProps {
  open: boolean;
  onClose: () => void;
  value: BannerLanguageChoice;
  onSelect: (lang: BannerLanguageChoice) => void;
  includeOther?: boolean;
  title?: string;
  subtitle?: string;
}

export const LanguageSelectorSheet: React.FC<LanguageSelectorSheetProps> = ({
  open,
  onClose,
  value,
  onSelect,
  includeOther = false,
  title,
  subtitle,
}) => {
  const { t } = useApp();

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={title || t('langSheetTitle')}
      subtitle={subtitle || t('langSheetSubtitle')}
      footer={
        <Button variant="outline" fullWidth onClick={onClose}>
          {t('close')}
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        {LANGUAGE_OPTIONS.map((opt) => {
          const active = value === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              onClick={() => {
                onSelect(opt.code as AppLanguage);
                onClose();
              }}
              className={`min-h-[52px] px-3 py-2 rounded-2xl border text-start flex items-center justify-between gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-primary-tint border-primary text-primary ring-1 ring-primary/20'
                  : 'bg-card border-line text-ink hover:border-primary/50'
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug truncate">{opt.native}</p>
                {opt.native !== opt.label && (
                  <p className="text-[11px] text-ink-muted leading-tight truncate">
                    {opt.label}
                  </p>
                )}
              </div>
              {active && <Check className="w-4 h-4 text-primary shrink-0" strokeWidth={2.6} />}
            </button>
          );
        })}

        {includeOther && (
          <button
            type="button"
            onClick={() => {
              onSelect('other');
              onClose();
            }}
            className={`min-h-[52px] px-3 py-2 rounded-2xl border text-start flex items-center justify-between gap-2 transition-all cursor-pointer ${
              value === 'other'
                ? 'bg-primary-tint border-primary text-primary ring-1 ring-primary/20'
                : 'bg-card border-line text-ink hover:border-primary/50'
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-bold leading-snug truncate">{t('langOther')}</p>
            </div>
            {value === 'other' && (
              <Check className="w-4 h-4 text-primary shrink-0" strokeWidth={2.6} />
            )}
          </button>
        )}
      </div>
    </BottomSheet>
  );
};
