import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppLanguage,
  BannerDesign,
  BannerDraft,
  DevPresetId,
  ProcessingOverride,
  ShopProfile,
  SubscriptionState,
  ThemeMode,
  ToastItem,
} from '../types';
import {
  DEFAULT_RETURNING_SHOP,
  generateMockBannerPair,
  SEEDED_CREATIONS,
} from '../mock/data';
import {
  getLanguageMeta,
  isRtlLanguage,
  LANGUAGE_OPTIONS,
  translate,
} from '../i18n';

const STORAGE_KEY = 'phalak_state_v1';

function isValidAppLanguage(val: unknown): val is AppLanguage {
  return typeof val === 'string' && LANGUAGE_OPTIONS.some((o) => o.code === val);
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

interface PersistedState {
  isAuthenticated: boolean;
  phoneNumber: string;
  shopProfile: ShopProfile | null;
  creations: BannerDesign[];
  language: AppLanguage;
  theme: ThemeMode;
  subscription: SubscriptionState;
  latestResults: BannerDesign[];
}

const DEFAULT_SUBSCRIPTION: SubscriptionState = {
  trialActive: true,
  trialDaysLeft: 14,
  dailyLimit: 1,
  downloadsUsedToday: 0,
  lastDownloadDate: getTodayKey(),
  downloadedBatchIds: {},
  apiQuotaExceeded: false,
};

const DEFAULT_DRAFT: BannerDraft = {
  requirement: '',
  productPhotoUrl: null,
  category: 'special_offers',
  language: 'en',
  size: 'square',
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const today = getTodayKey();
      const sub: SubscriptionState = {
        ...DEFAULT_SUBSCRIPTION,
        ...(parsed.subscription || {}),
      };
      if (sub.lastDownloadDate !== today) {
        sub.downloadsUsedToday = 0;
        sub.lastDownloadDate = today;
      }
      return {
        isAuthenticated: Boolean(parsed.isAuthenticated),
        phoneNumber: parsed.phoneNumber || '',
        shopProfile: parsed.shopProfile || null,
        creations: Array.isArray(parsed.creations) ? parsed.creations : [],
        language: isValidAppLanguage(parsed.language) ? parsed.language : 'en',
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        subscription: sub,
        latestResults: Array.isArray(parsed.latestResults) ? parsed.latestResults : [],
      };
    }
  } catch {
    // Ignore corrupt localStorage and start fresh
  }
  return {
    isAuthenticated: false,
    phoneNumber: '',
    shopProfile: null,
    creations: [],
    language: 'en',
    theme: 'light',
    subscription: DEFAULT_SUBSCRIPTION,
    latestResults: [],
  };
}

