import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AppLanguage,
  BannerDesign,
  BannerDraft,
  DevPresetId,
  ProcessingOverride,
  ShopCategory,
  ShopProfile,
  SubscriptionState,
  ThemeMode,
  ToastItem,
} from '../types';
import {
  DEFAULT_RETURNING_SHOP,
  generateMockBannerPair,
  SEEDED_CREATIONS,
  SHOP_CATEGORIES,
} from '../mock/data';
import {
  getLanguageMeta,
  isRtlLanguage,
  LANGUAGE_OPTIONS,
  translate,
} from '../i18n';
import {
  isSupabaseConfigured,
  phoneToDerivedEmail,
  supabase,
} from '../lib/supabase';

const PREFS_STORAGE_KEY = 'phalak_prefs_v1';

function isValidAppLanguage(val: unknown): val is AppLanguage {
  return typeof val === 'string' && LANGUAGE_OPTIONS.some((o) => o.code === val);
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

interface StoredPrefs {
  language: AppLanguage;
  theme: ThemeMode;
  lastPhone: string;
  demoMode: boolean;
  wasAuthed: boolean;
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

function loadPrefs(): StoredPrefs {
  const urlDemo =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('demo') === '1';
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
      return {
        language: isValidAppLanguage(parsed.language) ? parsed.language : 'en',
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        lastPhone: typeof parsed.lastPhone === 'string' ? parsed.lastPhone : '',
        demoMode: urlDemo || Boolean(parsed.demoMode),
        wasAuthed: Boolean(parsed.wasAuthed),
      };
    }
  } catch {
    // Ignore corrupt localStorage
  }
  return {
    language: 'en',
    theme: 'light',
    lastPhone: '',
    demoMode: urlDemo,
    wasAuthed: false,
  };
}

function savePrefsPatch(patch: Partial<StoredPrefs>): void {
  try {
    const current = loadPrefs();
    localStorage.setItem(
      PREFS_STORAGE_KEY,
      JSON.stringify({ ...current, ...patch })
    );
  } catch {
    // Ignore storage errors
  }
}

function mapShopRowToProfile(row: Record<string, any>): ShopProfile {
  const rawCat = String(row.category || 'Clothing');
  const isKnownCat = SHOP_CATEGORIES.includes(rawCat as ShopCategory);
  const category: ShopCategory = isKnownCat ? (rawCat as ShopCategory) : 'Other';

  const rawLang = String(row.language || 'en');
  const isKnownLang = isValidAppLanguage(rawLang);

  return {
    shopName: String(row.name || ''),
    category,
    customCategory:
      category === 'Other'
        ? String(row.other_category || (!isKnownCat ? rawCat : '')).trim() || undefined
        : undefined,
    logoUrl: row.logo_url ? String(row.logo_url) : null,
    productPhotos: [],
    brandColor: String(row.brand_color || '#1E4FD8'),
    contactNumber: String(row.phone || ''),
    address: String(row.address || ''),
    preferredLanguage: isKnownLang ? rawLang : 'other',
    customLanguage: isKnownLang ? undefined : rawLang,
    tagline: String(row.tagline || ''),
  };
}

function parseTodayUsage(data: unknown, fallbackLimit = 1): {
  used: number;
  limit: number;
} {
  if (typeof data === 'number' && Number.isFinite(data)) {
    return { used: Math.max(0, data), limit: fallbackLimit };
  }
  const row = Array.isArray(data) ? data[0] : data;
  if (row && typeof row === 'object') {
    const obj = row as Record<string, unknown>;
    const limit =
      typeof obj.daily_limit === 'number'
        ? obj.daily_limit
        : typeof obj.limit === 'number'
        ? obj.limit
        : fallbackLimit;
    if (typeof obj.remaining === 'number') {
      return {
        used: Math.max(0, limit - obj.remaining),
        limit,
      };
    }
    const used =
      typeof obj.used === 'number'
        ? obj.used
        : typeof obj.downloads_used === 'number'
        ? obj.downloads_used
        : typeof obj.count === 'number'
        ? obj.count
        : 0;
    return { used: Math.max(0, used), limit };
  }
  return { used: 0, limit: fallbackLimit };
}

