import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { isAppwriteConfigured } from '../../lib/appwrite';
import { Link } from 'react-router-dom';
import { Database } from 'lucide-react';

export const StatusBanner: React.FC = () => {
  const { isDemoMode } = useAuth();
  const configured = isAppwriteConfigured();

  if (configured && !isDemoMode) {
    return null;
  }

  return (
    <div className="bg-indigo-50 dark:bg-gradient-to-r dark:from-indigo-950/80 dark:via-slate-900/90 dark:to-purple-950/80 border-b border-indigo-200 dark:border-indigo-800/40 px-4 py-2 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 text-center sm:text-left">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <p>
            <strong className="text-amber-700 dark:text-amber-300 font-semibold">Sample Sandbox Workspace Active:</strong>{' '}
            <span>
              Pre-populated demo records are for exploration only. Sign in with an Appwrite account to track your real personal data.
            </span>
          </p>
        </div>

        <Link
          to="/setup"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors shrink-0"
        >
          <Database className="w-3.5 h-3.5" />
          <span>Appwrite Setup</span>
        </Link>
      </div>
    </div>
  );
};
