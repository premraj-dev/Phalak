import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Sparkles, CheckCircle2, Zap } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Button } from '../components/Button';

export const PlansPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { subscription } = useApp();

  const used = subscription?.downloadsUsedToday || 0;
  const limit = subscription?.dailyLimit || 1;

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
        <h1 className="font-bold text-ink text-base">Plans & Usage</h1>
        <div className="w-9" />
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        <div className="bg-gradient-to-br from-primary to-primary-hover text-white p-6 rounded-2xl shadow-md">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/20 w-max px-3 py-1 rounded-full mb-3">
            <Zap className="w-3.5 h-3.5" /> Free Starter Plan
          </div>
          <h2 className="text-2xl font-bold mb-1">Active Account</h2>
          <p className="text-sm text-white/80 mb-6">Full access to AI banner generation under the free tier.</p>

          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-xs">
            <div className="flex justify-between text-xs font-medium mb-2">
              <span>Daily Generations Used</span>
              <span>{used} / {limit}</span>
            </div>
            <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
              <div
                className="bg-white h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, (used / limit) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-card p-4 rounded-2xl border border-line shadow-xs space-y-3">
          <h3 className="text-sm font-semibold text-ink">Plan Features</h3>
          <ul className="space-y-2 text-xs text-ink-muted">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" /> AI Banner Generation (Square, Portrait, Story)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" /> Multilingual Support (English, Hindi, Marathi)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" /> Automatic Shop Branding & Fact Protection
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" /> HD PNG Downloads & WhatsApp Sharing
            </li>
          </ul>
        </div>

        <div className="bg-subtle p-4 rounded-2xl border border-primary/20 text-center">
          <Sparkles className="w-6 h-6 text-primary mx-auto mb-2" />
          <h4 className="font-semibold text-ink text-sm mb-1">Premium Plan Coming Soon</h4>
          <p className="text-xs text-ink-muted">Advanced custom analytics and priority generation will be available soon.</p>
        </div>
      </div>

      <div className="p-4 bg-card border-t border-line">
        <Button variant="primary" fullWidth onClick={() => navigate(`/create${location.search}`)}>
          Create New Banner
        </Button>
      </div>
    </div>
  );
};
