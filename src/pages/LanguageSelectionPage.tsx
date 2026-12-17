import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, Globe } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';
import { AppLanguage } from '../types';
import { Button } from '../components/Button';
import { BrandLogo } from '../components/BrandLogo';

export const LanguageSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, setLanguage, t } = useApp();
  const [selected, setSelected] = React.useState<AppLanguage>(language);

  const handleContinue = () => {
    setLanguage(selected);
    navigate(`/login${location.search}`);
  };

  return (
    <div className="min-h-full flex flex-col justify-between p-6 bg-surface animate-page-enter">
      <div>
        <div className="flex items-center justify-between mb-8">
          <BrandLogo size="sm" />
          <div className="w-9 h-9 rounded-full bg-primary-tint flex items-center justify-center text-primary">
            <Globe className="w-5 h-5" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-ink mb-1">Choose your language</h1>
        <p className="text-sm text-ink-muted mb-6">आपकी भाषा, आपका व्यवसाय — Select your preferred app language.</p>

        <div className="grid grid-cols-1 gap-3">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isSelected = selected === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setSelected(opt.code)}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all text-left ${
                  isSelected
                    ? 'border-primary bg-primary-tint shadow-xs'
                    : 'border-line bg-card hover:border-primary/40'
                }`}
              >
                <div>
                  <div className="font-semibold text-ink text-base">{opt.native}</div>
                  <div className="text-xs text-ink-muted">{opt.label}</div>
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                    isSelected ? 'bg-primary border-primary text-white' : 'border-line bg-surface'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-6 mt-6 border-t border-line">
        <Button variant="primary" fullWidth size="lg" onClick={handleContinue}>
          {t('continue') || 'Continue'}
        </Button>
      </div>
    </div>
  );
};
