import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  elevated?: boolean;
  subtle?: boolean;
}

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  elevated = false,
  subtle = false,
  className = '',
  children,
  ...rest
}) => {
  const padMap = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
  };

  const surface = subtle
    ? 'bg-subtle border border-line'
    : elevated
    ? 'bg-card shadow-[var(--shadow-elevated)] border border-line'
    : 'bg-card shadow-[var(--shadow-card)] border border-line';

  return (
    <div
      className={`rounded-[20px] ${surface} ${padMap[padding]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
