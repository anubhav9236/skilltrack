import React from 'react';
import { SeoHead } from '../../components/common/SeoHead';
import { BookOpen, ShieldCheck, Target, TrendingUp } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <article className="space-y-8">
      <SeoHead
        title="About Us"
        description="Learn about SkillTrack's mission to help college students track academic progress, discover skill gaps, and organize career opportunities transparently."
        canonicalPath="/about"
      />

      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          About SkillTrack
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          SkillTrack is an educational Student Performance and Career Management Platform built to help college students understand their academic trajectory, organize verified skills, discover legitimate learning and career opportunities, and manage applications in one calm workspace.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-2">
          <TrendingUp className="w-6 h-6 text-indigo-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Evidence-Based Growth</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            We strictly separate self-reported skill estimates from verified coursework and diagnostic assessments, and we show the source and date of every measurement so students always know what backs their progress.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-2">
          <Target className="w-6 h-6 text-emerald-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Verified Opportunities &amp; Tracking</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Students can explore curated programs with official application links, verification dates, and eligibility notes—and track every stage from initial interest through interviews and outcomes.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-2">
          <BookOpen className="w-6 h-6 text-purple-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Original Educational Guidance</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Our Learning Resource Center publishes original SkillTrack study checklists and connects students directly to respected open educational documentation.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-2">
          <ShieldCheck className="w-6 h-6 text-blue-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Student Privacy First</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Student academic marks, notes, and applications are isolated per user account with document-level security. We do not sell student records or make automated hiring or admission decisions.
          </p>
        </div>
      </section>
    </article>
  );
};
