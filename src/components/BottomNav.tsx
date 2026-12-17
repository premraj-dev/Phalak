import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Plus, LayoutGrid, Store, Settings } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const BottomNav: React.FC = () => {
  const { t } = useApp();
  const location = useLocation();
  const search = location.search;

  const tabs = [
    { to: `/home${search}`, match: '/home', label: t('navHome') || 'Home', Icon: Home },
    { to: `/creations${search}`, match: '/creations', label: t('navCreations') || 'Gallery', Icon: LayoutGrid },
    { to: `/create${search}`, match: '/create', label: t('navCreate') || 'Create', Icon: Plus, isAction: true },
    { to: `/shop${search}`, match: '/shop', label: 'Shop', Icon: Store },
    { to: `/settings${search}`, match: '/settings', label: 'Settings', Icon: Settings },
  ];

  return (
    <nav
      aria-label="Primary"
      className="z-30 bg-card/95 backdrop-blur-md border-t border-line pb-safe shrink-0"
    >
      <div className="grid grid-cols-5 h-16 px-1 items-center">
        {tabs.map(({ to, match, label, Icon, isAction }) => {
          const isActive =
            location.pathname === match ||
            (match === '/create' && (location.pathname === '/results' || location.pathname === '/processing'));

          if (isAction) {
            return (
              <div key={match} className="flex flex-col items-center justify-center">
                <NavLink
                  to={to}
                  className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-primary-hover transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label={label}
                >
                  <Plus className="w-6 h-6 stroke-[2.5]" />
                </NavLink>
              </div>
            );
          }

          return (
            <NavLink
              key={match}
              to={to}
              className={`flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                isActive ? 'text-primary font-semibold' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon
                className="w-5 h-5"
                strokeWidth={isActive ? 2.4 : 1.8}
                aria-hidden="true"
              />
              <span className="text-[10px] leading-none whitespace-nowrap">
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
