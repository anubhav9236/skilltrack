export type SubscriptionTier = 'free' | 'pro';
export type SubscriptionStatus = 'active' | 'inactive' | 'failed' | 'cancelled';

export interface SubscriptionSummary {
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  planLabel: string;
  paymentsLive: boolean;
}

export interface PaymentHistoryRecord {
  id: string;
  date: string;
  planLabel: string;
  amountLabel: string;
  status: 'captured' | 'failed' | 'refunded';
  provider: 'razorpay' | 'stripe';
}

export const PRICING_PLANS = [
  {
    id: 'free',
    name: 'Student Free',
    monthlyInr: 0,
    yearlyInr: 0,
    monthlyUsd: 0,
    yearlyUsd: 0,
    tagline: 'Everything you need to track grades, skills, and career deadlines.',
    badge: 'Always Free',
    features: [
      'Student Dashboard & Academic CGPA/GPA Tracking',
      'Self-Reported & Diagnostic Skill Assessments',
      'Verified Opportunities Hub & Bookmarking',
      'Application Tracker with Calendar View',
      'Learning Resource Center & Study Guides',
      'Deadline & Follow-Up Reminders',
    ],
  },
  {
    id: 'pro',
    name: 'SkillTrack Pro',
    monthlyInr: 149,
    yearlyInr: 999,
    monthlyUsd: 2,
    yearlyUsd: 12,
    tagline: 'Advanced career analytics, PDF portfolio exports, and priority planning.',
    badge: 'Proposed Plan · Preview',
    features: [
      'Everything in Student Free',
      'Unlimited Branded PDF Progress & Readiness Reports',
      'Multi-Semester Performance Benchmarking',
      'Automated Weekly Skill-Gap Study Schedules',
      'Priority Verification Alerts & Digest Emails',
      'Early Access to Curated Career Track Roadmaps',
    ],
  },
] as const;

export const subscriptionService = {
  getCurrentSubscription(): SubscriptionSummary {
    return {
      tier: 'free',
      status: 'active',
      planLabel: 'Student Free Plan',
      paymentsLive: false,
    };
  },

  async initiateCheckoutPreview(planId: 'pro_monthly' | 'pro_yearly'): Promise<{
    activated: boolean;
    message: string;
  }> {
    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503 || res.status === 404 || res.status === 401) {
        return {
          activated: false,
          message:
            data?.error ||
            'Live payments are intentionally disabled until you approve pricing and configure Razorpay/Stripe credentials.',
        };
      }
      return {
        activated: res.ok,
        message: data?.error || 'Order initialized.',
      };
    } catch {
      return {
        activated: false,
        message: 'Live payments are disabled pending business setup & approval.',
      };
    }
  },
};
