import React from 'react';
import { SeoHead } from '../../components/common/SeoHead';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <article className="space-y-6 max-w-3xl text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
      <SeoHead
        title="Privacy Policy"
        description="Read SkillTrack's Privacy Policy detailing minimal data collection, Appwrite document-level security, and student privacy protections."
        canonicalPath="/privacy-policy"
      />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Privacy Policy</h1>
        <p className="text-xs text-slate-500">Last Updated: December 14, 2026</p>
      </header>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Information We Collect</h2>
        <p>
          SkillTrack collects only the information necessary to provide student performance tracking and career organization features: your account name, email address, optional educational details (college, degree/course, semester, grading scale), coursework grades you choose to enter, skill assessments, projects, certifications, and application records. We do not collect unnecessary sensitive identifiers such as government IDs, financial account numbers, or home street addresses.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. How Your Data Is Stored &amp; Protected</h2>
        <p>
          Authenticated accounts store records in Appwrite Databases protected by row-level permissions (<code>Permission.read(Role.user(userId))</code>), ensuring no student can view or modify another student&apos;s private records. In local Sandbox Demo mode, sample data is stored only in your browser&apos;s local storage.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. No Sale or Unauthorized Disclosure</h2>
        <p>
          We never sell, rent, or trade student personal data, academic marks, or application history to third parties, recruiters, or data brokers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Advertising &amp; Cookies Notice</h2>
        <p>
          SkillTrack is currently completely ad-free. If advertising is enabled in the future, any third-party advertising partners (such as Google AdSense) will only operate with appropriate user consent, and student academic records or private application data will never be used for ad personalization.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Your Rights &amp; Data Control</h2>
        <p>
          You can view, edit, export (via PDF progress reports), or delete your academic records, skill assessments, and applications directly within SkillTrack at any time.
        </p>
      </section>
    </article>
  );
};
