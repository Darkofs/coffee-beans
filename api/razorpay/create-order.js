/* global process */
// Serverless endpoint: POST /api/razorpay/create-order
// Requires RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET set in server environment variables.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

  if (!keyId || !keySecret) {
    return res.status(503).json({
      error: 'Server Razorpay credentials are not configured.',
      code: 'RAZORPAY_SERVER_UNCONFIGURED',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const amount = Math.round(Number(body.amount));
    const currency = body.currency || 'INR';
    const receipt = String(body.receipt || `CBM-${Date.now()}`).slice(0, 40);

    if (!Number.isFinite(amount) || amount < 100) {
      return res.status(400).json({ error: 'Invalid order amount.' });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency,
        receipt,
        notes: body.notes || {},
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.description || 'Failed to create Razorpay order.',
      });
    }

    return res.status(200).json({
      id: data.id,
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt,
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Unexpected error creating Razorpay order.',
    });
  }
}
