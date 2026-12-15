import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Moon, Sun, Target, ArrowLeft } from 'lucide-react';

export const PublicLayout: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to={user ? '/' : '/login'} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md">
              <Target className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              SkillTrack
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Link to="/pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400">Pricing</Link>
            <Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">About</Link>
            <Link to="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">Contact</Link>
            <Link to="/privacy-policy" className="hover:text-indigo-600 dark:hover:text-indigo-400">Privacy</Link>
            <Link to="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400">Terms</Link>
            <Link to="/disclaimer" className="hover:text-indigo-600 dark:hover:text-indigo-400">Disclaimer</Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to={user ? '/' : '/login'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{user ? 'Back to Dashboard' : 'Sign In'}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} SkillTrack Educational Platform. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400">Pricing</Link>
            <Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">About Us</Link>
            <Link to="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">Contact Us</Link>
            <Link to="/privacy-policy" className="hover:text-indigo-600 dark:hover:text-indigo-400">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400">Terms & Conditions</Link>
            <Link to="/disclaimer" className="hover:text-indigo-600 dark:hover:text-indigo-400">Disclaimer</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
