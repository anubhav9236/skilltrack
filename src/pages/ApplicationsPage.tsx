import React, { useMemo, useState } from 'react';
import { useOpportunities } from '../context/OpportunityContext';
import { useStudent } from '../context/StudentContext';
import { SeoHead } from '../components/common/SeoHead';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EmptyState } from '../components/common/EmptyState';
import { CategoryBadge, PriorityBadge } from '../components/common/Badge';
import { ALL_APPLICATION_STATUSES, QuickStatusMenu } from '../components/opportunities/QuickStatusMenu';
import { OpportunityForm } from '../components/opportunities/OpportunityForm';
import { ApplicationStatus, Opportunity, OpportunityInput } from '../types/database';
import { cn, formatDate, getDeadlineStatus } from '../lib/utils';
import { safeHref } from '../lib/validation';
import {
  Briefcase,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  History,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';

export const ApplicationsPage: React.FC = () => {
  const {
    opportunities,
    stats,
    addOpportunity,
    editOpportunity,
    removeOpportunity,
    changeStatus,
  } = useOpportunities();
  const { applicationsMeta, updateApplicationMeta, recordApplicationStatusHistory } = useStudent();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [metaOpp, setMetaOpp] = useState<Opportunity | null>(null);

  // Meta modal form
  const [appliedDate, setAppliedDate] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [positionName, setPositionName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [historyNote, setHistoryNote] = useState('');

  // Calendar state
  const [calCursor, setCalCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const filtered = useMemo(() => {
    return opportunities
      .filter((opp) => {
        const meta = applicationsMeta[opp.$id];
        if (search.trim()) {
          const q = search.toLowerCase();
          const text = `${opp.title} ${opp.organization} ${meta?.positionName || ''} ${meta?.companyName || ''} ${opp.notes || ''}`.toLowerCase();
          if (!text.includes(q)) return false;
        }
        if (statusFilter !== 'All') {
          const matchesNormalized =
            opp.status === statusFilter ||
            (statusFilter === 'Planning to Apply' && opp.status === 'Planning') ||
            (statusFilter === 'Under Review' && opp.status === 'Shortlisted');
          if (!matchesNormalized) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [opportunities, applicationsMeta, search, statusFilter]);

  const handleStatusChange = async (id: string, nextStatus: ApplicationStatus) => {
    await changeStatus(id, nextStatus);
    recordApplicationStatusHistory(id, nextStatus, `Changed status to ${nextStatus}`);
  };

  const openMetaModal = (opp: Opportunity) => {
    const meta = applicationsMeta[opp.$id];
    setMetaOpp(opp);
    setAppliedDate(meta?.appliedDate || '');
    setFollowUpDate(meta?.followUpDate || '');
    setPositionName(meta?.positionName || opp.title);
    setCompanyName(meta?.companyName || opp.organization);
    setHistoryNote('');
  };

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!metaOpp) return;
    updateApplicationMeta(metaOpp.$id, {
      appliedDate: appliedDate || undefined,
      followUpDate: followUpDate || undefined,
      positionName: positionName.trim() || metaOpp.title,
      companyName: companyName.trim() || metaOpp.organization,
    });
    if (historyNote.trim()) {
      recordApplicationStatusHistory(metaOpp.$id, metaOpp.status, historyNote.trim());
    }
    setMetaOpp(null);
  };

  // Monthly calendar days
  const calendarDays = useMemo(() => {
    const year = calCursor.getFullYear();
    const month = calCursor.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { day: number | null; dateStr: string | null }[] = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, dateStr: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [calCursor]);

  const inputClass =
    'w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <div className="space-y-6">
      <SeoHead
        title="Application Tracking"
        description="Track student applications across Interested, Planning to Apply, Applied, Under Review, Interview, Selected, Rejected, and Withdrawn with calendar and reminders."
        canonicalPath="/applications"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-indigo-500" />
            <span>Application Tracking</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage application timelines, follow-up reminders, status history, and calendar deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold',
                viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
              )}
            >
              <List className="w-3.5 h-3.5" />
              <span>Pipeline</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold',
                viewMode === 'calendar' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
              )}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>
          </div>
          <Button onClick={() => setIsAddOpen(true)} icon={<Plus className="w-4 h-4" />}>
            Add Application
          </Button>
        </div>
      </div>

      {/* Progress Analytics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 uppercase font-semibold">Total Tracked</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.total}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-blue-600 dark:text-blue-400 uppercase font-semibold">Submitted</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.appliedCount}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-violet-600 dark:text-violet-400 uppercase font-semibold">Interviews / Shortlist</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.interviewCount}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-emerald-600 dark:text-emerald-400 uppercase font-semibold">Selected / Offers</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.selectedCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search company, position, or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
        <div className="sm:col-span-5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className={inputClass}
          >
            <option value="All">All Application Statuses</option>
            {ALL_APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* LIST VIEW */}
      {viewMode === 'list' && (
        <>
          {filtered.length === 0 ? (
            <EmptyState
              title="No applications found"
              description="Add your first internship, scholarship, or program application to start tracking dates, reminders, and status history."
              icon={<Briefcase className="w-7 h-7 text-indigo-500" />}
              actionLabel="Add Application"
              onAction={() => setIsAddOpen(true)}
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((opp) => {
                const meta = applicationsMeta[opp.$id];
                const deadlineInfo = getDeadlineStatus(opp.deadline);
                return (
                  <div
                    key={opp.$id}
                    className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryBadge category={opp.category} />
                        <PriorityBadge priority={opp.priority} />
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {meta?.companyName || opp.organization}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                        {meta?.positionName || opp.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>Deadline: {formatDate(opp.deadline)}</span>
                        {meta?.appliedDate && <span>Applied: {formatDate(meta.appliedDate)}</span>}
                        {meta?.followUpDate && (
                          <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                            Follow-up: {formatDate(meta.followUpDate)}
                          </span>
                        )}
                        {meta?.history && meta.history.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <History className="w-3.5 h-3.5" />
                            {meta.history.length} history event(s)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold border', deadlineInfo.colorClass)}>
                        {deadlineInfo.label}
                      </span>

                      <QuickStatusMenu
                        currentStatus={opp.status}
                        onChange={(s) => handleStatusChange(opp.$id, s)}
                      />

                      <Button size="sm" variant="outline" onClick={() => openMetaModal(opp)} icon={<Clock className="w-3.5 h-3.5" />}>
                        Dates & History
                      </Button>

                      {safeHref(opp.applicationUrl) && (
                        <a
                          href={safeHref(opp.applicationUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                          title="Open Application Link"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => setEditingOpp(opp)}
                        className="p-2 rounded-lg text-slate-500 hover:text-indigo-600"
                        title="Edit application"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingId(opp.$id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600"
                        title="Delete application"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* CALENDAR VIEW */}
      {viewMode === 'calendar' && (
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {calCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCalCursor(new Date(calCursor.getFullYear(), calCursor.getMonth() - 1, 1))}
                icon={<ChevronLeft className="w-4 h-4" />}
              >
                Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCalCursor(new Date(calCursor.getFullYear(), calCursor.getMonth() + 1, 1))}
                iconRight={<ChevronRight className="w-4 h-4" />}
              >
                Next
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500 uppercase">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell.day || !cell.dateStr) {
                return <div key={idx} className="min-h-[82px] rounded-xl bg-slate-50/40 dark:bg-slate-900/20" />;
              }
              const dueHere = opportunities.filter((o) => o.deadline.startsWith(cell.dateStr!));
              const followUpsHere = opportunities.filter((o) =>
                applicationsMeta[o.$id]?.followUpDate === cell.dateStr
              );

              return (
                <div
                  key={cell.dateStr}
                  className="min-h-[82px] p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-left flex flex-col gap-1"
                >
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{cell.day}</span>
                  {dueHere.map((o) => (
                    <div
                      key={o.$id}
                      onClick={() => openMetaModal(o)}
                      className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-semibold truncate cursor-pointer"
                      title={`Deadline: ${o.title}`}
                    >
                      Due: {o.title}
                    </div>
                  ))}
                  {followUpsHere.map((o) => (
                    <div
                      key={`fu-${o.$id}`}
                      onClick={() => openMetaModal(o)}
                      className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 text-[10px] font-semibold truncate cursor-pointer"
                      title={`Follow-up: ${o.title}`}
                    >
                      Follow-up: {o.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dates, Follow-up & Application History Modal */}
      <Modal
        isOpen={Boolean(metaOpp)}
        onClose={() => setMetaOpp(null)}
        title="Application Dates, Reminders & History"
        subtitle={metaOpp?.title}
        maxWidth="lg"
      >
        {metaOpp && (
          <div className="space-y-5">
            <form onSubmit={handleSaveMeta} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Position Name
                  </label>
                  <input
                    type="text"
                    value={positionName}
                    onChange={(e) => setPositionName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Company / Institution
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Application Date
                  </label>
                  <input
                    type="date"
                    value={appliedDate}
                    onChange={(e) => setAppliedDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Follow-Up Reminder Date
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Add History Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Completed OA round, sent follow-up email to recruiter"
                  value={historyNote}
                  onChange={(e) => setHistoryNote(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setMetaOpp(null)}>
                  Close
                </Button>
                <Button type="submit">Save Details</Button>
              </div>
            </form>

            {/* History Timeline */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Application History</h4>
              {(!applicationsMeta[metaOpp.$id]?.history || applicationsMeta[metaOpp.$id].history.length === 0) ? (
                <p className="text-xs text-slate-500">No status history events logged yet.</p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {applicationsMeta[metaOpp.$id].history.map((h) => (
                    <div key={h.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs flex justify-between gap-2">
                      <div>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{h.status}: </span>
                        <span className="text-slate-700 dark:text-slate-300">{h.note}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">{formatDate(h.date)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <OpportunityForm
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={async (data: OpportunityInput) => {
          const created = await addOpportunity(data);
          recordApplicationStatusHistory(created.$id, created.status, 'Application created');
        }}
      />

      <OpportunityForm
        isOpen={Boolean(editingOpp)}
        onClose={() => setEditingOpp(null)}
        onSubmit={async (data: OpportunityInput) => {
          if (editingOpp) {
            await editOpportunity(editingOpp.$id, data);
            setEditingOpp(null);
          }
        }}
        initialData={editingOpp}
      />

      <ConfirmModal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (!deletingId) return;
          await removeOpportunity(deletingId);
          setDeletingId(null);
        }}
        title="Delete Application"
        message="Are you sure you want to delete this application record? This cannot be undone."
        confirmText="Delete"
      />
    </div>
  );
};
