import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useOpportunities } from '../context/OpportunityContext';
import { useStudent } from '../context/StudentContext';
import { OpportunityCard } from '../components/opportunities/OpportunityCard';
import { OpportunityForm, ALL_OPPORTUNITY_CATEGORIES } from '../components/opportunities/OpportunityForm';
import { OpportunityDetailsModal } from '../components/opportunities/OpportunityDetailsModal';
import { ALL_APPLICATION_STATUSES } from '../components/opportunities/QuickStatusMenu';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EmptyState } from '../components/common/EmptyState';
import { CardGridSkeleton } from '../components/common/Skeleton';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { CategoryBadge } from '../components/common/Badge';
import { SeoHead } from '../components/common/SeoHead';
import {
  CatalogOpportunity,
  Opportunity,
  OpportunityCategory,
  OpportunityFilters,
  OpportunityInput,
  WorkMode,
} from '../types/database';
import {
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  Flag,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { cn, formatDate } from '../lib/utils';
import { safeHref } from '../lib/validation';

const CATEGORIES: (OpportunityCategory | 'All')[] = ['All', ...ALL_OPPORTUNITY_CATEGORIES];

export const OpportunitiesPage: React.FC = () => {
  const {
    filteredOpportunities,
    opportunities,
    loading,
    filters,
    setFilters,
    resetFilters,
    addOpportunity,
    editOpportunity,
    removeOpportunity,
    toggleSave,
    changeStatus,
  } = useOpportunities();
  const {
    catalogOpportunities,
    submitOpportunityReport,
    recordApplicationStatusHistory,
    updateApplicationMeta,
  } = useStudent();

  const [viewTab, setViewTab] = useState<'discover' | 'my-tracked'>('discover');

  // Discovery catalog filters
  const [catSearch, setCatSearch] = useState('');
  const [catCategory, setCatCategory] = useState<OpportunityCategory | 'All'>('All');
  const [catWorkMode, setCatWorkMode] = useState<WorkMode | 'All'>('All');
  const [catLocation, setCatLocation] = useState('');
  const [catEligibility, setCatEligibility] = useState('');
  const [catDeadline, setCatDeadline] = useState<'All' | 'Rolling' | 'Dated'>('All');

  // Personal tracker modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Report modal
  const [reportingItem, setReportingItem] = useState<CatalogOpportunity | null>(null);
  const [reportReason, setReportReason] = useState('Outdated deadline or closed program');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const filteredCatalog = useMemo(() => {
    return catalogOpportunities.filter((item) => {
      if (!item.isActive) return false;
      if (catSearch.trim()) {
        const q = catSearch.toLowerCase();
        const hay = `${item.title} ${item.organization} ${item.description} ${item.recommendedSkills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (catCategory !== 'All' && item.category !== catCategory) return false;
      if (catWorkMode !== 'All' && item.workMode !== catWorkMode) return false;
      if (catLocation.trim() && !item.location.toLowerCase().includes(catLocation.toLowerCase())) return false;
      if (catEligibility.trim() && !item.eligibility.toLowerCase().includes(catEligibility.toLowerCase())) return false;
      if (catDeadline === 'Rolling' && item.deadline.toLowerCase() !== 'rolling') return false;
      if (catDeadline === 'Dated' && item.deadline.toLowerCase() === 'rolling') return false;
      return true;
    });
  }, [catalogOpportunities, catSearch, catCategory, catWorkMode, catLocation, catEligibility, catDeadline]);

  const isCatalogTracked = (cat: CatalogOpportunity) =>
    opportunities.some((o) => o.title.toLowerCase() === cat.title.toLowerCase() && o.organization.toLowerCase() === cat.organization.toLowerCase());

  const handleTrackFromCatalog = async (cat: CatalogOpportunity, bookmarkOnly = false) => {
    const existing = opportunities.find(
      (o) => o.title.toLowerCase() === cat.title.toLowerCase() && o.organization.toLowerCase() === cat.organization.toLowerCase()
    );
    if (existing) {
      if (bookmarkOnly) await toggleSave(existing.$id);
      return;
    }

    const defaultDeadline =
      cat.deadline.toLowerCase() === 'rolling'
        ? new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]
        : cat.deadline;

    const created = await addOpportunity({
      userId: '',
      title: cat.title,
      organization: cat.organization,
      category: cat.category,
      description: `${cat.description}\n\nEligibility: ${cat.eligibility}`,
      applicationUrl: cat.applicationUrl,
      deadline: defaultDeadline,
      status: bookmarkOnly ? 'Interested' : 'Planning to Apply',
      priority: 'Medium',
      notes: `Source verified on ${cat.lastVerifiedDate}. Location: ${cat.location} (${cat.workMode}).`,
      isSaved: true,
    });

    updateApplicationMeta(created.$id, {
      location: cat.location,
      workMode: cat.workMode,
      eligibility: cat.eligibility,
      lastVerifiedDate: cat.lastVerifiedDate,
      catalogId: cat.$id,
      companyName: cat.organization,
      positionName: cat.title,
    });
    recordApplicationStatusHistory(created.$id, created.status, 'Added from verified Opportunities Hub');
  };

  const handleCreate = async (data: OpportunityInput) => {
    const created = await addOpportunity(data);
    recordApplicationStatusHistory(created.$id, created.status, 'Created opportunity record');
  };

  const handleUpdate = async (data: OpportunityInput) => {
    if (editingOpportunity) {
      await editOpportunity(editingOpportunity.$id, data);
      setEditingOpportunity(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await removeOpportunity(deletingId);
      setDeletingId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSendReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingItem) return;
    submitOpportunityReport(reportingItem.$id, reportingItem.title, reportReason, reportDetails);
    setReportSubmitted(true);
    setTimeout(() => {
      setReportingItem(null);
      setReportDetails('');
      setReportSubmitted(false);
    }, 1200);
  };

  const inputClass =
    'w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <div className="space-y-6">
      <SeoHead
        title="Opportunities Hub"
        description="Discover verified internships, scholarships, hackathons, online courses, competitions, certifications, and student programs."
        canonicalPath="/opportunities"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-indigo-500" />
            <span>Opportunities Hub</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Explore verified official student programs or manage your personal tracked opportunities.
          </p>
        </div>

        <Button onClick={() => setIsAddModalOpen(true)} icon={<Plus className="w-4 h-4" />}>
          Add Custom Opportunity
        </Button>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setViewTab('discover')}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-bold transition-all',
            viewTab === 'discover'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          )}
        >
          Verified Directory ({catalogOpportunities.filter((c) => c.isActive).length})
        </button>
        <button
          type="button"
          onClick={() => setViewTab('my-tracked')}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-bold transition-all',
            viewTab === 'my-tracked'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          )}
        >
          My Tracked Pipeline ({opportunities.length})
        </button>
      </div>

      {/* TAB 1: VERIFIED DIRECTORY */}
      {viewTab === 'discover' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search title, org, or skills..."
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  className={`${inputClass} pl-10`}
                />
              </div>

              <select
                value={catWorkMode}
                onChange={(e) => setCatWorkMode(e.target.value as any)}
                className={inputClass}
              >
                <option value="All">Mode: All (Remote/On-site)</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>

              <input
                type="text"
                placeholder="Location (e.g. Global)"
                value={catLocation}
                onChange={(e) => setCatLocation(e.target.value)}
                className={inputClass}
              />

              <select
                value={catDeadline}
                onChange={(e) => setCatDeadline(e.target.value as any)}
                className={inputClass}
              >
                <option value="All">Deadline: All</option>
                <option value="Rolling">Rolling / Ongoing</option>
                <option value="Dated">Fixed Date</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="Filter by eligibility (e.g. Undergraduate, 18+)"
                  value={catEligibility}
                  onChange={(e) => setCatEligibility(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-8 flex items-center gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatCategory(cat)}
                    className={cn(
                      'px-3 py-1 rounded-full text-xs font-semibold shrink-0 border transition-all',
                      catCategory === cat
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-100 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <EmptyState
              title="No verified opportunities match your filters"
              description="Try clearing your location, eligibility, or category filters."
              actionLabel="Reset Directory Filters"
              onAction={() => {
                setCatSearch('');
                setCatCategory('All');
                setCatWorkMode('All');
                setCatLocation('');
                setCatEligibility('');
                setCatDeadline('All');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCatalog.map((item) => {
                const tracked = isCatalogTracked(item);
                return (
                  <article
                    key={item.$id}
                    className="glass-panel glass-panel-hover rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <CategoryBadge category={item.category} />
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {item.workMode}
                        </span>
                      </div>

                      <Link
                        to={`/opportunities/${item.$id}`}
                        className="text-base font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-2 block"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
                        <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{item.organization}</span>
                      </p>

                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="mt-3 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.location}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>Deadline: {formatDate(item.deadline)}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>Verified: {item.lastVerifiedDate}</span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                        <strong>Eligibility:</strong> {item.eligibility}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant={tracked ? 'secondary' : 'primary'}
                            onClick={() => handleTrackFromCatalog(item, false)}
                          >
                            {tracked ? 'Tracked ✓' : 'Track / Apply'}
                          </Button>
                          <button
                            type="button"
                            onClick={() => handleTrackFromCatalog(item, true)}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-amber-500"
                            title="Bookmark to Saved Hub"
                          >
                            <Bookmark className={cn('w-4 h-4', tracked && 'fill-amber-400 text-amber-400')} />
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          {safeHref(item.applicationUrl) && (
                            <a
                              href={safeHref(item.applicationUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                              title="Official application source"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setReportingItem(item)}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-500"
                            title="Report incorrect information"
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY TRACKED OPPORTUNITIES */}
      {viewTab === 'my-tracked' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by title, organization, or notes..."
                  value={filters.search}
                  onChange={(e) => setFilters((prev: OpportunityFilters) => ({ ...prev, search: e.target.value }))}
                  className={`${inputClass} pl-10`}
                />
              </div>

              <div className="md:col-span-3">
                <select
                  value={filters.status}
                  onChange={(e) => setFilters((prev: OpportunityFilters) => ({ ...prev, status: e.target.value as any }))}
                  className={inputClass}
                >
                  <option value="All">Status: All</option>
                  {ALL_APPLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      Status: {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  value={`${filters.sortBy}-${filters.sortOrder}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split('-') as [any, any];
                    setFilters((prev: OpportunityFilters) => ({ ...prev, sortBy, sortOrder }));
                  }}
                  className={inputClass}
                >
                  <option value="deadline-asc">Deadline: Closest First</option>
                  <option value="deadline-desc">Deadline: Furthest First</option>
                  <option value="createdAt-desc">Recently Added</option>
                  <option value="title-asc">Title: A to Z</option>
                  <option value="priority-desc">Priority: High to Low</option>
                </select>
              </div>

              <div className="md:col-span-1 flex items-center justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  title="Reset all filters"
                  className="w-full md:w-auto p-2.5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
                Category:
              </span>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilters((prev: OpportunityFilters) => ({ ...prev, category: cat }))}
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-all border',
                    filters.category === cat
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/60'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <CardGridSkeleton count={6} />
          ) : filteredOpportunities.length === 0 ? (
            <EmptyState
              title="No tracked opportunities found"
              description={
                opportunities.length === 0
                  ? 'Explore the Verified Directory tab or add a custom opportunity to start building your pipeline.'
                  : 'No tracked opportunities matched your search and filter criteria.'
              }
              actionLabel={opportunities.length === 0 ? 'Add Opportunity' : 'Reset Filters'}
              onAction={opportunities.length === 0 ? () => setIsAddModalOpen(true) : resetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredOpportunities.map((opportunity: Opportunity) => (
                <OpportunityCard
                  key={opportunity.$id}
                  opportunity={opportunity}
                  onView={(opp: Opportunity) => setSelectedOpportunity(opp)}
                  onEdit={(opp: Opportunity) => setEditingOpportunity(opp)}
                  onDelete={(id: string) => setDeletingId(id)}
                  onToggleSave={toggleSave}
                  onChangeStatus={changeStatus}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Report Incorrect Opportunity Modal */}
      <Modal
        isOpen={Boolean(reportingItem)}
        onClose={() => setReportingItem(null)}
        title="Report Incorrect Opportunity Information"
        subtitle={reportingItem?.title}
      >
        {reportSubmitted ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            <span>Thank you! Your report has been queued for admin review.</span>
          </div>
        ) : (
          <form onSubmit={handleSendReport} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Reason
              </label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className={inputClass}
              >
                <option value="Outdated deadline or closed program">Outdated deadline or closed program</option>
                <option value="Broken or incorrect official link">Broken or incorrect official link</option>
                <option value="Inaccurate eligibility criteria">Inaccurate eligibility criteria</option>
                <option value="Duplicate or misleading listing">Duplicate or misleading listing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Additional Details
              </label>
              <textarea
                rows={3}
                required
                placeholder="Share what needs to be corrected..."
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                className={`${inputClass} resize-none`}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setReportingItem(null)}>
                Cancel
              </Button>
              <Button type="submit">Submit Report</Button>
            </div>
          </form>
        )}
      </Modal>

      <OpportunityForm isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onSubmit={handleCreate} />
      <OpportunityForm
        isOpen={Boolean(editingOpportunity)}
        onClose={() => setEditingOpportunity(null)}
        onSubmit={handleUpdate}
        initialData={editingOpportunity}
      />
      <OpportunityDetailsModal
        isOpen={Boolean(selectedOpportunity)}
        onClose={() => setSelectedOpportunity(null)}
        opportunity={selectedOpportunity}
        onEdit={(opp: Opportunity) => setEditingOpportunity(opp)}
        onToggleSave={toggleSave}
        onChangeStatus={changeStatus}
      />
      <ConfirmModal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Opportunity"
        message="Are you sure you want to permanently delete this opportunity? This action cannot be undone."
        confirmText="Delete"
        isLoading={isDeleting}
      />
    </div>
  );
};
