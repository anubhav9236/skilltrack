import React, { useState } from 'react';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { studentService } from '../../services/studentService';
import { isValidEmail } from '../../lib/validation';
import { CheckCircle2, Mail, MessageSquare } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !isValidEmail(email) || !subject.trim() || message.trim().length < 10) {
      setError('Please enter a valid name, email address, subject, and a message of at least 10 characters.');
      return;
    }

    studentService.saveContactInquiry({
      $id: 'inq-' + Date.now(),
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  const inputClass =
    'w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <article className="space-y-8 max-w-3xl">
      <SeoHead
        title="Contact Us"
        description="Contact the SkillTrack team for support, opportunity corrections, privacy questions, or partnership inquiries."
        canonicalPath="/contact"
      />

      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Contact Us</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Have a question about SkillTrack, want to report a broken opportunity link, or need help with your account? Send us a message below.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
          <Mail className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <h2 className="font-bold text-slate-900 dark:text-white text-sm">Support Email</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              <a href="mailto:support@skilltrack.edu" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                support@skilltrack.edu
              </a>
            </p>
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
          <MessageSquare className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <h2 className="font-bold text-slate-900 dark:text-white text-sm">Response Window</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              We review student inquiries and opportunity correction requests within 2 business days.
            </p>
          </div>
        </div>
      </div>

      <section className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
        {submitted ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Inquiry Recorded</p>
              <p className="text-xs mt-1">
                Your message has been saved locally in this workspace. To dispatch automated emails in production, connect an email provider (e.g., Resend or Appwrite Messaging) via a serverless endpoint.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Subject *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`${inputClass} resize-none`}
              />
            </div>
            <Button type="submit">Send Message</Button>
          </form>
        )}
      </section>
    </article>
  );
};
