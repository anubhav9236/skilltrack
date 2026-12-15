import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useOpportunities } from '../context/OpportunityContext';
import { useStudent } from '../context/StudentContext';
import { SeoHead } from '../components/common/SeoHead';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { formatDate, getDeadlineStatus } from '../lib/utils';
import { safeHref } from '../lib/validation';
import {
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Flag,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

export const OpportunityDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { opportunities, addOpportunity, toggleSave } = useOpportunities();
  const { catalogOpportunities, applicationsMeta, submitOpportunityReport, recordApplicationStatusHistory } =
    useStudent();

  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState('');
  const [reported, setReported] = useState(false);

  const userOpp = opportunities.find((o) => o.$id === id);
  const catalogOpp = catalogOpportunities.find((c) => c.$id === id);

  if (!userOpp && !catalogOpp) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center space-y-4">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Opportunity Not Found</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This opportunity may have been deleted or the URL is invalid.
        </p>
        <Button onClick={() => navigate('/opportunities')} icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Opportunities Hub
        </Button>
      </div>
    );
  }

  const title = userOpp?.title || catalogOpp!.title;
  const organization = userOpp?.organization || catalogOpp!.organization;
  const category = userOpp?.category || catalogOpp!.category;
  const description = userOpp?.description || catalogOpp!.description;
  const applicationUrl = userOpp?.applicationUrl || catalogOpp!.applicationUrl;
  const deadline = userOpp?.deadline || catalogOpp!.deadline;
  const meta = userOpp ? applicationsMeta[userOpp.$id] : undefined;
  const deadlineInfo = getDeadlineStatus(deadline);

  const handleTrackCatalog = async () => {
    if (!catalogOpp) return;
    const defaultDeadline =
      catalogOpp.deadline.toLowerCase() === 'rolling'
        ? new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]
        : catalogOpp.deadline;
    const created = await addOpportunity({
      userId: '',
      title: catalogOpp.title,
      organization: catalogOpp.organization,
      category: catalogOpp.category,
      description: `${catalogOpp.description}\n\nEligibility: ${catalogOpp.eligibility}`,
      applicationUrl: catalogOpp.applicationUrl,
      deadline: defaultDeadline,
      status: 'Planning to Apply',
      priority: 'Medium',
      notes: `Verified ${catalogOpp.lastVerifiedDate}.`,
      isSaved: true,
    });
    recordApplicationStatusHistory(created.$id, 'Planning to Apply', 'Tracked from Opportunity Details page');
    navigate('/applications');
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    submitOpportunityReport(id || '', title, 'User Detail Page Report', reportNote);
    setReported(true);
    setReportNote('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <SeoHead
        title={`${title} — ${organization}`}
        description={description.slice(0, 150)}
        canonicalPath={`/opportunities/${id}`}
      />

      <Link
        to="/opportunities"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Opportunities Hub</span>
      </Link>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={category} />
              {userOpp && <PriorityBadge priority={userOpp.priority} />}
              {userOpp && <StatusBadge status={userOpp.status} />}
              {catalogOpp && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {catalogOpp.workMode}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {title}
            </h1>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-500" />
              <span>{organization}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {userOpp ? (
              <Button variant="outline" onClick={() => toggleSave(userOpp.$id)} icon={<Bookmark className="w-4 h-4" />}>
                {userOpp.isSaved ? 'Bookmarked' : 'Bookmark'}
              </Button>
            ) : (
              <Button onClick={handleTrackCatalog}>Track in My Applications</Button>
            )}
            {safeHref(applicationUrl) && (
              <a
                href={safeHref(applicationUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
              >
                <span>Official Source</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
              Deadline
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{formatDate(deadline)}</p>
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${deadlineInfo.colorClass}`}>
              {deadlineInfo.label}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-500" />
              Location & Mode
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
              {catalogOpp?.location || meta?.location || 'See official portal'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{catalogOpp?.workMode || meta?.workMode || 'Unspecified'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Last Verified
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
              {catalogOpp?.lastVerifiedDate || meta?.lastVerifiedDate || formatDate(userOpp?.$createdAt || '')}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Official source link checked</p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Overview</h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {description}
          </p>
        </div>

        {(catalogOpp?.eligibility || meta?.eligibility) && (
          <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/40 text-xs text-slate-700 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white block mb-1">Eligibility Information:</strong>
            {catalogOpp?.eligibility || meta?.eligibility}
          </div>
        )}

        {catalogOpp && catalogOpp.recommendedSkills.length > 0 && (
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Relevant Skills</h3>
            <div className="flex flex-wrap gap-2">
              {catalogOpp.recommendedSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Report inaccurate details */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          {reported ? (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Issue reported to moderators.
            </p>
          ) : !reportOpen ? (
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-500"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report outdated or incorrect opportunity details</span>
            </button>
          ) : (
            <form onSubmit={handleReport} className="space-y-2 max-w-lg">
              <textarea
                rows={2}
                required
                placeholder="Describe the outdated deadline, broken link, or eligibility correction..."
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <div className="flex gap-2">
                <Button size="sm" type="submit">Submit Report</Button>
                <Button size="sm" type="button" variant="outline" onClick={() => setReportOpen(false)}>Cancel</Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