export interface AuthActionResult {
  ok: boolean;
  dest?: 'setup' | 'home';
  error?: string;
  code?:
    | 'already_exists'
    | 'invalid_credentials'
    | 'offline'
    | 'missing_config'
    | 'unknown';
}

interface AppContextValue {
  authChecking: boolean;
  isAuthenticated: boolean;
  userId: string | null;
  phoneNumber: string;
  lastPhone: string;
  demoMode: boolean;
  isOffline: boolean;
  sessionExpired: boolean;
  shopProfile: ShopProfile | null;
  shopLoading: boolean;
  creations: BannerDesign[];
  creationsLoading: boolean;
  creationsError: string | null;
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
  setDemoMode: (enabled: boolean) => void;
  clearSessionExpired: () => void;
  loginDemo: (phone: string, mode: 'new' | 'returning') => 'setup' | 'home';
  signInWithPin: (phone: string, pin: string) => Promise<AuthActionResult>;
  signUpWithPin: (phone: string, pin: string) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
  saveShopProfile: (
    profile: ShopProfile,
    logoBlob?: Blob | null
  ) => Promise<boolean>;
  updateDraft: (patch: Partial<BannerDraft>) => void;
  resetDraft: (lang?: AppLanguage) => void;
  setLatestResults: (results: BannerDesign[]) => void;
  recordDownload: (banner: BannerDesign, pngBlob?: Blob | null) => Promise<boolean>;
  deleteCreation: (id: string) => Promise<boolean>;
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  setProcessingOverride: (override: ProcessingOverride) => void;
  applyDevPreset: (preset: DevPresetId, navigate: (path: string) => void) => void;
  downloadsRemaining: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialPrefs = useMemo(() => loadPrefs(), []);

