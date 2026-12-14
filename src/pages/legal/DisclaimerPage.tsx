import React from 'react';
import { SeoHead } from '../../components/common/SeoHead';

export const DisclaimerPage: React.FC = () => {
  return (
    <article className="space-y-6 max-w-3xl text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
      <SeoHead
        title="Disclaimer"
        description="Important educational, assessment, and career outcome disclaimers for SkillTrack users."
        canonicalPath="/disclaimer"
      />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Disclaimer</h1>
        <p className="text-xs text-slate-500">Last Updated: December 14, 2026</p>
      </header>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. No Guarantee of Career Outcomes</h2>
        <p>
          SkillTrack provides organizational tools, skill-gap summaries, and opportunity recommendations for educational guidance only. Using SkillTrack or following recommended learning paths does not guarantee internship selection, scholarship awards, university admission, or employment.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Academic Records &amp; Automated Insights</h2>
        <p>
          CGPA, GPA, and percentage calculations shown in SkillTrack are computed strictly from self-entered student data and do not constitute an official academic transcript or institutional credential. Automated insights are never used for hiring or admission decisions.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. External Links &amp; Third-Party Opportunities</h2>
        <p>
          SkillTrack links to official external websites for internships, hackathons, courses, and scholarships. We verify source links periodically, but we do not control external sites and encourage students to review each host organization&apos;s official eligibility rules and deadlines before applying.
        </p>
      </section>
    </article>
  );
};