interface AppContextValue {
  isAuthenticated: boolean;
  phoneNumber: string;
  shopProfile: ShopProfile | null;
  creations: BannerDesign[];
  language: AppLanguage;
  theme: ThemeMode;
  subscription: SubscriptionState;
  draft: BannerDraft;
  latestResults: BannerDesign[];
  processingOverride: ProcessingOverride;
  activeDevPreset: DevPresetId | null;
  toasts: ToastItem[];
  t: (key: string) => string;
  setLanguage: (lang: AppLanguage) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  login: (phone: string, mode: 'new' | 'returning') => 'setup' | 'home';
  logout: () => void;
  saveShopProfile: (profile: ShopProfile) => void;
  updateDraft: (patch: Partial<BannerDraft>) => void;
  resetDraft: (lang?: AppLanguage) => void;
  setLatestResults: (results: BannerDesign[]) => void;
  recordDownload: (banner: BannerDesign) => boolean;
  deleteCreation: (id: string) => void;
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  setProcessingOverride: (override: ProcessingOverride) => void;
  applyDevPreset: (preset: DevPresetId, navigate: (path: string) => void) => void;
  downloadsRemaining: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadInitialState(), []);

  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated);
  const [phoneNumber, setPhoneNumber] = useState(initial.phoneNumber);
  const [shopProfile, setShopProfile] = useState<ShopProfile | null>(initial.shopProfile);
  const [creations, setCreations] = useState<BannerDesign[]>(initial.creations);
  const [language, setLanguageState] = useState<AppLanguage>(initial.language);
  const [theme, setThemeState] = useState<ThemeMode>(initial.theme);
  const [subscription, setSubscription] = useState<SubscriptionState>(initial.subscription);
  const [latestResults, setLatestResults] = useState<BannerDesign[]>(initial.latestResults);
  const [draft, setDraft] = useState<BannerDraft>({
    ...DEFAULT_DRAFT,
    language: initial.shopProfile?.preferredLanguage || initial.language,
    customLanguage: initial.shopProfile?.customLanguage,
  });
  const [processingOverride, setProcessingOverride] = useState<ProcessingOverride>('auto');
  const [activeDevPreset, setActiveDevPreset] = useState<DevPresetId | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Sync HTML lang, dir (RTL for Urdu), and load ONLY the active language's script font
  useEffect(() => {
    const root = document.documentElement;
    const meta = getLanguageMeta(language);
    root.lang = language;
    root.dir = isRtlLanguage(language) ? 'rtl' : 'ltr';
    root.style.setProperty('--font-script', meta.fontFamily);

    const existingLink = document.getElementById('phalak-script-font') as HTMLLinkElement | null;
    if (meta.fontUrl) {
      if (existingLink) {
        if (existingLink.href !== meta.fontUrl) {
          existingLink.href = meta.fontUrl;
        }
      } else {
        const link = document.createElement('link');
        link.id = 'phalak-script-font';
        link.rel = 'stylesheet';
        link.href = meta.fontUrl;
        document.head.appendChild(link);
      }
    } else if (existingLink) {
      existingLink.remove();
    }
  }, [language]);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        isAuthenticated,
        phoneNumber,
        shopProfile,
        creations,
        language,
        theme,
        subscription,
        latestResults,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Handle quota error silently for large uploaded images
    }
  }, [
    isAuthenticated,
    phoneNumber,
    shopProfile,
    creations,
    language,
    theme,
    subscription,
    latestResults,
  ]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastItem['type'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast]
  );

  const t = useCallback((key: string) => translate(language, key), [language]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const login = useCallback(
    (phone: string, mode: 'new' | 'returning'): 'setup' | 'home' => {
      setIsAuthenticated(true);
      setPhoneNumber(phone);
      if (mode === 'returning') {
        const existingProfile: ShopProfile = shopProfile || {
          ...DEFAULT_RETURNING_SHOP,
          contactNumber: phone,
          preferredLanguage: language,
        };
        setShopProfile(existingProfile);
        if (creations.length === 0) {
          setCreations(SEEDED_CREATIONS);
        }
        return 'home';
      }
      // New customer
      setShopProfile(null);
      return 'setup';
    },
    [shopProfile, creations.length, language]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setProcessingOverride('auto');
  }, []);

  const saveShopProfile = useCallback((profile: ShopProfile) => {
    setShopProfile(profile);
    setDraft((prev) => ({
      ...prev,
      language: profile.preferredLanguage,
      customLanguage: profile.preferredLanguage === 'other' ? profile.customLanguage : undefined,
    }));
  }, []);

  const updateDraft = useCallback((patch: Partial<BannerDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDraft = useCallback(
    (lang?: AppLanguage) => {
      const nextLang = lang || shopProfile?.preferredLanguage || language;
      setDraft({
        ...DEFAULT_DRAFT,
        language: nextLang,
        customLanguage: nextLang === 'other' ? shopProfile?.customLanguage : undefined,
      });
    },
    [shopProfile?.preferredLanguage, shopProfile?.customLanguage, language]
  );

  const downloadsRemaining = Math.max(
    0,
    subscription.dailyLimit - subscription.downloadsUsedToday
  );

  const recordDownload = useCallback(
    (banner: BannerDesign): boolean => {
      const alreadyDownloadedSame =
        banner.downloaded ||
        subscription.downloadedBatchIds[banner.batchId] === banner.id ||
        creations.some((c) => c.id === banner.id && c.downloaded);

      if (!alreadyDownloadedSame && subscription.downloadsUsedToday >= subscription.dailyLimit) {
        return false;
      }

      if (!alreadyDownloadedSame) {
        setSubscription((prev) => ({
          ...prev,
          downloadsUsedToday: prev.downloadsUsedToday + 1,
          lastDownloadDate: getTodayKey(),
          downloadedBatchIds: {
            ...prev.downloadedBatchIds,
            [banner.batchId]: banner.id,
          },
        }));
      }

      const updatedBanner: BannerDesign = { ...banner, downloaded: true };

      setLatestResults((prev) =>
        prev.map((item) => (item.id === banner.id ? updatedBanner : item))
      );

      setCreations((prev) => {
        const exists = prev.some((item) => item.id === banner.id);
        if (exists) {
          return prev.map((item) => (item.id === banner.id ? updatedBanner : item));
        }
        return [updatedBanner, ...prev];
      });

      return true;
    },
    [subscription, creations]
  );

  const deleteCreation = useCallback((id: string) => {
    setCreations((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const applyDevPreset = useCallback(
    (preset: DevPresetId, navigate: (path: string) => void) => {
      setActiveDevPreset(preset);
      const ensureProfile = shopProfile || DEFAULT_RETURNING_SHOP;
      const sampleDraft: BannerDraft = {
        requirement:
          draft.requirement.trim() ||
          'Diwali Mega Sale! Flat 30% off on silk sarees starting ₹999. Valid till Sunday.',
        productPhotoUrl: draft.productPhotoUrl,
        category: 'festivals',
        language,
        size: 'square',
      };

      switch (preset) {
        case 'new_customer':
          setIsAuthenticated(false);
          setPhoneNumber('');
          setShopProfile(null);
          setCreations([]);
          setLatestResults([]);
          setProcessingOverride('auto');
          setSubscription({ ...DEFAULT_SUBSCRIPTION, lastDownloadDate: getTodayKey() });
          navigate('/');
          showToast('Dev state: New customer', 'info');
          break;

        case 'returning_customer':
          setIsAuthenticated(true);
          setPhoneNumber(ensureProfile.contactNumber);
          setShopProfile(ensureProfile);
          setCreations(SEEDED_CREATIONS);
          setProcessingOverride('auto');
          setSubscription({
            ...DEFAULT_SUBSCRIPTION,
            trialActive: true,
            trialDaysLeft: 11,
            downloadsUsedToday: 0,
            apiQuotaExceeded: false,
            lastDownloadDate: getTodayKey(),
          });
          navigate('/home');
          showToast('Dev state: Returning customer', 'info');
          break;

        case 'empty_gallery':
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setCreations([]);
          setProcessingOverride('auto');
          navigate('/creations');
          showToast('Dev state: Empty gallery', 'info');
          break;

        case 'generating':
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setDraft(sampleDraft);
          setProcessingOverride('generating');
          navigate('/processing');
          showToast('Dev state: Generating (stage 2)', 'info');
          break;

        case 'validating':
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setDraft(sampleDraft);
          setProcessingOverride('validating');
          navigate('/processing');
          showToast('Dev state: Validating (stage 3)', 'info');
          break;

        case 'correcting':
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setDraft(sampleDraft);
          setProcessingOverride('correcting');
          navigate('/processing');
          showToast('Dev state: Correcting & rechecking', 'warning');
          break;

        case 'success': {
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setProcessingOverride('auto');
          setSubscription((prev) => ({
            ...prev,
            downloadsUsedToday: 0,
            apiQuotaExceeded: false,
            trialActive: true,
            downloadedBatchIds: {},
          }));
          const pair = generateMockBannerPair(sampleDraft, ensureProfile);
          setLatestResults(pair);
          navigate('/results');
          showToast('Dev state: Success (2 banners ready)', 'success');
          break;
        }

        case 'generation_failure':
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setDraft(sampleDraft);
          setProcessingOverride('failure');
          navigate('/processing');
          showToast('Dev state: Generation failure', 'error');
          break;

        case 'daily_limit_reached': {
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setProcessingOverride('auto');
          const pair =
            latestResults.length === 2
              ? latestResults
              : generateMockBannerPair(sampleDraft, ensureProfile);
          const firstDownloaded = { ...pair[0], downloaded: true };
          const secondLocked = { ...pair[1], downloaded: false };
          setLatestResults([firstDownloaded, secondLocked]);
          setCreations((prev) =>
            prev.some((c) => c.id === firstDownloaded.id) ? prev : [firstDownloaded, ...prev]
          );
          setSubscription((prev) => ({
            ...prev,
            trialActive: true,
            apiQuotaExceeded: false,
            downloadsUsedToday: 1,
            dailyLimit: 1,
            lastDownloadDate: getTodayKey(),
            downloadedBatchIds: {
              ...prev.downloadedBatchIds,
              [firstDownloaded.batchId]: firstDownloaded.id,
            },
          }));
          navigate('/results');
          showToast('Dev state: Daily limit reached', 'warning');
          break;
        }

        case 'api_quota_exceeded':
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setSubscription((prev) => ({ ...prev, apiQuotaExceeded: true }));
          setProcessingOverride('quota_exceeded');
          navigate('/processing');
          showToast('Dev state: API quota exceeded', 'error');
          break;

        case 'free_trial_active':
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setProcessingOverride('auto');
          setSubscription((prev) => ({
            ...prev,
            trialActive: true,
            trialDaysLeft: 12,
            apiQuotaExceeded: false,
            downloadsUsedToday: 0,
          }));
          navigate('/home');
          showToast('Dev state: Free trial active', 'success');
          break;

        case 'free_trial_expired':
          setIsAuthenticated(true);
          setShopProfile(ensureProfile);
          setProcessingOverride('auto');
          setSubscription((prev) => ({
            ...prev,
            trialActive: false,
            trialDaysLeft: 0,
          }));
          navigate('/home');
          showToast('Dev state: Free trial expired', 'warning');
          break;
      }
    },
    [shopProfile, draft, language, latestResults, showToast]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      isAuthenticated,
      phoneNumber,
      shopProfile,
      creations,
      language,
      theme,
      subscription,
      draft,
      latestResults,
      processingOverride,
      activeDevPreset,
      toasts,
      t,
      setLanguage,
      setTheme,
      toggleTheme,
      login,
      logout,
      saveShopProfile,
      updateDraft,
      resetDraft,
      setLatestResults,
      recordDownload,
      deleteCreation,
      showToast,
      dismissToast,
      setProcessingOverride,
      applyDevPreset,
      downloadsRemaining,
    }),
    [
      isAuthenticated,
      phoneNumber,
      shopProfile,
      creations,
      language,
      theme,
      subscription,
      draft,
      latestResults,
      processingOverride,
      activeDevPreset,
      toasts,
      t,
      setLanguage,
      setTheme,
      toggleTheme,
      login,
      logout,
      saveShopProfile,
      updateDraft,
      resetDraft,
      recordDownload,
      deleteCreation,
      showToast,
      dismissToast,
      applyDevPreset,
      downloadsRemaining,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
