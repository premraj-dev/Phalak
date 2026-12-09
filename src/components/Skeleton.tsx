import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = 'h-4 w-full rounded-lg' }) => {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-subtle skeleton-shimmer ${className}`}
    />
  );
};

export const BannerCardSkeleton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="rounded-[18px] bg-card border border-line overflow-hidden">
      <Skeleton className="w-full aspect-[4/3] rounded-none" />
      <div className={compact ? 'p-2.5 space-y-2' : 'p-3.5 space-y-2'}>
        <Skeleton className="h-3.5 w-3/4 rounded-md" />
        <Skeleton className="h-2.5 w-1/2 rounded-md" />
      </div>
    </div>
  );
};
