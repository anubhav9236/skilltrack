import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SeoHead } from '../components/common/SeoHead';
import { Button } from '../components/common/Button';
import {
  Activity,
  ArrowRight,
  BarChart2,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { enterDemoMode, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSandbox = () => {
    enterDemoMode();
    navigate('/');
  };

  const features = [
    {
      icon: Activity,
      color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
      title: 'Student Performance Detector',
      desc: 'Track semester-wise CGPA/GPA, compare subject trends, and separate self-reported skills from verified diagnostic scores with exact sources and dates.',
    },
    {
      icon: Compass,
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
      title: 'Verified Opportunities Hub',
      desc: 'Browse curated internships, scholarships, hackathons, online courses, and student programs with official links, eligibility criteria, and verification dates.',
    },
    {
      icon: Briefcase,
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      title: 'Application Pipeline & Calendar',
      desc: 'Track every stage from Interested to Selected, log interview history, set follow-up reminders, and view deadlines on an interactive monthly calendar.',
    },
    {
      icon: Sparkles,
      color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      title: 'Explainable Career Matches',
      desc: 'Get opportunity and learning resource recommendations aligned with your skills, projects, and career paths—with clear explanations for every suggestion.',
    },
    {
      icon: BookOpen,
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      title: 'Learning Resource Center',
      desc: 'Access original SkillTrack study checklists and properly attributed open educational documentation across DSA, web development, interviews, and resumes.',
    },
    {
      icon: BarChart2,
      color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
      title: 'Analytics & PDF Reports',
      desc: 'Visualize academic trajectories, skill gaps, and weekly progress—and download clean PDF progress reports directly from your browser.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <SeoHead
        title="SkillTrack — Student Performance & Career Management Platform"
        description="Track college grades, separate verified from self-reported skills, discover verified internships and hackathons, and manage applications in one unified SaaS workspace."
        canonicalPath="/"
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md">
              <Target className="w-5 h-5" />
            </div>
            <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
              SkillTrack
            </span>
          </Link>

          <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400">Features</a>
            <a href="#preview" className="hover:text-indigo-600 dark:hover:text-indigo-400">Preview</a>
            <Link to="/pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400">Pricing</Link>
            <Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">About</Link>
            <Link to="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">Contact</Link>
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
            {user ? (
              <Link to="/">
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Sign In
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started Free</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden py-14 sm:py-20 px-4 sm:px-6">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-96 bg-gradient-to-b from-indigo-500/15 via-purple-500/10 to-transparent blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Built for College Students &amp; Early-Career Builders</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Master Your <span className="gradient-text">Academic Performance</span> &amp; Career Pipeline
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              SkillTrack unifies semester CGPA tracking, verified vs. self-reported skill assessments, curated opportunities, application deadlines, and PDF progress reports in one private workspace.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/register">
                <Button size="lg" iconRight={<ArrowRight className="w-4 h-4" />}>
                  Start Free Account
                </Button>
              </Link>
              <Button size="lg" variant="outline" onClick={handleSandbox} icon={<Sparkles className="w-4 h-4 text-indigo-500" />}>
                Try Interactive Sandbox
              </Button>
              <Link to="/pricing">
                <Button size="lg" variant="ghost">
                  View Plans
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Student Free tier available forever
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-500" />
                Row-level user data isolation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-500" />
                Zero fake scores or ads
              </span>
            </div>
          </div>
        </section>

        {/* Product Screenshots Showcase */}
        <section id="preview" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="glass-panel rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs font-mono text-slate-400">skilltrack-seven-blush.vercel.app</span>
            </div>
            <img
              src="/screenshots/dashboard-dark.png"
              alt="SkillTrack Student Dashboard showing Academic Standing, Skill Development, Weekly Progress, and Application Pipeline"
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 object-cover"
            />
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Everything You Need to Move From Classroom to Career
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Designed with transparency: every metric cites its source and date, and no automated score ever makes hiring or admission decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <article
                  key={f.title}
                  className="glass-panel glass-panel-hover rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${f.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {f.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <div className="glass-panel rounded-3xl p-8 sm:p-10 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-center space-y-4 shadow-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Organize Your Academic &amp; Career Journey?
            </h2>
            <p className="text-sm text-indigo-100 max-w-xl mx-auto">
              Create your private student workspace in seconds, or explore the interactive demo sandbox with zero signup friction.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/register"
                className="px-6 py-3 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-colors"
              >
                Create Free Account
              </Link>
              <Link
                to="/pricing"
                className="px-6 py-3 rounded-xl bg-indigo-500/40 border border-white/30 text-white font-bold text-sm hover:bg-indigo-500/60 transition-colors"
              >
                Compare Free &amp; Pro Plans
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} SkillTrack — Student Performance &amp; Career Management Platform</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400">Pricing</Link>
            <Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">About</Link>
            <Link to="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">Contact</Link>
            <Link to="/privacy-policy" className="hover:text-indigo-600 dark:hover:text-indigo-400">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400">Terms</Link>
            <Link to="/disclaimer" className="hover:text-indigo-600 dark:hover:text-indigo-400">Disclaimer</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
