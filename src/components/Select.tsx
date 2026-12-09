import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  containerClassName?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  options,
  error,
  containerClassName = '',
  id,
  className = '',
  ...rest
}) => {
  const generatedId = React.useId();
  const fieldId = id || generatedId;

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-sm font-semibold text-ink mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={fieldId}
          className={`w-full min-h-[46px] appearance-none bg-card border ${
            error
              ? 'border-error'
              : 'border-line focus:border-primary'
          } rounded-[14px] ps-3.5 pe-10 py-2 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors cursor-pointer ${className}`}
          {...rest}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-4 h-4 text-ink-muted pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
};
