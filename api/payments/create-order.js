/**
 * Vercel Serverless Function: Create Razorpay Order (Server-Side Authoritative Pricing)
 *
 * SECURITY:
 * - Remains INACTIVE (HTTP 503) until PAYMENTS_ENABLED === 'true' and server credentials are set.
 * - Verifies caller's Appwrite session via X-Appwrite-JWT before creating an order.
 * - Never trusts client-submitted amounts; derives price strictly from server PLAN_CATALOG.
 */

const PLAN_CATALOG = {
  pro_monthly: { amountInPaise: 14900, currency: 'INR', label: 'SkillTrack Pro (Monthly)' },
  pro_yearly: { amountInPaise: 99900, currency: 'INR', label: 'SkillTrack Pro (Yearly)' },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (process.env.PAYMENTS_ENABLED !== 'true') {
    return res.status(503).json({
      error: 'Live payments are currently disabled pending pricing and provider approval.',
      code: 'PAYMENTS_NOT_ACTIVATED',
    });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const appwriteEndpoint = process.env.VITE_APPWRITE_ENDPOINT || 'https://nyc.cloud.appwrite.io/v1';
  const appwriteProject = process.env.VITE_APPWRITE_PROJECT_ID;

  if (!keyId || !keySecret || !appwriteProject) {
    return res.status(500).json({ error: 'Payment gateway or Appwrite server configuration missing.' });
  }

  const jwt = req.headers['x-appwrite-jwt'];
  if (!jwt || typeof jwt !== 'string') {
    return res.status(401).json({ error: 'Authentication required (missing Appwrite JWT).' });
  }

  try {
    // 1. Verify authenticated user via Appwrite Account API
    const userRes = await fetch(`${appwriteEndpoint.replace(/\/$/, '')}/account`, {
      headers: {
        'X-Appwrite-Project': appwriteProject,
        'X-Appwrite-JWT': jwt,
      },
    });
    if (!userRes.ok) {
      return res.status(401).json({ error: 'Invalid or expired user session.' });
    }
    const user = await userRes.json();

    // 2. Validate planId against server catalog
    const { planId } = req.body || {};
    const plan = PLAN_CATALOG[planId];
    if (!plan) {
      return res.status(400).json({ error: 'Invalid subscription plan selected.' });
    }

    // 3. Create Razorpay Order server-side
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: plan.amountInPaise,
        currency: plan.currency,
        receipt: `st_${user.$id.slice(0, 12)}_${Date.now()}`,
        notes: {
          userId: user.$id,
          planId,
        },
      }),
    });

    const orderData = await orderRes.json();
    if (!orderRes.ok) {
      return res.status(502).json({ error: orderData?.error?.description || 'Failed to create order.' });
    }

    return res.status(200).json({
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      keyId,
      planLabel: plan.label,
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Unexpected payment server error.' });
  }
}
