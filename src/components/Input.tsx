import React from 'react';

interface BaseProps {
  label?: string;
  helperText?: string;
  error?: string;
  optionalLabel?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  containerClassName?: string;
}

export type InputProps = BaseProps &
  (
    | ({ multiline?: false } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'>)
    | ({ multiline: true; rows?: number } & Omit<
        React.TextareaHTMLAttributes<HTMLTextAreaElement>,
        'prefix'
      >)
  );

export const Input: React.FC<InputProps> = (props) => {
  const {
    label,
    helperText,
    error,
    optionalLabel,
    prefix,
    suffix,
    containerClassName = '',
    id,
    className = '',
  } = props;

  const generatedId = React.useId();
  const fieldId = id || generatedId;

  const borderClass = error
    ? 'border-error focus-within:ring-2 focus-within:ring-error/25'
    : 'border-line focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20';

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <div className="flex items-baseline justify-between mb-1.5 gap-2">
          <label
            htmlFor={fieldId}
            className="text-sm font-semibold text-ink"
          >
            {label}
          </label>
          {optionalLabel && (
            <span className="text-xs text-ink-muted">
              {optionalLabel}
            </span>
          )}
        </div>
      )}

      <div
        className={`flex items-center bg-card border ${borderClass} rounded-[14px] transition-colors overflow-hidden`}
      >
        {prefix && (
          <div className="ps-3.5 pe-2 text-sm font-semibold text-ink select-none shrink-0 flex items-center">
            {prefix}
          </div>
        )}

        {props.multiline ? (
          (() => {
            const {
              label: _l,
              helperText: _h,
              error: _e,
              optionalLabel: _o,
              prefix: _p,
              suffix: _s,
              containerClassName: _c,
              multiline: _m,
              rows = 4,
              ...textareaProps
            } = props;
            return (
              <textarea
                id={fieldId}
                rows={rows}
                aria-invalid={Boolean(error)}
                className={`w-full bg-transparent px-3.5 py-2.5 text-[15px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none resize-none ${className}`}
                {...textareaProps}
              />
            );
          })()
        ) : (
          (() => {
            const {
              label: _l,
              helperText: _h,
              error: _e,
              optionalLabel: _o,
              prefix: _p,
              suffix: _s,
              containerClassName: _c,
              multiline: _m,
              ...inputProps
            } = props;
            return (
              <input
                id={fieldId}
                aria-invalid={Boolean(error)}
                className={`w-full min-h-[46px] bg-transparent ${
                  prefix ? 'ps-1 pe-3.5' : 'px-3.5'
                } py-2 text-[15px] text-ink placeholder:text-ink-muted focus:outline-none ${className}`}
                {...inputProps}
              />
            );
          })()
        )}

        {suffix && (
          <div className="pe-2.5 ps-1 shrink-0 flex items-center">{suffix}</div>
        )}
      </div>

      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-error">
          {error}
        </p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-ink-muted">{helperText}</p>
      ) : null}
    </div>
  );
};