  const [demoMode, setDemoModeState] = useState<boolean>(initialPrefs.demoMode);
  const [authChecking, setAuthChecking] = useState<boolean>(
    !initialPrefs.demoMode && isSupabaseConfigured
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>(initialPrefs.lastPhone);
  const [lastPhone, setLastPhone] = useState<string>(initialPrefs.lastPhone);
  const [sessionExpired, setSessionExpired] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const [shopProfile, setShopProfile] = useState<ShopProfile | null>(null);
  const [shopLoading, setShopLoading] = useState<boolean>(false);
  const [creations, setCreations] = useState<BannerDesign[]>([]);
  const [creationsLoading, setCreationsLoading] = useState<boolean>(false);
  const [creationsError, setCreationsError] = useState<string | null>(null);

  const [language, setLanguageState] = useState<AppLanguage>(initialPrefs.language);
  const [theme, setThemeState] = useState<ThemeMode>(initialPrefs.theme);
  const [subscription, setSubscription] = useState<SubscriptionState>(DEFAULT_SUBSCRIPTION);
  const [latestResults, setLatestResults] = useState<BannerDesign[]>([]);
  const [draft, setDraft] = useState<BannerDraft>({
    ...DEFAULT_DRAFT,
    language: initialPrefs.language,
  });
  const [processingOverride, setProcessingOverride] = useState<ProcessingOverride>('auto');
  const [activeDevPreset, setActiveDevPreset] = useState<DevPresetId | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const manualLogoutRef = useRef<boolean>(false);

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

    const existingLink = document.getElementById(
      'phalak-script-font'
    ) as HTMLLinkElement | null;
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

  // Persist non-sensitive UI preferences only
  useEffect(() => {
    savePrefsPatch({ language, theme, lastPhone, demoMode });
  }, [language, theme, lastPhone, demoMode]);

  // Monitor browser online/offline state
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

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

  const setDemoMode = useCallback((enabled: boolean) => {
    setDemoModeState(enabled);
    setAuthChecking(false);
    setSessionExpired(false);
  }, []);

  const clearSessionExpired = useCallback(() => {
    setSessionExpired(false);
  }, []);

  const loadUserData = useCallback(
    async (uid: string): Promise<{ hasShop: boolean }> => {
      if (!supabase) return { hasShop: false };

      setShopLoading(true);
      setCreationsLoading(true);
      setCreationsError(null);

      let hasShop = false;
      let resolvedShopLogoUrl: string | null = null;

      const [shopRes, creationsRes, usageRes] = await Promise.allSettled([
        supabase.from('shops').select('*').eq('user_id', uid).maybeSingle(),
        supabase
          .from('creations')
          .select('id, title, category, banner_data, created_at')
          .order('created_at', { ascending: false }),
        supabase.rpc('today_usage'),
      ]);

      if (shopRes.status === 'fulfilled') {
        const { data, error } = shopRes.value;
        if (!error && data) {
          const mapped = mapShopRowToProfile(data);
          resolvedShopLogoUrl = mapped.logoUrl;
          setShopProfile(mapped);
          setDraft((prev) => ({
            ...prev,
            language: mapped.preferredLanguage,
            customLanguage:
              mapped.preferredLanguage === 'other'
                ? mapped.customLanguage
                : undefined,
          }));
          hasShop = true;
        } else if (!error) {
          setShopProfile(null);
        }
      }

      if (creationsRes.status === 'fulfilled') {
        const { data, error } = creationsRes.value;
        if (error) {
          setCreationsError(translate(language, 'dataLoadError'));
        } else {
          const mapped = (data || []).map((row: any) => {
            const bd = (row.banner_data || {}) as Partial<BannerDesign>;
            const effectiveLogo = bd.shopLogoUrl || resolvedShopLogoUrl || null;
            return {
              ...bd,
              id: String(row.id),
              headline: bd.headline || row.title || '',
              shopLogoUrl: effectiveLogo,
              createdAt:
                row.created_at || bd.createdAt || new Date().toISOString(),
              downloaded: true,
              renderedPngUrl:
                !bd.shopLogoUrl && resolvedShopLogoUrl
                  ? undefined
                  : bd.pngStorageUrl || undefined,
            } as BannerDesign;
          });
          setCreations(mapped);
        }
      } else {
        setCreationsError(translate(language, 'dataLoadError'));
      }

      if (usageRes.status === 'fulfilled') {
        const { data, error } = usageRes.value;
        if (!error && data !== null && data !== undefined) {
          const { used, limit } = parseTodayUsage(data, 1);
          setSubscription((prev) => ({
            ...prev,
            dailyLimit: limit,
            downloadsUsedToday: used,
            lastDownloadDate: getTodayKey(),
          }));
        }
      }

      setShopLoading(false);
      setCreationsLoading(false);
      return { hasShop };
    },
    [language]
  );

  // Restore persisted Supabase session & listen to auth events
  useEffect(() => {
    if (demoMode || !isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    let cancelled = false;

    const bootstrapSession = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase!.auth.getSession();

        if (cancelled) return;

        if (!error && session?.user) {
          const derivedPhone =
            session.user.email?.split('@')[0]?.replace(/\D/g, '').slice(0, 10) ||
            loadPrefs().lastPhone;

          setIsAuthenticated(true);
          setUserId(session.user.id);
          if (derivedPhone) {
            setPhoneNumber(derivedPhone);
            setLastPhone(derivedPhone);
          }
          savePrefsPatch({ wasAuthed: true, lastPhone: derivedPhone });
          await loadUserData(session.user.id);
        } else {
          const prefs = loadPrefs();
          if (prefs.wasAuthed) {
            setSessionExpired(true);
            savePrefsPatch({ wasAuthed: false });
          }
          setIsAuthenticated(false);
          setUserId(null);
        }
      } catch {
        if (!cancelled) {
          setIsAuthenticated(false);
          setUserId(null);
        }
      } finally {
        if (!cancelled) {
          setAuthChecking(false);
        }
      }
    };

    bootstrapSession();

    const {
      data: { subscription: authSub },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;

      if (event === 'SIGNED_OUT') {
        const wasManual = manualLogoutRef.current;
        manualLogoutRef.current = false;
        const hadAuthed = loadPrefs().wasAuthed;
        savePrefsPatch({ wasAuthed: false });

        setIsAuthenticated(false);
        setUserId(null);
        setShopProfile(null);
        setCreations([]);
        setLatestResults([]);
        setSubscription({ ...DEFAULT_SUBSCRIPTION, lastDownloadDate: getTodayKey() });

        if (!wasManual && hadAuthed) {
          setSessionExpired(true);
        }
      } else if (session?.user) {
        const derivedPhone =
          session.user.email?.split('@')[0]?.replace(/\D/g, '').slice(0, 10) ||
          loadPrefs().lastPhone;
        setIsAuthenticated(true);
        setUserId(session.user.id);
        setSessionExpired(false);
        if (derivedPhone) {
          setPhoneNumber(derivedPhone);
          setLastPhone(derivedPhone);
        }
        savePrefsPatch({ wasAuthed: true, lastPhone: derivedPhone });
      }
    });

    return () => {
      cancelled = true;
      authSub.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoMode]);

