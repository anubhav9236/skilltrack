import React from 'react';
import { Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { useOpportunities } from '../context/OpportunityContext';
import { SeoHead } from '../components/common/SeoHead';
import { CategoryBadge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { BookOpen, ExternalLink, Info, Sparkles } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { safeHref } from '../lib/validation';

export const RecommendationsPage: React.FC = () => {
  const {
    profile,
    recommendedOpportunities,
    recommendedResources,
    skillAssessments,
    recordApplicationStatusHistory,
  } = useStudent();
  const { addOpportunity, opportunities } = useOpportunities();

  const handleTrack = async (oppId: string) => {
    const rec = recommendedOpportunities.find((r) => r.opportunity.$id === oppId);
    if (!rec) return;
    const item = rec.opportunity;
    const defaultDeadline =
      item.deadline.toLowerCase() === 'rolling'
        ? new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]
        : item.deadline;
    const created = await addOpportunity({
      userId: '',
      title: item.title,
      organization: item.organization,
      category: item.category,
      description: `${item.description}\n\nEligibility: ${item.eligibility}`,
      applicationUrl: item.applicationUrl,
      deadline: defaultDeadline,
      status: 'Planning to Apply',
      priority: 'Medium',
      notes: `Recommended reason: ${rec.reasons[0] || 'Profile match'}`,
      isSaved: true,
    });
    recordApplicationStatusHistory(created.$id, 'Planning to Apply', 'Added from Career Recommendations');
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Career Recommendations"
        description="Personalized opportunity and learning resource recommendations grounded in your skills, projects, and preferred career paths."
        canonicalPath="/recommendations"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Sparkles className="w-7 h-7 text-indigo-500" />
            <span>Career Recommendation Engine</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Matches generated from your career paths ({profile.preferredCareerPaths.length}), skills ({skillAssessments.length}), and projects ({profile.projects.length}).
          </p>
        </div>

        <Link to="/profile">
          <Button variant="outline">Refine Career Preferences</Button>
        </Link>
      </div>

      {/* Explicit Ethical Disclaimer */}
      <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300">
        <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-slate-900 dark:text-white">How Recommendations Work</p>
          <p className="mt-0.5">
            Every recommendation explains exactly why it is displayed based on your academic interests, self-reported &amp; verified skills, projects, and eligibility. Recommendations are educational guidance only and never guarantee internship selection, admission, or employment.
          </p>
        </div>
      </div>

      {/* Recommended Opportunities */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recommended Opportunities</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {recommendedOpportunities.slice(0, 6).map(({ opportunity, score, reasons, missingSkills }) => {
            const alreadyTracked = opportunities.some(
              (o) => o.title.toLowerCase() === opportunity.title.toLowerCase()
            );
            return (
              <div
                key={opportunity.$id}
                className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <CategoryBadge category={opportunity.category} />
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                      Relevance Score: {score}
                    </span>
                  </div>

                  <Link
                    to={`/opportunities/${opportunity.$id}`}
                    className="text-base font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 block"
                  >
                    {opportunity.title}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {opportunity.organization} · {opportunity.workMode} · Deadline: {formatDate(opportunity.deadline)}
                  </p>

                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-xs space-y-1">
                    <p className="font-bold text-emerald-800 dark:text-emerald-300">Why this is recommended:</p>
                    <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-0.5">
                      {reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                    {missingSkills.length > 0 && (
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 pt-1">
                        Suggested skills to strengthen: {missingSkills.join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <Button
                    size="sm"
                    variant={alreadyTracked ? 'secondary' : 'primary'}
                    disabled={alreadyTracked}
                    onClick={() => handleTrack(opportunity.$id)}
                  >
                    {alreadyTracked ? 'In Your Tracker ✓' : 'Track Application'}
                  </Button>
                  {safeHref(opportunity.applicationUrl) && (
                    <a
                      href={safeHref(opportunity.applicationUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <span>Official Link</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommended Learning Resources */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recommended Learning Resources</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedResources.slice(0, 6).map(({ resource, reasons }) => (
            <div
              key={resource.$id}
              className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
            >
              <div>
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">
                  {resource.category}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{resource.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{resource.description}</p>
                <div className="mt-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-[11px] text-slate-700 dark:text-slate-300">
                  <strong>Why recommended:</strong> {reasons.join('; ')}
                </div>
              </div>
              <Link
                to="/resources"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Study in Learning Center</span>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
