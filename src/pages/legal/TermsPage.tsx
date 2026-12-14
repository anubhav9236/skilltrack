import React from 'react';
import { SeoHead } from '../../components/common/SeoHead';

export const TermsPage: React.FC = () => {
  return (
    <article className="space-y-6 max-w-3xl text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
      <SeoHead
        title="Terms and Conditions"
        description="Terms and Conditions governing use of the SkillTrack Student Performance and Career Management Platform."
        canonicalPath="/terms"
      />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Terms and Conditions</h1>
        <p className="text-xs text-slate-500">Last Updated: December 14, 2026</p>
      </header>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Acceptance of Terms</h2>
        <p>
          By accessing or using SkillTrack, you agree to abide by these Terms and Conditions and use the platform solely for lawful educational and personal career planning purposes.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. User Accounts &amp; Responsibilities</h2>
        <p>
          You are responsible for maintaining the confidentiality of your login credentials and for the accuracy of the academic marks, skills, and application details you enter. You agree not to attempt unauthorized access to other users&apos; records or restricted administrative routes.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Intellectual Property &amp; Educational Content</h2>
        <p>
          Original SkillTrack guides, interface designs, and software are protected by applicable intellectual property laws. External opportunities and linked educational resources remain the property of their respective institutions and license holders.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Service Availability</h2>
        <p>
          SkillTrack is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. While we strive for accuracy and uptime, deadlines and eligibility criteria for third-party programs may change without notice—always confirm details on the official program website.
        </p>
      </section>
    </article>
  );
};
