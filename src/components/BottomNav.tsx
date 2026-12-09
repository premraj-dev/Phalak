import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, PlusSquare, LayoutGrid, User } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const BottomNav: React.FC = () => {
  const { t } = useApp();
  const location = useLocation();
  const search = location.search;

  const tabs = [
    { to: `/home${search}`, match: '/home', label: t('navHome'), Icon: Home },
    { to: `/create${search}`, match: '/create', label: t('navCreate'), Icon: PlusSquare },
    { to: `/creations${search}`, match: '/creations', label: t('navCreations'), Icon: LayoutGrid },
    { to: `/profile${search}`, match: '/profile', label: t('navProfile'), Icon: User },
  ];

  return (
    <nav
      aria-label="Primary"
      className="z-30 bg-card/95 backdrop-blur-md border-t border-line pb-safe shrink-0"
    >
      <div className="grid grid-cols-4 h-15">
        {tabs.map(({ to, match, label, Icon }) => {
          const isActive =
            location.pathname === match ||
            (match === '/create' && location.pathname === '/results');
          return (
            <NavLink
              key={match}
              to={to}
              className={`flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                isActive ? 'text-primary' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <span
                className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors duration-150 ${
                  isActive ? 'bg-primary-tint' : 'bg-transparent'
                }`}
              >
                <Icon
                  className="w-[21px] h-[21px]"
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
              </span>
              <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
