import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';
import {
  Target,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register, enterDemoMode, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setFormError('Appwrite requires passwords to be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('Passwords do not match. Please re-enter.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/');
    } catch (err: any) {
      setFormError(err?.message || 'Registration failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    enterDemoMode();
    navigate('/');
  };

  const inputClass =
    'w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between py-10 sm:px-6 lg:px-8 relative overflow-hidden">
      <SeoHead
        title="Create Student Account"
        description="Register for SkillTrack to track academic performance, skills, and career applications privately."
        canonicalPath="/register"
      />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 my-auto">
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-xl shadow-indigo-600/25 border border-indigo-400/30 mb-4">
            <Target className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Create Student Account
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your academic growth, skills, and opportunities in one secure place
          </p>
        </div>

        <div className="mt-8 glass-panel py-8 px-6 sm:px-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {(formError || error) && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError || error}</span>
              </div>
            )}

            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  placeholder="student@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Password (min. 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-confirm"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              By creating an account, you agree to our{' '}
              <Link to="/terms" className="text-indigo-600 dark:text-indigo-400 hover:underline">Terms</Link> and{' '}
              <Link to="/privacy-policy" className="text-indigo-600 dark:text-indigo-400 hover:underline">Privacy Policy</Link>.
            </p>

            <Button
              type="submit"
              className="w-full mt-2"
              isLoading={isSubmitting}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              Sign Up
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleDemoLogin}
              icon={<Sparkles className="w-4 h-4 text-indigo-500" />}
            >
              Explore in Sandbox Mode
            </Button>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>

      <footer className="max-w-5xl w-full mx-auto px-4 pt-6 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-center gap-4">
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
