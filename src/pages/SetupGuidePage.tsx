import React, { useState } from 'react';
import {
  testAppwriteConnection,
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT_ID,
  APPWRITE_DATABASE_ID,
  APPWRITE_TABLE_ID,
} from '../lib/appwrite';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';
import {
  Database,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { cn } from '../lib/utils';

export const SetupGuidePage: React.FC = () => {
  const [testResult, setTestResult] = useState<{
    tested: boolean;
    success: boolean;
    message: string;
    details?: any;
  }>({
    tested: false,
    success: false,
    message: '',
  });
  const [isTesting, setIsTesting] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);

  const envSample = `# Appwrite Cloud / Self-hosted endpoint
VITE_APPWRITE_ENDPOINT=${APPWRITE_ENDPOINT}

# Your Appwrite Project ID
VITE_APPWRITE_PROJECT_ID=${APPWRITE_PROJECT_ID || 'your_appwrite_project_id'}

# Database ID (e.g. skilltrack_db)
VITE_APPWRITE_DATABASE_ID=${APPWRITE_DATABASE_ID}

# Primary Opportunities Table / Collection ID
VITE_APPWRITE_TABLE_ID=${APPWRITE_TABLE_ID}
`;

  const handleTestConnection = async () => {
    setIsTesting(true);
    try {
      const res = await testAppwriteConnection();
      setTestResult({
        tested: true,
        success: res.success,
        message: res.message,
        details: res.details,
      });
    } catch (err: any) {
      setTestResult({
        tested: true,
        success: false,
        message: err?.message || 'Connection test encountered an error',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleCopyEnv = () => {
    navigator.clipboard.writeText(envSample);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2000);
  };

  const collections = [
    { id: APPWRITE_TABLE_ID, purpose: 'User tracked opportunities & applications (11 attributes, preserved)' },
    { id: 'student_profiles', purpose: 'College, course, semester, career paths, projects & certifications' },
    { id: 'academic_records', purpose: 'Semester-wise subjects, credits, marks, grades & grade points' },
    { id: 'skill_assessments', purpose: 'Self-reported & verified skill assessments with source and date' },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <SeoHead
        title="Appwrite TablesDB & RBAC Setup"
        description="Configure Appwrite TablesDB collections, row-level security, and Admin labels for SkillTrack."
        canonicalPath="/setup"
      />

      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Backend &amp; Database Integration</span>
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
          <Database className="w-8 h-8 text-indigo-500" />
          <span>Appwrite TablesDB Setup &amp; Migration</span>
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-3xl leading-relaxed">
          SkillTrack preserves your existing <code>opportunities</code> collection while supporting non-destructive schema extensions for student profiles, academic records, and skill assessments with per-user document-level security.
        </p>
      </div>

      {/* Live Connection Diagnostics Card */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-500" />
              <span>Live Connection Diagnostics</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Probe your configured Appwrite endpoint and project
            </p>
          </div>

          <Button
            onClick={handleTestConnection}
            isLoading={isTesting}
            icon={<RefreshCw className={cn('w-4 h-4', isTesting && 'animate-spin')} />}
          >
            Test Appwrite Connection
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-3 border-y border-slate-200 dark:border-slate-800/80 text-xs">
          <div>
            <span className="text-slate-500 block uppercase font-semibold">Endpoint</span>
            <code className="text-slate-800 dark:text-slate-300 font-mono break-all">{APPWRITE_ENDPOINT}</code>
          </div>
          <div>
            <span className="text-slate-500 block uppercase font-semibold">Project ID</span>
            <code className="text-indigo-600 dark:text-indigo-300 font-mono break-all">
              {APPWRITE_PROJECT_ID || 'Not set in .env'}
            </code>
          </div>
          <div>
            <span className="text-slate-500 block uppercase font-semibold">Database ID</span>
            <code className="text-slate-800 dark:text-slate-300 font-mono break-all">{APPWRITE_DATABASE_ID}</code>
          </div>
          <div>
            <span className="text-slate-500 block uppercase font-semibold">Primary Table ID</span>
            <code className="text-slate-800 dark:text-slate-300 font-mono break-all">{APPWRITE_TABLE_ID}</code>
          </div>
        </div>

        {testResult.tested && (
          <div
            className={cn(
              'mt-4 p-4 rounded-xl border flex items-start gap-3 text-sm animate-fade-in',
              testResult.success
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-200'
            )}
          >
            {testResult.success ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-bold">{testResult.success ? 'Appwrite Connection Verified' : 'Connection Check Warning'}</p>
              <p className="text-xs mt-1 leading-relaxed">{testResult.message}</p>
            </div>
          </div>
        )}
      </div>

      {/* Automated Non-Destructive Migration Command */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Non-Destructive Database Migration Script
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Run the updated setup script with an Appwrite Server API Key (kept out of frontend code) to create the extended collections without touching existing records:
        </p>
        <pre className="p-4 rounded-xl bg-slate-900 text-indigo-300 font-mono text-xs overflow-x-auto">
          {`node scripts/setup-db.mjs ${APPWRITE_PROJECT_ID || '<PROJECT_ID>'} <YOUR_APPWRITE_API_KEY> ${APPWRITE_ENDPOINT}`}
        </pre>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {collections.map((c) => (
            <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs">
              <code className="font-bold text-indigo-600 dark:text-indigo-400">{c.id}</code>
              <p className="text-slate-600 dark:text-slate-400 mt-1">{c.purpose}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Admin RBAC Setup */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Admin Role-Based Access Setup</h3>
        <p>
          In Appwrite Console &gt; <strong>Auth &gt; Users</strong>, select an administrator user and add the label <code>admin</code>. Normal student accounts cannot assign labels to themselves, keeping <code>/admin</code> strictly restricted.
        </p>
      </div>

      {/* .env snippet */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Frontend Environment Variables</h3>
          <button
            type="button"
            onClick={handleCopyEnv}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700"
          >
            {copiedEnv ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedEnv ? 'Copied!' : 'Copy .env'}</span>
          </button>
        </div>
        <pre className="p-4 rounded-xl bg-slate-900 font-mono text-xs text-indigo-300 overflow-x-auto">
          {envSample}
        </pre>
      </div>
    </div>
  );
};