  const refreshUserData = useCallback(async () => {
    if (demoMode || !userId) return;
    await loadUserData(userId);
  }, [demoMode, userId, loadUserData]);

  // Demo simulated login (kept for demoMode toggle)
  const loginDemo = useCallback(
    (phone: string, mode: 'new' | 'returning'): 'setup' | 'home' => {
      setIsAuthenticated(true);
      setPhoneNumber(phone);
      setLastPhone(phone);
      setSessionExpired(false);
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
      setShopProfile(null);
      return 'setup';
    },
    [shopProfile, creations.length, language]
  );

  // Real Supabase mobile + 6-digit PIN Sign In
  const signInWithPin = useCallback(
    async (phone: string, pin: string): Promise<AuthActionResult> => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          ok: false,
          code: 'offline',
          error: translate(language, 'offlineActionError'),
        };
      }
      if (!isSupabaseConfigured || !supabase) {
        return {
          ok: false,
          code: 'missing_config',
          error: translate(language, 'supabaseMissingError'),
        };
      }

      const email = phoneToDerivedEmail(phone);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: pin,
      });

      if (error || !data.user) {
        return {
          ok: false,
          code: 'invalid_credentials',
          error: translate(language, 'loginInvalidCredsError'),
        };
      }

      setPhoneNumber(phone);
      setLastPhone(phone);
      setUserId(data.user.id);
      setIsAuthenticated(true);
      setSessionExpired(false);
      savePrefsPatch({ lastPhone: phone, wasAuthed: true });

      const { hasShop } = await loadUserData(data.user.id);
      return { ok: true, dest: hasShop ? 'home' : 'setup' };
    },
    [language, loadUserData]
  );

  // Real Supabase mobile + 6-digit PIN Sign Up (new number)
  const signUpWithPin = useCallback(
    async (phone: string, pin: string): Promise<AuthActionResult> => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return {
          ok: false,
          code: 'offline',
          error: translate(language, 'offlineActionError'),
        };
      }
      if (!isSupabaseConfigured || !supabase) {
        return {
          ok: false,
          code: 'missing_config',
          error: translate(language, 'supabaseMissingError'),
        };
      }

      const email = phoneToDerivedEmail(phone);
      const { data, error } = await supabase.auth.signUp({
        email,
        password: pin,
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (
          msg.includes('already registered') ||
          msg.includes('already exists') ||
          msg.includes('user already')
        ) {
          return {
            ok: false,
            code: 'already_exists',
            error: translate(language, 'loginAccountExistsError'),
          };
        }
        return {
          ok: false,
          code: 'unknown',
          error: error.message || translate(language, 'dataLoadError'),
        };
      }

      let activeUser = data.user;
      if (!data.session) {
        const signInRes = await supabase.auth.signInWithPassword({
          email,
          password: pin,
        });
        if (signInRes.data.user) {
          activeUser = signInRes.data.user;
        }
      }

      if (!activeUser) {
        return {
          ok: false,
          code: 'unknown',
          error: translate(language, 'dataLoadError'),
        };
      }

      setPhoneNumber(phone);
      setLastPhone(phone);
      setUserId(activeUser.id);
      setIsAuthenticated(true);
      setSessionExpired(false);
      setShopProfile(null);
      setCreations([]);
      setSubscription({ ...DEFAULT_SUBSCRIPTION, lastDownloadDate: getTodayKey() });
      savePrefsPatch({ lastPhone: phone, wasAuthed: true });

      return { ok: true, dest: 'setup' };
    },
    [language]
  );

  const logout = useCallback(async () => {
    manualLogoutRef.current = true;
    savePrefsPatch({ wasAuthed: false });

    if (!demoMode && supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Clear local state regardless of network failure
      }
    }

    setIsAuthenticated(false);
    setUserId(null);
    setShopProfile(null);
    setCreations([]);
    setLatestResults([]);
    setProcessingOverride('auto');
    setSessionExpired(false);
    setSubscription({ ...DEFAULT_SUBSCRIPTION, lastDownloadDate: getTodayKey() });
  }, [demoMode]);

  const saveShopProfile = useCallback(
    async (profile: ShopProfile, logoBlob?: Blob | null): Promise<boolean> => {
      if (demoMode || !isSupabaseConfigured) {
        setShopProfile(profile);
        setDraft((prev) => ({
          ...prev,
          language: profile.preferredLanguage,
          customLanguage:
            profile.preferredLanguage === 'other' ? profile.customLanguage : undefined,
        }));
        return true;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        showToast(translate(language, 'offlineActionError'), 'error');
        return false;
      }

      if (!supabase || !userId) {
        showToast(translate(language, 'saveShopError'), 'error');
        return false;
      }

      let finalLogoUrl: string | null = profile.logoUrl;

      if (logoBlob) {
        const filePath = `${userId}/logo.png`;
        const { error: uploadError } = await supabase.storage
          .from('logos')
          .upload(filePath, logoBlob, {
            contentType: 'image/png',
            upsert: true,
          });

        if (uploadError) {
          showToast(translate(language, 'logoUploadError'), 'error');
          return false;
        }

        const { data: pub } = supabase.storage.from('logos').getPublicUrl(filePath);
        finalLogoUrl = `${pub.publicUrl}?t=${Date.now()}`;
      }

      const rowPayload = {
        user_id: userId,
        name: profile.shopName,
        category: profile.category,
        other_category:
          profile.category === 'Other' ? profile.customCategory || null : null,
        phone: profile.contactNumber,
        address: profile.address,
        tagline: profile.tagline || null,
        brand_color: profile.brandColor,
        logo_url: finalLogoUrl,
        language:
          profile.preferredLanguage === 'other'
            ? profile.customLanguage || 'other'
            : profile.preferredLanguage,
      };

      const { data: existing, error: checkErr } = await supabase
        .from('shops')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (checkErr) {
        showToast(translate(language, 'saveShopError'), 'error');
        return false;
      }

      const writeRes = existing
        ? await supabase
            .from('shops')
            .update(rowPayload)
            .eq('user_id', userId)
        : await supabase.from('shops').insert(rowPayload);

      if (writeRes.error) {
        showToast(translate(language, 'saveShopError'), 'error');
        return false;
      }

      const savedProfile: ShopProfile = {
        ...profile,
        logoUrl: finalLogoUrl,
      };

      setShopProfile(savedProfile);
      setDraft((prev) => ({
        ...prev,
        language: savedProfile.preferredLanguage,
        customLanguage:
          savedProfile.preferredLanguage === 'other'
            ? savedProfile.customLanguage
            : undefined,
      }));
      return true;
    },
    [demoMode, userId, language, showToast]
  );

  const updateDraft = useCallback((patch: Partial<BannerDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDraft = useCallback(
    (lang?: AppLanguage) => {
      const nextLang = lang || shopProfile?.preferredLanguage || language;
      setDraft({
        ...DEFAULT_DRAFT,
        language: nextLang,
        customLanguage:
          nextLang === 'other' ? shopProfile?.customLanguage : undefined,
      });
    },
    [shopProfile?.preferredLanguage, shopProfile?.customLanguage, language]
  );

  const downloadsRemaining = Math.max(
    0,
    subscription.dailyLimit - subscription.downloadsUsedToday
  );

  const recordDownload = useCallback(
    async (banner: BannerDesign, pngBlob?: Blob | null): Promise<boolean> => {
      const alreadyDownloadedSame =
        banner.downloaded ||
        subscription.downloadedBatchIds[banner.batchId] === banner.id ||
        creations.some((c) => c.id === banner.id && c.downloaded);

      if (demoMode || !isSupabaseConfigured) {
        if (
          !alreadyDownloadedSame &&
          subscription.downloadsUsedToday >= subscription.dailyLimit
        ) {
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
            return prev.map((item) =>
              item.id === banner.id ? updatedBanner : item
            );
          }
          return [updatedBanner, ...prev];
        });
        return true;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        showToast(translate(language, 'offlineActionError'), 'error');
        return false;
      }

      if (!supabase || !userId) {
        showToast(translate(language, 'downloadRecordError'), 'error');
        return false;
      }

      if (!alreadyDownloadedSame) {
        const { data: allowed, error: rpcError } = await supabase.rpc(
          'record_download'
        );

        if (rpcError) {
          showToast(translate(language, 'downloadRecordError'), 'error');
          return false;
        }

        if (allowed === false) {
          setSubscription((prev) => ({
            ...prev,
            downloadsUsedToday: prev.dailyLimit,
            lastDownloadDate: getTodayKey(),
          }));
          return false;
        }
      }

      // Never store bloated base64 data URLs inside creations.banner_data
      const { renderedPngUrl: localPreviewUrl, ...designWithoutDataUrl } = banner;
      const cleanBannerData: BannerDesign = {
        ...designWithoutDataUrl,
        downloaded: true,
        renderedPngUrl:
          localPreviewUrl && !localPreviewUrl.startsWith('data:') && !localPreviewUrl.startsWith('blob:')
            ? localPreviewUrl
            : banner.pngStorageUrl,
      };

      const { data: inserted, error: insertError } = await supabase
        .from('creations')
        .insert({
          user_id: userId,
          title: banner.headline,
          category:
            banner.category === 'other'
              ? banner.customCategory || 'other'
              : banner.category,
          banner_data: cleanBannerData,
        })
        .select('id, created_at')
        .single();

      if (insertError) {
        showToast(translate(language, 'dataLoadError'), 'error');
      }

      const creationId = inserted?.id ? String(inserted.id) : banner.id;
      let pngStorageUrl = banner.pngStorageUrl;

      // Best-effort upload to Storage bucket "creations" at ${userId}/${creationId}.png.
      // If the bucket does not exist, skip upload gracefully and rely on banner_data re-render.
      if (pngBlob && inserted?.id) {
        try {
          const storagePath = `${userId}/${creationId}.png`;
          const { error: uploadErr } = await supabase.storage
            .from('creations')
            .upload(storagePath, pngBlob, {
              contentType: 'image/png',
              upsert: true,
            });
          if (!uploadErr) {
            const { data: pub } = supabase.storage
              .from('creations')
              .getPublicUrl(storagePath);
            if (pub?.publicUrl) {
              pngStorageUrl = pub.publicUrl;
              await supabase
                .from('creations')
                .update({
                  banner_data: {
                    ...cleanBannerData,
                    id: creationId,
                    pngStorageUrl,
                    renderedPngUrl: pngStorageUrl,
                  },
                })
                .eq('id', creationId);
            }
          }
        } catch {
          // Skip storage upload cleanly if bucket is missing or unavailable
        }
      }

      const persistedBanner: BannerDesign = {
        ...cleanBannerData,
        id: creationId,
        createdAt: inserted?.created_at || banner.createdAt,
        pngStorageUrl,
        renderedPngUrl: localPreviewUrl || pngStorageUrl,
      };

      setLatestResults((prev) =>
        prev.map((item) =>
          item.id === banner.id ? { ...persistedBanner, id: banner.id } : item
        )
      );

      setCreations((prev) => {
        const exists = prev.some((item) => item.id === persistedBanner.id);
        if (exists) {
          return prev.map((item) =>
            item.id === persistedBanner.id ? persistedBanner : item
          );
        }
        return [persistedBanner, ...prev];
      });

      // Refresh today's remaining usage from server RPC
      const { data: usageData, error: usageErr } = await supabase.rpc(
        'today_usage'
      );
      if (!usageErr && usageData !== null && usageData !== undefined) {
        const { used, limit } = parseTodayUsage(usageData, subscription.dailyLimit);
        setSubscription((prev) => ({
          ...prev,
          dailyLimit: limit,
          downloadsUsedToday: used,
          lastDownloadDate: getTodayKey(),
          downloadedBatchIds: {
            ...prev.downloadedBatchIds,
            [banner.batchId]: banner.id,
          },
        }));
      } else if (!alreadyDownloadedSame) {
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

      return true;
    },
    [demoMode, userId, subscription, creations, language, showToast]
  );

  const deleteCreation = useCallback(
    async (id: string): Promise<boolean> => {
      if (demoMode || !isSupabaseConfigured) {
        setCreations((prev) => prev.filter((item) => item.id !== id));
        return true;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        showToast(translate(language, 'offlineActionError'), 'error');
        return false;
      }

      if (!supabase) return false;

      const { error } = await supabase.from('creations').delete().eq('id', id);
      if (error) {
        showToast(translate(language, 'deleteCreationError'), 'error');
        return false;
      }

      setCreations((prev) => prev.filter((item) => item.id !== id));
      return true;
    },
    [demoMode, language, showToast]
  );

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
          setSubscription({
            ...DEFAULT_SUBSCRIPTION,
            lastDownloadDate: getTodayKey(),
          });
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
            prev.some((c) => c.id === firstDownloaded.id)
              ? prev
              : [firstDownloaded, ...prev]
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
      authChecking,
      isAuthenticated,
      userId,
      phoneNumber,
      lastPhone,
      demoMode,
      isOffline,
      sessionExpired,
      shopProfile,
      shopLoading,
      creations,
      creationsLoading,
      creationsError,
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
      setDemoMode,
      clearSessionExpired,
      loginDemo,
      signInWithPin,
      signUpWithPin,
      logout,
      refreshUserData,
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
      authChecking,
      isAuthenticated,
      userId,
      phoneNumber,
      lastPhone,
      demoMode,
      isOffline,
      sessionExpired,
      shopProfile,
      shopLoading,
      creations,
      creationsLoading,
      creationsError,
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
      setDemoMode,
      clearSessionExpired,
      loginDemo,
      signInWithPin,
      signUpWithPin,
      logout,
      refreshUserData,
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
