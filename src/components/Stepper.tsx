import React from 'react';
import { Check, Loader2, AlertTriangle, X } from 'lucide-react';

export interface StepItem {
  id: string;
  label: string;
  description?: string;
  status?: 'pending' | 'active' | 'done' | 'warning' | 'error';
}

interface HorizontalStepperProps {
  steps: { id: string; label: string }[];
  currentStep: number; // 0-indexed
}

export const Stepper: React.FC<HorizontalStepperProps> = ({ steps, currentStep }) => {
  return (
    <div className="w-full" role="list" aria-label="Progress">
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const isDone = idx < currentStep;
          const isActive = idx === currentStep;
          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center gap-1 shrink-0" role="listitem">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums transition-colors ${
                    isDone
                      ? 'bg-success text-success-fg'
                      : isActive
                      ? 'bg-primary text-primary-fg ring-4 ring-primary/15'
                      : 'bg-subtle text-ink-muted'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </div>
                <span
                  className={`text-[11px] font-semibold whitespace-nowrap ${
                    isActive
                      ? 'text-primary'
                      : isDone
                      ? 'text-ink'
                      : 'text-ink-muted'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 h-[2px] mx-2 -mt-4 rounded-full bg-subtle overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isDone ? 'w-full bg-success' : 'w-0 bg-primary'
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

interface VerticalStepperProps {
  steps: StepItem[];
  compact?: boolean;
}

export const VerticalStepper: React.FC<VerticalStepperProps> = ({ steps, compact = false }) => {
  return (
    <div className="space-y-0.5" role="list">
      {steps.map((step, idx) => {
        const status = step.status || 'pending';
        const isLast = idx === steps.length - 1;

        const circleClass =
          status === 'done'
            ? 'bg-success text-success-fg'
            : status === 'active'
            ? 'bg-primary text-primary-fg ring-4 ring-primary/15'
            : status === 'warning'
            ? 'bg-warning text-warning-fg ring-4 ring-warning/20'
            : status === 'error'
            ? 'bg-error text-error-fg ring-4 ring-error/20'
            : 'bg-subtle text-ink-muted border border-line';

        return (
          <div key={step.id} className="flex gap-3" role="listitem">
            <div className="flex flex-col items-center">
              <div
                className={`${
                  compact ? 'w-7 h-7' : 'w-9 h-9'
                } rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${circleClass}`}
              >
                {status === 'done' && <Check className="w-3.5 h-3.5" strokeWidth={2.6} />}
                {status === 'active' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {status === 'warning' && <AlertTriangle className="w-3.5 h-3.5" />}
                {status === 'error' && <X className="w-3.5 h-3.5" />}
                {status === 'pending' && (
                  <span className="text-[11px] font-bold tabular-nums">{idx + 1}</span>
                )}
              </div>
              {!isLast && (
                <div
                  className={`w-[2px] flex-1 ${
                    compact ? 'min-h-[16px] my-0.5' : 'min-h-[24px] my-1'
                  } rounded-full transition-colors ${
                    status === 'done'
                      ? 'bg-success/60'
                      : status === 'warning'
                      ? 'bg-warning/70'
                      : 'bg-line'
                  }`}
                />
              )}
            </div>
            <div className={`${compact ? 'pb-2.5 pt-0.5' : 'pb-4 pt-1'} min-w-0 flex-1 ${isLast ? 'pb-0' : ''}`}>
              <p
                className={`${
                  compact ? 'text-[13px]' : 'text-[14px]'
                } font-semibold leading-snug ${
                  status === 'pending'
                    ? 'text-ink-muted'
                    : status === 'warning'
                    ? 'text-warning'
                    : status === 'error'
                    ? 'text-error'
                    : 'text-ink'
                }`}
              >
                {step.label}
              </p>
              {step.description && (
                <p
                  className={`${
                    compact ? 'text-[11px] leading-snug' : 'text-xs leading-relaxed'
                  } mt-0.5 ${
                    status === 'pending' ? 'text-ink-muted/75' : 'text-ink-muted'
                  }`}
                >
                  {step.description}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
