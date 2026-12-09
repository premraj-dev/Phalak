import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './store/AppContext';
import { PhoneShell } from './components/PhoneShell';
import { WelcomePage } from './pages/WelcomePage';
import { LoginPage } from './pages/LoginPage';
import { BusinessSetupPage } from './pages/BusinessSetupPage';
import { HomePage } from './pages/HomePage';
import { CreateBannerPage } from './pages/CreateBannerPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { BannerResultsPage } from './pages/BannerResultsPage';
import { MyCreationsPage } from './pages/MyCreationsPage';
import { ProfilePage } from './pages/ProfilePage';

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
  return (
    <PhoneShell>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/login" element={<LoginPage />} />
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
          path="/creations"
          element={
            <RequireAuth>
              <MyCreationsPage />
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
        <Route path="*" element={<Navigate to={`/${location.search}`} replace />} />
      </Routes>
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
