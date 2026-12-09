import React from 'react';
import { useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { ToastContainer } from './Toast';
import { DevPanel } from './DevPanel';

const HIDE_BOTTOM_NAV_ROUTES = ['/', '/login', '/setup', '/processing'];

export const PhoneShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const showBottomNav = !HIDE_BOTTOM_NAV_ROUTES.includes(location.pathname);

  return (
    <div className="h-[100dvh] w-full flex items-center justify-center sm:py-4 sm:px-4 bg-desktop overflow-hidden transition-colors duration-200">
      <div className="relative w-full sm:w-[420px] sm:max-w-[420px] h-[100dvh] sm:h-[min(92dvh,852px)] bg-surface sm:rounded-[34px] sm:shadow-[var(--shadow-phone)] sm:border sm:border-line flex flex-col overflow-hidden pt-safe">
        <ToastContainer />
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {children}
        </div>
        {showBottomNav && <BottomNav />}
      </div>
      <DevPanel />
    </div>
  );
};
