import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';
import { Button } from '../components/common/Button';
import { PRICING_PLANS, subscriptionService } from '../services/subscriptionService';
import { CheckCircle2, Info, ShieldCheck, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

export const PricingPage: React.FC = () => {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const handleProPreview = async () => {
    setCheckingOut(true);
    setCheckoutMessage(null);
    const planId = billing === 'yearly' ? 'pro_yearly' : 'pro_monthly';
    const res = await subscriptionService.initiateCheckoutPreview(planId);
    setCheckoutMessage(res.message);
    setCheckingOut(false);
  };

  return (
    <article className="space-y-10 max-w-5xl mx-auto">
      <SeoHead
        title="Plans & Pricing"
        description="Transparent SkillTrack Free and proposed Student Pro plans for academic tracking, skill diagnostics, and career management."
        canonicalPath="/pricing"
      />

      <header className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Student-Friendly Freemium Pricing</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Simple, Transparent Plans for Every Student
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Start free with core grade tracking, skills, opportunities, and applications. Proposed Pro plans unlock advanced PDF portfolio exports and automated study schedules.
        </p>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={cn(
                'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors',
                billing === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling('yearly')}
              className={cn(
                'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors',
                billing === 'yearly' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
              )}
            >
              Yearly (Save 44%)
            </button>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold',
                currency === 'INR' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'
              )}
            >
              INR (₹)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold',
                currency === 'USD' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'
              )}
            >
              USD ($)
            </button>
          </div>
        </div>
      </header>

      {/* Notice: Live payments disabled pending approval */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
        <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
        <div>
          <p className="font-bold">Payment Status: Preview Mode (No Real Charges Active)</p>
          <p className="mt-0.5">
            Razorpay (India) &amp; Stripe (International) server-side webhook integration is prepared in the codebase, and live checkout remains disabled until pricing and merchant verification are approved.
          </p>
        </div>
      </div>

      {checkoutMessage && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-xs text-indigo-800 dark:text-indigo-200">
          <strong>Payment Endpoint Response:</strong> {checkoutMessage}
        </div>
      )}

      {/* Plan Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PRICING_PLANS.map((plan) => {
          const isPro = plan.id === 'pro';
          const price =
            currency === 'INR'
              ? billing === 'yearly'
                ? `₹${plan.yearlyInr}`
                : `₹${plan.monthlyInr}`
              : billing === 'yearly'
              ? `$${plan.yearlyUsd}`
              : `$${plan.monthlyUsd}`;
          const unit = plan.id === 'free' ? 'forever' : billing === 'yearly' ? '/ year' : '/ month';

          return (
            <div
              key={plan.id}
              className={cn(
                'glass-panel rounded-3xl p-6 sm:p-8 border flex flex-col justify-between gap-6',
                isPro
                  ? 'border-indigo-500/60 ring-1 ring-indigo-500/30 bg-gradient-to-b from-indigo-50/60 to-white dark:from-indigo-950/30 dark:to-slate-900/90'
                  : 'border-slate-200 dark:border-slate-800'
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{plan.name}</h2>
                  <span
                    className={cn(
                      'px-2.5 py-0.5 rounded-full text-[11px] font-bold border',
                      isPro
                        ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    )}
                  >
                    {plan.badge}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">{plan.tagline}</p>

                <div className="flex items-baseline gap-1.5 pt-2">
                  <span className="text-4xl font-black text-slate-900 dark:text-white tabular-nums">{price}</span>
                  <span className="text-xs font-semibold text-slate-500">{unit}</span>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isPro ? (
                <Button
                  className="w-full"
                  onClick={handleProPreview}
                  isLoading={checkingOut}
                >
                  Check Checkout Activation Status
                </Button>
              ) : (
                <Link to="/register" className="block">
                  <Button variant="outline" className="w-full">
                    Get Started Free
                  </Button>
                </Link>
              )}
            </div>
          );
        })}
      </section>

      {/* Affiliate & Billing Transparency */}
      <section className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Billing Security &amp; Educational Affiliate Disclosure</span>
        </h3>
        <p>
          When live subscriptions are activated, payments will be verified exclusively via server-side HMAC webhook signatures (Razorpay / Stripe)—never by client-side callbacks alone. Any optional external course affiliate partnerships introduced in the Learning Resource Center will always be clearly labeled and never influence performance analysis.
        </p>
      </section>
    </article>
  );
};
