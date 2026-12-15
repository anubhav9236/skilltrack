import React from 'react';
import { cn } from '../../lib/utils';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  colorScheme?: 'indigo' | 'amber' | 'emerald' | 'blue' | 'purple' | 'rose';
  trend?: {
    label: string;
    isPositive?: boolean;
  };
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  colorScheme = 'indigo',
  trend,
  onClick,
}) => {
  const schemes = {
    indigo: {
      bg: 'from-indigo-50/90 to-white dark:from-indigo-950/35 dark:to-slate-900/70',
      border: 'border-indigo-200/80 dark:border-indigo-800/40 hover:border-indigo-400 dark:hover:border-indigo-600/70',
      iconBg: 'bg-indigo-100 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30',
      accent: 'bg-indigo-500/10',
    },
    amber: {
      bg: 'from-amber-50/90 to-white dark:from-amber-950/35 dark:to-slate-900/70',
      border: 'border-amber-200/80 dark:border-amber-800/40 hover:border-amber-400 dark:hover:border-amber-600/70',
      iconBg: 'bg-amber-100 dark:bg-amber-600/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30',
      accent: 'bg-amber-500/10',
    },
    emerald: {
      bg: 'from-emerald-50/90 to-white dark:from-emerald-950/35 dark:to-slate-900/70',
      border: 'border-emerald-200/80 dark:border-emerald-800/40 hover:border-emerald-400 dark:hover:border-emerald-600/70',
      iconBg: 'bg-emerald-100 dark:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30',
      accent: 'bg-emerald-500/10',
    },
    blue: {
      bg: 'from-blue-50/90 to-white dark:from-blue-950/35 dark:to-slate-900/70',
      border: 'border-blue-200/80 dark:border-blue-800/40 hover:border-blue-400 dark:hover:border-blue-600/70',
      iconBg: 'bg-blue-100 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30',
      accent: 'bg-blue-500/10',
    },
    purple: {
      bg: 'from-purple-50/90 to-white dark:from-purple-950/35 dark:to-slate-900/70',
      border: 'border-purple-200/80 dark:border-purple-800/40 hover:border-purple-400 dark:hover:border-purple-600/70',
      iconBg: 'bg-purple-100 dark:bg-purple-600/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/30',
      accent: 'bg-purple-500/10',
    },
    rose: {
      bg: 'from-rose-50/90 to-white dark:from-rose-950/35 dark:to-slate-900/70',
      border: 'border-rose-200/80 dark:border-rose-800/40 hover:border-rose-400 dark:hover:border-rose-600/70',
      iconBg: 'bg-rose-100 dark:bg-rose-600/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30',
      accent: 'bg-rose-500/10',
    },
  };

  const current = schemes[colorScheme];

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        'glass-panel rounded-2xl p-5 border bg-gradient-to-b transition-all duration-200 relative overflow-hidden group h-full flex flex-col justify-between',
        current.bg,
        current.border,
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:shadow-saas-md'
      )}
    >
      <div className="flex items-start justify-between gap-3 relative z-10">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            {title}
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight tabular-nums">
            {value}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        <div
          className={cn(
            'p-2.5 rounded-xl border shrink-0 transition-transform group-hover:scale-105 duration-200',
            current.iconBg
          )}
        >
          {icon}
        </div>
      </div>

      {trend && (
        <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center gap-1.5 text-xs relative z-10">
          <span
            className={cn(
              'font-semibold truncate',
              trend.isPositive
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            )}
          >
            {trend.label}
          </span>
        </div>
      )}
    </div>
  );
};
