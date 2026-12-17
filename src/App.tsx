import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AppProvider, useApp } from './store/AppContext';
import { PhoneShell } from './components/PhoneShell';
import { BrandLogo } from './components/BrandLogo';
import { WelcomePage } from './pages/WelcomePage';
import { LanguageSelectionPage } from './pages/LanguageSelectionPage';
import { LoginPage } from './pages/LoginPage';
import { BusinessSetupPage } from './pages/BusinessSetupPage';
import { HomePage } from './pages/HomePage';
import { CreateBannerPage } from './pages/CreateBannerPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { BannerResultsPage } from './pages/BannerResultsPage';
import { BannerEditorPage } from './pages/BannerEditorPage';
import { MyCreationsPage } from './pages/MyCreationsPage';
import { MyShopPage } from './pages/MyShopPage';
import { PlansPage } from './pages/PlansPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { DevGalleryPage } from './pages/DevGalleryPage';

const AuthSplash: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 px-6 bg-surface animate-page-enter">
      <BrandLogo size="md" />
      <p className="text-xs font-medium text-ink-muted text-center">
        {t('appTagline')}
      </p>
      <div className="flex items-center gap-2 text-xs font-semibold text-primary mt-2">
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        <span>{t('splashLoading')}</span>
      </div>
    </div>
  );
};

const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, shopProfile } = useApp();
  const location = useLocation();
  const isDev = new URLSearchParams(location.search).get('dev') === '1';

  if (isAuthenticated && !isDev) {
    const dest = shopProfile ? '/home' : '/setup';
    return <Navigate to={`${dest}${location.search}`} replace />;
  }
  return <>{children}</>;
};

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, shopProfile } = useApp();
  const location = useLocation();
  const isDev = new URLSearchParams(location.search).get('dev') === '1';

  if (!isAuthenticated && !isDev) {
    return <Navigate to={`/login${location.search}`} replace />;
  }
  if (!shopProfile && location.pathname !== '/setup' && !isDev) {
    return <Navigate to={`/setup${location.search}`} replace />;
  }
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const { authChecking } = useApp();
  const isDev = new URLSearchParams(location.search).get('dev') === '1';

  return (
    <PhoneShell>
      {authChecking && !isDev ? (
        <AuthSplash />
      ) : (
        <Routes>
          <Route
            path="/"
            element={
              <PublicOnlyRoute>
                <WelcomePage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/language"
            element={
              <PublicOnlyRoute>
                <LanguageSelectionPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/setup"
            element={
              <RequireAuth>
                <BusinessSetupPage />
              </RequireAuth>
            }
          />
          <Route
            path="/home"
            element={
              <RequireAuth>
                <HomePage />
              </RequireAuth>
            }
          />
          <Route
            path="/create"
            element={
              <RequireAuth>
                <CreateBannerPage />
              </RequireAuth>
            }
          />
          <Route
            path="/processing"
            element={
              <RequireAuth>
                <ProcessingPage />
              </RequireAuth>
            }
          />
          <Route
            path="/results"
            element={
              <RequireAuth>
                <BannerResultsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/editor"
            element={
              <RequireAuth>
                <BannerEditorPage />
              </RequireAuth>
            }
          />
          <Route
            path="/creations"
            element={
              <RequireAuth>
                <MyCreationsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/shop"
            element={
              <RequireAuth>
                <MyShopPage />
              </RequireAuth>
            }
          />
          <Route
            path="/plans"
            element={
              <RequireAuth>
                <PlansPage />
              </RequireAuth>
            }
          />
          <Route
            path="/settings"
            element={
              <RequireAuth>
                <SettingsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="/gallery"
            element={
              isDev ? (
                <DevGalleryPage />
              ) : (
                <Navigate to={`/${location.search}`} replace />
              )
            }
          />
          <Route path="*" element={<Navigate to={`/${location.search}`} replace />} />
        </Routes>
      )}
    </PhoneShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
