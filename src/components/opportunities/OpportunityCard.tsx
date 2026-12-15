import React from 'react';
import { Opportunity, ApplicationStatus } from '../../types/database';
import { CategoryBadge, PriorityBadge } from '../common/Badge';
import { QuickStatusMenu } from './QuickStatusMenu';
import { formatDate, getDeadlineStatus, cn } from '../../lib/utils';
import { safeHref } from '../../lib/validation';
import {
  Bookmark,
  ExternalLink,
  Calendar,
  Building2,
  Pencil,
  Trash2,
  Eye,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface OpportunityCardProps {
  opportunity: Opportunity;
  onView: (opportunity: Opportunity) => void;
  onEdit: (opportunity: Opportunity) => void;
  onDelete: (id: string) => void;
  onToggleSave: (id: string) => void;
  onChangeStatus: (id: string, status: ApplicationStatus) => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  onView,
  onEdit,
  onDelete,
  onToggleSave,
  onChangeStatus,
}) => {
  const deadlineInfo = getDeadlineStatus(opportunity.deadline);

  return (
    <div className="glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col justify-between relative group border border-slate-200 dark:border-slate-800 transition-all duration-300">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2 flex-wrap">
            <CategoryBadge category={opportunity.category} />
            <PriorityBadge priority={opportunity.priority} />
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(opportunity.$id)}
            className={cn(
              'p-2 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500',
              opportunity.isSaved
                ? 'text-amber-600 dark:text-amber-400 bg-amber-500/15 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            )}
            title={opportunity.isSaved ? 'Remove bookmark' : 'Bookmark opportunity'}
            aria-label={opportunity.isSaved ? 'Bookmarked' : 'Not bookmarked'}
          >
            <Bookmark className={cn('w-4 h-4', opportunity.isSaved && 'fill-amber-500 dark:fill-amber-400')} />
          </button>
        </div>

        <div className="mb-3">
          <Link
            to={`/opportunities/${opportunity.$id}`}
            className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors line-clamp-1 block"
            title={opportunity.title}
          >
            {opportunity.title}
          </Link>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500 dark:text-slate-400">
            <Building2 className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
            <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
              {opportunity.organization}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
          {opportunity.description || 'No description provided.'}
        </p>
      </div>

      <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>{formatDate(opportunity.deadline)}</span>
          </div>

          <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold border', deadlineInfo.colorClass)}>
            {deadlineInfo.label}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <QuickStatusMenu
            currentStatus={opportunity.status}
            onChange={(status) => onChangeStatus(opportunity.$id, status)}
          />

          <div className="flex items-center gap-1">
            {safeHref(opportunity.applicationUrl) && (
              <a
                href={safeHref(opportunity.applicationUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                title="Open Official Application Link"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <button
              type="button"
              onClick={() => onView(opportunity)}
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Quick view"
            >
              <Eye className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onEdit(opportunity)}
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Edit opportunity"
            >
              <Pencil className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onDelete(opportunity.$id)}
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Delete opportunity"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
