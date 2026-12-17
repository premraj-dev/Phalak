import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Sparkles, Type } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export const BannerEditorPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { latestResults, setLatestResults, showToast } = useApp();

  const activeBanner = latestResults[0] || null;

  const [headline, setHeadline] = useState(activeBanner?.headline || '');
  const [offerBadge, setOfferBadge] = useState(activeBanner?.offerBadge || '');
  const [ctaText, setCtaText] = useState(activeBanner?.ctaText || '');
  const [isSaving, setIsSaving] = useState(false);

  if (!activeBanner) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center p-6 text-center">
        <p className="text-sm text-ink-muted mb-4">No active banner found to edit.</p>
        <Button variant="primary" onClick={() => navigate(`/home${location.search}`)}>
          Go to Home
        </Button>
      </div>
    );
  }

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      const updated = latestResults.map((b, idx) => {
        if (idx === 0) {
          return {
            ...b,
            headline,
            offerBadge,
            ctaText,
          };
        }
        return b;
      });
      setLatestResults(updated);
      setIsSaving(false);
      showToast('Banner updated successfully!', 'success');
      navigate(`/results${location.search}`);
    }, 600);
  };

  return (
    <div className="min-h-full flex flex-col justify-between bg-surface animate-page-enter">
      <div className="p-4 border-b border-line flex items-center justify-between bg-card">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-surface text-ink transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-ink text-base">Edit Banner</h1>
        <div className="w-9" />
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-6">
        <div className="bg-card p-4 rounded-2xl border border-line shadow-xs text-center">
          <div className="w-32 h-32 mx-auto mb-3 bg-subtle rounded-xl overflow-hidden border border-line flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <p className="text-xs text-ink-muted">Live preview text update mode</p>
        </div>

        <div className="space-y-4 bg-card p-4 rounded-2xl border border-line shadow-xs">
          <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Type className="w-4 h-4 text-primary" /> Text & Offer Editing
          </h2>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Headline</label>
            <Input value={headline} onChange={(e) => setHeadline(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Offer Badge</label>
            <Input value={offerBadge} onChange={(e) => setOfferBadge(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Call to Action (CTA)</label>
            <Input value={ctaText} onChange={(e) => setCtaText(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="p-4 bg-card border-t border-line flex gap-3">
        <Button variant="secondary" fullWidth onClick={() => navigate(-1)}>
          Cancel
        </Button>
        <Button variant="primary" fullWidth loading={isSaving} onClick={handleSave}>
          Apply Changes
        </Button>
      </div>
    </div>
  );
};
