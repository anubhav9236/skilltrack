import React from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => (
  <div
    className={cn(
      'animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/70',
      className
    )}
    aria-hidden="true"
  />
);

export const PageSkeleton: React.FC = () => (
  <div className="space-y-6 animate-fade-in" role="status" aria-label="Loading page content">
    <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-3">
      <Skeleton className="h-5 w-44 rounded-full" />
      <Skeleton className="h-8 w-72" />
      <Skeleton className="h-4 w-full max-w-xl" />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-start">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-20" />
            </div>
            <Skeleton className="h-11 w-11 rounded-xl" />
          </div>
          <Skeleton className="h-3 w-32" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 glass-panel rounded-2xl p-5 h-72 flex flex-col justify-between">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-52 w-full" />
      </div>
      <div className="glass-panel rounded-2xl p-5 h-72 space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    </div>
  </div>
);

export const CardGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" role="status" aria-label="Loading cards">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-xl" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-10 w-full" />
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-7 w-24 rounded-lg" />
        </div>
      </div>
    ))}
  </div>
);
