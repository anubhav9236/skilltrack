import React, { useMemo } from 'react';
import { useOpportunities } from '../context/OpportunityContext';
import { useStudent } from '../context/StudentContext';
import { SeoHead } from '../components/common/SeoHead';
import { Button } from '../components/common/Button';
import { generateProgressReportPdf } from '../lib/pdfExport';
import { BarChart2, Download, Printer, ShieldCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const { opportunities, stats } = useOpportunities();
  const {
    profile,
    academicRecords,
    academicSummary,
    skillAssessments,
    learningProgress,
    learningResources,
    weeklyActivity,
  } = useStudent();

  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    opportunities.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    const colors = ['#6366F1', '#3B82F6', '#06B6D4', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6'];
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length],
    }));
  }, [opportunities]);

  const skillComparison = useMemo(
    () =>
      skillAssessments.map((s) => ({
        name: s.skillName.length > 14 ? s.skillName.slice(0, 14) + '…' : s.skillName,
        current: s.proficiency,
        target: s.targetLevel,
      })),
    [skillAssessments]
  );

  const completedResources = Object.values(learningProgress).filter((p) => p.status === 'completed').length;
  const inProgressResources = Object.values(learningProgress).filter((p) => p.status === 'in-progress').length;

  const handleDownloadPdf = () => {
    const today = new Date().toISOString().split('T')[0];
    generateProgressReportPdf(
      'SkillTrack Student Progress Report',
      `Student: ${profile.name} (${profile.email}) | Generated: ${today}`,
      [
        {
          heading: '1. Student Profile',
          lines: [
            `College: ${profile.college || 'Not specified'}`,
            `Course & Semester: ${profile.course || 'Not specified'} (${profile.semester || 'N/A'})`,
            `Preferred Career Paths: ${profile.preferredCareerPaths.join(', ') || 'None specified'}`,
          ],
        },
        {
          heading: '2. Academic Performance Summary (Self-Entered)',
          lines:
            academicSummary.totalSubjects === 0
              ? ['No academic records entered yet.']
              : [
                  `${academicSummary.scaleLabel}: ${academicSummary.cgpa} | Overall Marks: ${academicSummary.overallPercentage}% | Credits: ${academicSummary.totalCredits}`,
                  ...academicRecords.map(
                    (r) => `- ${r.semester}: ${r.subjectName} (${r.marksObtained}/${r.maxMarks}, Grade ${r.grade})`
                  ),
                ],
        },
        {
          heading: '3. Skill Assessments (Self-Reported vs Verified)',
          lines:
            skillAssessments.length === 0
              ? ['No skill assessments recorded yet.']
              : skillAssessments.map(
                  (s) =>
                    `- ${s.skillName} [${s.category}]: ${s.proficiency}% (Target ${s.targetLevel}%) | ${
                      s.source === 'verified-assessment' ? 'Verified' : 'Self-Reported'
                    } via ${s.sourceLabel} on ${s.assessmentDate}`
                ),
        },
        {
          heading: '4. Applications & Opportunities Pipeline',
          lines: [
            `Total Tracked: ${stats.total} | Saved: ${stats.saved} | Applied: ${stats.appliedCount} | Interviews/Shortlisted: ${stats.interviewCount} | Selected: ${stats.selectedCount}`,
            ...opportunities.slice(0, 12).map((o) => `- [${o.status}] ${o.title} (${o.organization}) - Deadline ${o.deadline}`),
          ],
        },
        {
          heading: '5. Learning Center Activity',
          lines: [
            `Completed Guides: ${completedResources} / ${learningResources.length} | In Progress: ${inProgressResources}`,
          ],
        },
      ],
      `SkillTrack-Progress-Report-${today}.pdf`
    );
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Analytics & Reports"
        description="View personal academic trends, skill improvements, application status distribution, and download PDF progress reports."
        canonicalPath="/analytics"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BarChart2 className="w-7 h-7 text-indigo-500" />
            <span>Analytics &amp; Progress Reports</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Private, student-scoped analytics computed strictly from your recorded activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => window.print()} icon={<Printer className="w-4 h-4" />}>
            Print Report
          </Button>
          <Button onClick={handleDownloadPdf} icon={<Download className="w-4 h-4" />}>
            Download PDF Report
          </Button>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2.5">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>
          Your analytics are strictly isolated to your account ({profile.email || 'Active Student'}) and never exposed to other students.
        </span>
      </div>

      {/* Top KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 uppercase font-semibold">{academicSummary.scaleLabel}</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {academicSummary.cgpa !== null ? academicSummary.cgpa : '—'}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 uppercase font-semibold">Applications Submitted</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.appliedCount}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 uppercase font-semibold">Saved Opportunities</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.saved}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 uppercase font-semibold">Skills Tracked</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{skillAssessments.length}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 uppercase font-semibold">Guides Completed</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {completedResources}/{learningResources.length}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Academic Trend */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Academic Performance Trend</h3>
          <p className="text-xs text-slate-500 mb-4">Semester-by-semester percentage progression</p>
          {academicSummary.semesterBreakdown.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500">
              Add academic records to visualize semester trends.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={academicSummary.semesterBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="semester" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" name="Marks %" stroke="#6366F1" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Skill Current vs Target */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Skill Proficiency vs Target</h3>
          <p className="text-xs text-slate-500 mb-4">Current recorded proficiency against target benchmarks</p>
          {skillComparison.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500">
              Log skills in Performance Detector to visualize gaps.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="current" name="Current %" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" name="Target %" fill="#6366F1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Application Status Distribution */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Application Status Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Breakdown of your tracked opportunities by pipeline stage</p>
          {statusDistribution.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500">
              No tracked applications yet.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusDistribution} dataKey="value" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                    {statusDistribution.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Weekly Activity */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Weekly Progress Activity</h3>
          <p className="text-xs text-slate-500 mb-4">Daily logged actions across applications, grades, skills, and learning</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="label" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Actions" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
