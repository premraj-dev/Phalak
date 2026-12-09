import React from 'react';
import { Check } from 'lucide-react';

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  showCheck?: boolean;
  leadingIcon?: React.ReactNode;
  sublabel?: string;
}

export const Chip: React.FC<ChipProps> = ({
  selected = false,
  showCheck = false,
  leadingIcon,
  sublabel,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer ${
        selected
          ? 'bg-primary border-primary text-primary-fg shadow-xs'
          : 'bg-card border-line text-ink hover:border-primary/60 hover:bg-primary-tint/50'
      } ${className}`}
      {...rest}
    >
      {selected && showCheck ? (
        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        leadingIcon && <span className="shrink-0 flex items-center">{leadingIcon}</span>
      )}
      <span>{children}</span>
      {sublabel && (
        <span
          className={`text-[11px] font-medium ${
            selected ? 'opacity-85' : 'text-ink-muted'
          }`}
        >
          · {sublabel}
        </span>
      )}
    </button>
  );
};
