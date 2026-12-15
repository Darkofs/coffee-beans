/* global process */
// Serverless endpoint: POST /api/razorpay/verify-payment
// Verifies Razorpay payment signature (when order_id is present) AND confirms
// actual payment status via Razorpay Payments API so cancelled/failed payments never confirm orders.

import crypto from 'node:crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ verified: false, error: 'Method not allowed' });
  }

  const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) {
    return res.status(503).json({
      verified: false,
      error: 'RAZORPAY server credentials are not configured.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_payment_id || !/^pay_[A-Za-z0-9]+$/.test(String(razorpay_payment_id))) {
      return res.status(400).json({
        verified: false,
        status: 'invalid',
        error: 'Missing or invalid Razorpay payment ID.',
      });
    }

    // 1. Cryptographic signature verification when order_id & signature exist
    if (razorpay_order_id && razorpay_signature) {
      const expected = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const expectedBuf = Buffer.from(expected, 'utf8');
      const providedBuf = Buffer.from(String(razorpay_signature), 'utf8');

      const isValid =
        expectedBuf.length === providedBuf.length &&
        crypto.timingSafeEqual(expectedBuf, providedBuf);

      if (!isValid) {
        return res.status(400).json({
          verified: false,
          status: 'invalid_signature',
          error: 'Payment signature verification failed.',
        });
      }
    }

    // 2. Verify live payment status directly with Razorpay Payments API
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const paymentRes = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`,
      {
        method: 'GET',
        headers: { Authorization: `Basic ${auth}` },
      }
    );

    const paymentData = await paymentRes.json();
    if (!paymentRes.ok) {
      return res.status(paymentRes.status).json({
        verified: false,
        status: 'unverified',
        error: paymentData?.error?.description || 'Could not confirm payment with Razorpay.',
      });
    }

    const rzpStatus = String(paymentData.status || '').toLowerCase();
    const isConfirmed = rzpStatus === 'captured' || rzpStatus === 'authorized';

    if (!isConfirmed) {
      return res.status(400).json({
        verified: false,
        status: rzpStatus || 'failed',
        error:
          paymentData?.error_description ||
          `Payment was not confirmed (status: ${rzpStatus || 'incomplete'}).`,
      });
    }

    return res.status(200).json({
      verified: true,
      status: rzpStatus,
      method: paymentData.method || '',
      orderId: razorpay_order_id || paymentData.order_id || '',
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    return res.status(500).json({
      verified: false,
      status: 'error',
      error: err?.message || 'Unexpected payment verification error.',
    });
  }
}
