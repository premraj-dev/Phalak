import React, { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import { DevPresetId } from '../types';

const DEV_PRESETS: { id: DevPresetId; label: string; group: string }[] = [
  { id: 'new_customer', label: 'New customer', group: 'Account' },
  { id: 'returning_customer', label: 'Returning customer', group: 'Account' },
  { id: 'empty_gallery', label: 'Empty gallery', group: 'Gallery' },
  { id: 'generating', label: 'Generating', group: 'AI Pipeline' },
  { id: 'validating', label: 'Validating', group: 'AI Pipeline' },
  { id: 'correcting', label: 'Correcting', group: 'AI Pipeline' },
  { id: 'success', label: 'Success (2 banners)', group: 'AI Pipeline' },
  { id: 'generation_failure', label: 'Generation failure', group: 'Errors' },
  { id: 'api_quota_exceeded', label: 'API quota exceeded', group: 'Errors' },
  { id: 'daily_limit_reached', label: 'Daily limit reached', group: 'Limits & Trial' },
  { id: 'free_trial_active', label: 'Free trial active', group: 'Limits & Trial' },
  { id: 'free_trial_expired', label: 'Free trial expired', group: 'Limits & Trial' },
];

export const DevPanel: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { applyDevPreset, activeDevPreset, theme, toggleTheme } = useApp();
  const [open, setOpen] = useState(false);

  const params = new URLSearchParams(location.search);
  const isDevEnabled = params.get('dev') === '1';

  if (!isDevEnabled) return null;

  const navigateKeepingDev = (path: string) => {
    navigate(`${path}?dev=1`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Dev State Panel"
        className="fixed bottom-5 end-5 z-50 h-11 px-3.5 rounded-xl bg-primary text-primary-fg text-xs font-bold shadow-xl flex items-center gap-2 hover:bg-primary-hover active:scale-95 transition-all cursor-pointer border border-line"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        <span>Dev States</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end sm:p-5 bg-black/50 backdrop-blur-[1px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[380px] max-h-[82dvh] bg-card rounded-t-[24px] sm:rounded-[22px] shadow-2xl border border-line flex flex-col overflow-hidden animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-line flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-ink">
                  UI State Switcher (?dev=1)
                </h2>
                <p className="text-[11px] text-ink-muted">
                  Toggle all 12 prototype states instantly
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close dev panel"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-ink-muted hover:bg-subtle cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 overflow-y-auto space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {DEV_PRESETS.map((preset) => {
                  const active = activeDevPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        applyDevPreset(preset.id, navigateKeepingDev);
                        setOpen(false);
                      }}
                      className={`text-start px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-primary border-primary text-primary-fg'
                          : 'bg-subtle border-line text-ink hover:border-primary'
                      }`}
                    >
                      <span className="block truncate">{preset.label}</span>
                      <span
                        className={`block text-[10px] font-medium mt-0.5 ${
                          active ? 'opacity-85' : 'text-ink-muted'
                        }`}
                      >
                        {preset.group}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-line flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">
                  Theme: {theme === 'dark' ? 'Dark' : 'Light'}
                </span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-subtle text-ink cursor-pointer"
                >
                  Toggle {theme === 'dark' ? 'Light' : 'Dark'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
