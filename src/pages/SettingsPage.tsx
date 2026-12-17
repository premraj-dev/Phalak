import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Globe, Store, Zap, HelpCircle, FileText, Shield, LogOut, ChevronRight } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Button } from '../components/Button';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, language, setLanguage, shopProfile } = useApp();

  const handleLogout = () => {
    logout();
    navigate(`/login${location.search}`);
  };

  return (
    <div className="min-h-full flex flex-col justify-between bg-surface animate-page-enter">
      <div className="p-4 border-b border-line flex items-center justify-between bg-card">
        <button
          onClick={() => navigate(`/home${location.search}`)}
          className="p-2 rounded-lg hover:bg-surface text-ink transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-ink text-base">Settings & Help</h1>
        <div className="w-9" />
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        <div className="bg-card p-4 rounded-2xl border border-line shadow-xs">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-primary-tint text-primary flex items-center justify-center font-bold text-lg">
              {shopProfile?.shopName ? shopProfile.shopName.charAt(0).toUpperCase() : 'P'}
            </div>
            <div>
              <h2 className="font-bold text-ink text-base">{shopProfile?.shopName || 'Phalak Shop'}</h2>
              <p className="text-xs text-ink-muted">{shopProfile?.contactNumber || 'No phone registered'}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-line shadow-xs overflow-hidden divide-y divide-line">
          <button
            onClick={() => navigate(`/shop${location.search}`)}
            className="w-full flex items-center justify-between p-4 hover:bg-subtle transition-colors text-left"
          >
            <div className="flex items-center gap-3 text-ink text-sm font-medium">
              <Store className="w-4 h-4 text-primary" /> My Shop Profile
            </div>
            <ChevronRight className="w-4 h-4 text-ink-muted" />
          </button>

          <button
            onClick={() => navigate(`/plans${location.search}`)}
            className="w-full flex items-center justify-between p-4 hover:bg-subtle transition-colors text-left"
          >
            <div className="flex items-center gap-3 text-ink text-sm font-medium">
              <Zap className="w-4 h-4 text-primary" /> Plans & Usage
            </div>
            <ChevronRight className="w-4 h-4 text-ink-muted" />
          </button>

          <button
            onClick={() => navigate(`/language${location.search}`)}
            className="w-full flex items-center justify-between p-4 hover:bg-subtle transition-colors text-left"
          >
            <div className="flex items-center gap-3 text-ink text-sm font-medium">
              <Globe className="w-4 h-4 text-primary" /> App Language ({language.toUpperCase()})
            </div>
            <ChevronRight className="w-4 h-4 text-ink-muted" />
          </button>
        </div>

        <div className="bg-card rounded-2xl border border-line shadow-xs overflow-hidden divide-y divide-line">
          <div className="p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">Support & Legal</h3>
            <div className="space-y-2 text-xs text-ink">
              <div className="flex items-center gap-2 py-1">
                <HelpCircle className="w-4 h-4 text-primary" /> How to use Phalak
              </div>
              <div className="flex items-center gap-2 py-1">
                <FileText className="w-4 h-4 text-primary" /> Terms of Use
              </div>
              <div className="flex items-center gap-2 py-1">
                <Shield className="w-4 h-4 text-primary" /> Privacy Policy
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-card border-t border-line">
        <Button variant="secondary" fullWidth onClick={handleLogout} className="text-error border-error/30 hover:bg-error/10">
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </div>
    </div>
  );
};
