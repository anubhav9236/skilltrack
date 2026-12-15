import crypto from 'node:crypto';

/**
 * Vercel Serverless Function: Razorpay Webhook Verification & Subscription Sync
 *
 * SECURITY:
 * - Verifies Razorpay HMAC-SHA256 webhook signature using timingSafeEqual.
 * - Never trusts frontend payment callbacks; updates Appwrite subscription state only from verified webhooks.
 * - Requires RAZORPAY_WEBHOOK_SECRET, APPWRITE_API_KEY, and PAYMENTS_ENABLED === 'true'.
 */

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (process.env.PAYMENTS_ENABLED !== 'true') {
    return res.status(503).json({
      error: 'Webhooks inactive while payments are disabled pending approval.',
    });
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const appwriteApiKey = process.env.APPWRITE_API_KEY;
  const appwriteProject = process.env.VITE_APPWRITE_PROJECT_ID;
  const appwriteEndpoint = (process.env.VITE_APPWRITE_ENDPOINT || 'https://nyc.cloud.appwrite.io/v1').replace(/\/$/, '');
  const databaseId = process.env.VITE_APPWRITE_DATABASE_ID || 'skilltrack_db';

  if (!webhookSecret || !appwriteApiKey || !appwriteProject) {
    return res.status(500).json({ error: 'Webhook or Appwrite server secrets not configured.' });
  }

  const signature = req.headers['x-razorpay-signature'];
  if (!signature || typeof signature !== 'string') {
    return res.status(400).json({ error: 'Missing webhook signature header.' });
  }

  try {
    const rawBody = await readRawBody(req);
    const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(401).json({ error: 'Invalid webhook signature.' });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;
    const paymentEntity = event.payload?.payment?.entity;
    const userId = paymentEntity?.notes?.userId;
    const planId = paymentEntity?.notes?.planId || 'pro_monthly';

    if (!userId) {
      return res.status(200).json({ received: true, ignored: 'No userId metadata attached.' });
    }

    const statusMap = {
      'payment.captured': 'active',
      'payment.failed': 'failed',
      'subscription.activated': 'active',
      'subscription.cancelled': 'cancelled',
    };

    const nextStatus = statusMap[eventType];
    if (!nextStatus) {
      return res.status(200).json({ received: true, ignored: `Unhandled event ${eventType}` });
    }

    // Record payment/subscription event in Appwrite (server-side API key)
    await fetch(`${appwriteEndpoint}/databases/${databaseId}/collections/subscriptions/documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Appwrite-Project': appwriteProject,
        'X-Appwrite-Key': appwriteApiKey,
      },
      body: JSON.stringify({
        documentId: `sub_${paymentEntity?.id || Date.now()}`,
        data: {
          userId,
          planId,
          status: nextStatus,
          provider: 'razorpay',
          paymentId: paymentEntity?.id || '',
          amount: paymentEntity?.amount || 0,
          currency: paymentEntity?.currency || 'INR',
          eventType,
          updatedAt: new Date().toISOString(),
        },
        permissions: [`read("user:${userId}")`],
      }),
    });

    return res.status(200).json({ received: true, status: nextStatus });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Webhook processing error.' });
  }
}
