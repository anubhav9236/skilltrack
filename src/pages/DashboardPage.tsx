import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useOpportunities } from '../context/OpportunityContext';
import { useAuth } from '../context/AuthContext';
import { useStudent } from '../context/StudentContext';
import { StatCard } from '../components/dashboard/StatCard';
import { ActivityChart } from '../components/dashboard/ActivityChart';
import { UpcomingDeadlineList } from '../components/dashboard/UpcomingDeadlineList';
import { RecentOpportunitiesList } from '../components/dashboard/RecentOpportunitiesList';
import { OpportunityForm } from '../components/opportunities/OpportunityForm';
import { OpportunityDetailsModal } from '../components/opportunities/OpportunityDetailsModal';
import { PageSkeleton } from '../components/common/Skeleton';
import { SeoHead } from '../components/common/SeoHead';
import { Opportunity, OpportunityInput } from '../types/database';
import { Button } from '../components/common/Button';
import { formatDate } from '../lib/utils';
import {
  Activity,
  Award,
  Bookmark,
  BookOpen,
  Briefcase,
  Calendar,
  GraduationCap,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingUp,
  UserCircle,
  ArrowRight,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const {
    opportunities,
    stats,
    loading: oppLoading,
    error,
    addOpportunity,
    editOpportunity,
    toggleSave,
    changeStatus,
    refreshOpportunities,
  } = useOpportunities();
  const {
    profile,
    academicSummary,
    academicRecords,
    skillAssessments,
    performanceAnalysis,
    recommendedOpportunities,
    recommendedResources,
    weeklyActivity,
    learningProgress,
    loading: studentLoading,
  } = useStudent();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);

  const handleCreate = async (data: OpportunityInput) => {
    await addOpportunity(data);
  };

  const handleUpdate = async (data: OpportunityInput) => {
    if (editingOpportunity) {
      await editOpportunity(editingOpportunity.$id, data);
      setEditingOpportunity(null);
    }
  };

  const monthlyActionsCount = useMemo(() => {
    const cutoff = Date.now() - 30 * 86400000;
    let count = 0;
    opportunities.forEach((o) => {
      if (new Date(o.$createdAt).getTime() >= cutoff) count++;
    });
    academicRecords.forEach((r) => {
      if (new Date(r.recordedAt).getTime() >= cutoff) count++;
    });
    skillAssessments.forEach((s) => {
      if (new Date(s.assessmentDate).getTime() >= cutoff) count++;
    });
    Object.values(learningProgress).forEach((lp) => {
      if (new Date(lp.updatedAt).getTime() >= cutoff) count++;
    });
    return count;
  }, [opportunities, academicRecords, skillAssessments, learningProgress]);

  const weeklyActionsCount = useMemo(
    () => weeklyActivity.reduce((sum, d) => sum + d.count, 0),
    [weeklyActivity]
  );

  const recentActivities = useMemo(() => {
    const items: { id: string; title: string; detail: string; date: string; to: string }[] = [];

    opportunities.slice(0, 3).forEach((o) => {
      items.push({
        id: `act-opp-${o.$id}`,
        title: `${o.status}: ${o.title}`,
        detail: `${o.organization} · ${o.category}`,
        date: o.$updatedAt || o.$createdAt,
        to: `/opportunities/${o.$id}`,
      });
    });

    academicRecords.slice(0, 2).forEach((r) => {
      items.push({
        id: `act-acad-${r.$id}`,
        title: `Logged grade for ${r.subjectName}`,
        detail: `${r.semester} · ${r.marksObtained}/${r.maxMarks} (${r.grade})`,
        date: r.recordedAt,
        to: '/performance',
      });
    });

    skillAssessments.slice(0, 2).forEach((s) => {
      items.push({
        id: `act-skill-${s.$id}`,
        title: `Skill logged: ${s.skillName} (${s.proficiency}%)`,
        detail: `${s.source === 'verified-assessment' ? 'Verified' : 'Self-Reported'} · ${s.sourceLabel}`,
        date: s.assessmentDate,
        to: '/performance',
      });
    });

    return items
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [opportunities, academicRecords, skillAssessments]);

  if (oppLoading && studentLoading && opportunities.length === 0) {
    return <PageSkeleton />;
  }

  return (
    <div className="space-y-6">
      <SeoHead
        title="Student Dashboard"
        description="Personalized student academic performance, skill development, application pipeline, and career growth dashboard."
        canonicalPath="/"
      />

      {/* Welcome Hero Banner */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-indigo-50/90 via-white to-purple-50/70 dark:from-indigo-950/60 dark:via-slate-900/90 dark:to-slate-900 border border-indigo-200/70 dark:border-indigo-900/40 relative overflow-hidden shadow-saas-sm">
        <div
          className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {profile.course
                  ? `${profile.course} · ${profile.semester || 'Active Term'}`
                  : 'Student Performance & Career Hub'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back, <span className="gradient-text">{profile.name || user?.name || 'Student'}</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              Monitor your academic grades, verified vs. self-reported skills, active applications, upcoming deadlines, and personalized learning steps from one calm workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button onClick={() => setIsAddModalOpen(true)} icon={<Plus className="w-4 h-4" />}>
              Track Opportunity
            </Button>
            <Link to="/performance">
              <Button variant="outline" icon={<Activity className="w-4 h-4" />}>
                Log Grades / Skills
              </Button>
            </Link>
            <Link to="/profile">
              <Button variant="secondary" icon={<UserCircle className="w-4 h-4" />}>
                Profile
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 text-sm flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className="font-bold">Notice from Database Service:</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              onClick={() => refreshOpportunities()}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Retry
            </Button>
            <Link
              to="/setup"
              className="text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 px-3 py-1.5 rounded-lg transition-colors"
            >
              Configure TablesDB
            </Link>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Academic Standing"
          value={
            academicSummary.cgpa !== null
              ? profile.gradingScale === 'percentage'
                ? `${academicSummary.overallPercentage}%`
                : academicSummary.cgpa
              : 'No Data'
          }
          subtitle={
            academicSummary.totalSubjects > 0
              ? `${academicSummary.scaleLabel} · ${academicSummary.totalSubjects} subjects`
              : 'Enter semester marks to compute'
          }
          icon={<GraduationCap className="w-5 h-5" />}
          colorScheme="indigo"
          trend={{
            label:
              academicSummary.overallPercentage !== null
                ? `${academicSummary.overallPercentage}% avg (${academicSummary.totalCredits} credits)`
                : 'Add grades in Performance Detector',
            isPositive: academicSummary.overallPercentage !== null,
          }}
        />

        <StatCard
          title="Active Applications"
          value={stats.inProgress}
          subtitle={`${stats.appliedCount} applied · ${stats.selectedCount} selected`}
          icon={<Briefcase className="w-5 h-5" />}
          colorScheme="blue"
          trend={{
            label: `${stats.interviewCount} in interview/shortlist`,
            isPositive: true,
          }}
        />

        <StatCard
          title="Saved Opportunities"
          value={stats.saved}
          subtitle={`${stats.total} total tracked items`}
          icon={<Bookmark className="w-5 h-5" />}
          colorScheme="amber"
          trend={{
            label: `${recommendedOpportunities.length} verified matches in hub`,
            isPositive: true,
          }}
        />

        <StatCard
          title="Upcoming Deadlines"
          value={stats.upcomingDeadlinesCount}
          subtitle="Due within the next 7 days"
          icon={<Calendar className="w-5 h-5" />}
          colorScheme={stats.upcomingDeadlinesCount > 0 ? 'rose' : 'emerald'}
          trend={{
            label: stats.upcomingDeadlinesCount > 0 ? 'Requires attention' : 'All deadlines clear',
            isPositive: stats.upcomingDeadlinesCount === 0,
          }}
        />
      </section>

      {/* Academic & Skill Overviews + Weekly Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Skill Development Overview */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Skill Development</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Self-reported vs verified</p>
                </div>
              </div>
              <Link to="/performance" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Analyze
              </Link>
            </div>

            {skillAssessments.length === 0 ? (
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 text-center">
                No skill assessments logged yet. Add self-reported skills or take a diagnostic quiz in Performance Detector.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40">
                    <span className="text-slate-500 dark:text-slate-400 block">Verified Avg</span>
                    <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {performanceAnalysis.avgVerified !== null ? `${performanceAnalysis.avgVerified}%` : '—'}
                    </span>
                    <span className="block text-[11px] text-slate-500">{performanceAnalysis.verifiedCount} verified</span>
                  </div>
                  <div className="p-3 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/40">
                    <span className="text-slate-500 dark:text-slate-400 block">Self-Reported Avg</span>
                    <span className="text-lg font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
                      {performanceAnalysis.avgSelfReported !== null ? `${performanceAnalysis.avgSelfReported}%` : '—'}
                    </span>
                    <span className="block text-[11px] text-slate-500">{performanceAnalysis.selfReportedCount} self-rated</span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  {skillAssessments.slice(0, 3).map((s) => (
                    <div key={s.$id} className="text-xs">
                      <div className="flex items-center justify-between mb-1 gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {s.skillName}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                          {s.proficiency}% · {s.source === 'verified-assessment' ? 'Verified' : 'Self'}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            s.source === 'verified-assessment' ? 'bg-emerald-500' : 'bg-indigo-500'
                          }`}
                          style={{ width: `${s.proficiency}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/performance"
            className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center justify-between hover:underline"
          >
            <span>Open Performance Detector</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Weekly & Monthly Activity Progress */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Weekly &amp; Monthly Progress</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Logged actions across modules</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 block">Last 7 Days</span>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {weeklyActionsCount} actions
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 block">Last 30 Days</span>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {monthlyActionsCount} actions
                </span>
              </div>
            </div>

            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyActivity} margin={{ top: 5, right: 5, left: -24, bottom: 0 }}>
                  <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366F1" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <Link
            to="/analytics"
            className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center justify-between hover:underline"
          >
            <span>View Full Analytics &amp; PDF Report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Learning Recommendations & Recent Activity */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Recommended Next Steps</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Based on your profile &amp; gaps</p>
                </div>
              </div>
              <Link to="/recommendations" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                All
              </Link>
            </div>

            <div className="space-y-2.5">
              {recommendedResources.slice(0, 2).map(({ resource, reasons }) => (
                <Link
                  key={resource.$id}
                  to="/resources"
                  className="block p-3 rounded-xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600/60 transition-colors"
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{resource.title}</p>
                  <p className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5 line-clamp-2">
                    Why: {reasons[0]}
                  </p>
                </Link>
              ))}

              {recentActivities.length > 0 && (
                <div className="pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Recent Activity
                  </p>
                  <div className="space-y-1.5">
                    {recentActivities.slice(0, 2).map((act) => (
                      <Link
                        key={act.id}
                        to={act.to}
                        className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        <span className="truncate">{act.title}</span>
                        <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">{formatDate(act.date)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <Link
            to="/resources"
            className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center justify-between hover:underline"
          >
            <span>Explore Learning Center</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Main Charts & Deadlines Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ActivityChart opportunities={opportunities} />
        </div>

        <div className="lg:col-span-1">
          <UpcomingDeadlineList
            opportunities={opportunities}
            onView={(opp: Opportunity) => setSelectedOpportunity(opp)}
          />
        </div>
      </div>

      {/* Recent Opportunities List */}
      <div>
        <RecentOpportunitiesList
          opportunities={opportunities}
          onView={(opp: Opportunity) => setSelectedOpportunity(opp)}
          onAddNew={() => setIsAddModalOpen(true)}
          onChangeStatus={changeStatus}
        />
      </div>

      {/* Modals */}
      <OpportunityForm
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreate}
      />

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
    </div>
  );
};
