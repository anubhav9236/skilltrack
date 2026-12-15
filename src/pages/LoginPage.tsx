import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { isAppwriteConfigured } from '../lib/appwrite';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';
import {
  Target,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Shield,
  Sun,
  Moon,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, enterDemoMode, enterDemoAdminMode, requestPasswordReset, error, clearError } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const configured = isAppwriteConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setFormError(null);

    if (!email.trim() || !password) {
      setFormError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err: any) {
      setFormError(err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    enterDemoMode();
    navigate('/');
  };

  const handleDemoAdminLogin = () => {
    enterDemoAdminMode();
    navigate('/admin');
  };

  const handlePasswordReset = async () => {
    setFormError(null);
    setResetNotice(null);
    if (!email.trim()) {
      setFormError('Enter your email address above first to request a password reset link.');
      return;
    }
    setIsResetting(true);
    try {
      await requestPasswordReset(email);
      setResetNotice('Password recovery email sent if an account exists for that address.');
    } catch (err: any) {
      setFormError(err?.message || 'Password recovery unavailable.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between py-8 sm:px-6 lg:px-8 relative overflow-hidden">
      <SeoHead
        title="Sign In to SkillTrack"
        description="Sign in to your SkillTrack student performance, skill development, and career tracking workspace."
        canonicalPath="/login"
      />

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full mx-auto px-4 flex justify-end relative z-10">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 my-6">
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-xl shadow-indigo-600/25 border border-indigo-400/30 mb-4">
            <Target className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            SkillTrack
          </h1>
          <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
            Student Performance &amp; Career Suite
          </p>
        </div>

        <div className="mt-6 glass-panel py-8 px-6 sm:px-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl relative">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Database Engine:</span>
            {configured ? (
              <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Appwrite Cloud Live</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-semibold bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span>Sandbox Ready</span>
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {(formError || error) && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError || error}</span>
              </div>
            )}

            {resetNotice && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs">
                {resetNotice}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="student@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={isResetting}
                  className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {isResetting ? 'Sending...' : 'Forgot password?'}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full mt-2"
              isLoading={isSubmitting}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="text-center">
              <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                Sandbox Preview Access
              </span>
            </div>

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleDemoLogin}
              icon={<Sparkles className="w-4 h-4 text-indigo-500" />}
            >
              Explore Student Sandbox
            </Button>

            {!configured && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleDemoAdminLogin}
                icon={<Shield className="w-3.5 h-3.5 text-purple-500" />}
              >
                Preview Admin Console (Local Sandbox)
              </Button>
            )}
          </div>

          <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Don&apos;t have an account yet?{' '}
            <Link to="/register" className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              Sign up here
            </Link>
          </div>
        </div>
      </div>

      <footer className="max-w-5xl w-full mx-auto px-4 pt-4 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-center gap-4 relative z-10">
        <Link to="/welcome" className="hover:text-indigo-500">Home</Link>
        <Link to="/pricing" className="hover:text-indigo-500">Pricing</Link>
        <Link to="/about" className="hover:text-indigo-500">About Us</Link>
        <Link to="/contact" className="hover:text-indigo-500">Contact</Link>
        <Link to="/privacy-policy" className="hover:text-indigo-500">Privacy Policy</Link>
        <Link to="/terms" className="hover:text-indigo-500">Terms</Link>
        <Link to="/disclaimer" className="hover:text-indigo-500">Disclaimer</Link>
      </footer>
    </div>
  );
};
