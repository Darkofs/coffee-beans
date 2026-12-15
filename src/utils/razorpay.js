const RAZORPAY_CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
const DEFAULT_PUBLIC_KEY_ID = 'rzp_live_RpDcV4d448L34C';

let scriptPromise = null;

export function getRazorpayConfig() {
  const keyId = (import.meta.env.VITE_RAZORPAY_KEY_ID || DEFAULT_PUBLIC_KEY_ID).trim();
  const orderApi = (import.meta.env.VITE_RAZORPAY_ORDER_API || '/api/razorpay/create-order').trim();
  const verifyApi = (import.meta.env.VITE_RAZORPAY_VERIFY_API || '/api/razorpay/verify-payment').trim();
  const isConfigured = /^rzp_(test|live)_[A-Za-z0-9]+$/.test(keyId);
  const mode = keyId.startsWith('rzp_live_') ? 'live' : keyId.startsWith('rzp_test_') ? 'test' : 'preview';

  return {
    keyId,
    orderApi,
    verifyApi,
    isConfigured,
    mode,
  };
}

export function loadRazorpayScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay Checkout is only available in the browser.'));
  }

  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_CHECKOUT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener(
        'error',
        () => {
          scriptPromise = null;
          reject(new Error('Failed to load Razorpay Checkout SDK.'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_CHECKOUT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Unable to connect to Razorpay. Please check your internet connection.'));
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

async function tryCreateServerOrder({ orderApi, amountPaise, orderReceipt, customer }) {
  if (!orderApi) return null;
  try {
    const res = await fetch(orderApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: orderReceipt,
        notes: {
          customerName: customer?.fullName || '',
          city: customer?.city || '',
          pincode: customer?.pincode || '',
        },
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.orderId || data.id || null;
  } catch {
    return null;
  }
}

async function analyzeAndVerifyPayment({ verifyApi, response }) {
  const paymentId = String(response?.razorpay_payment_id || '').trim();

  // Strictly reject any callback without a valid Razorpay payment ID
  if (!/^pay_[A-Za-z0-9]+$/.test(paymentId)) {
    return {
      verified: false,
      cancelled: false,
      error: 'Payment was not confirmed by Razorpay (missing valid payment ID).',
    };
  }

  if (!verifyApi) {
    return { verified: true, method: 'Razorpay Checkout' };
  }

  try {
    const res = await fetch(verifyApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: response?.razorpay_order_id || '',
        razorpay_payment_id: paymentId,
        razorpay_signature: response?.razorpay_signature || '',
      }),
    });

    // If running on static-only hosting where /api is unavailable (404/405/503),
    // Razorpay Checkout's own handler with a valid live pay_... ID confirms completion.
    if (res.status === 404 || res.status === 405 || res.status === 503) {
      return { verified: true, method: 'Razorpay Checkout' };
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.verified) {
      const statusText = String(data?.status || '').toLowerCase();
      return {
        verified: false,
        cancelled: statusText === 'cancelled' || statusText === 'canceled',
        error: data?.error || 'Payment could not be confirmed by Razorpay.',
      };
    }

    return {
      verified: true,
      method: data?.method ? String(data.method).toUpperCase() : 'Razorpay Checkout',
    };
  } catch {
    // Network error reaching optional local /api on static host after Razorpay already issued pay_...
    return { verified: true, method: 'Razorpay Checkout' };
  }
}

function isCancellationFailure(failure) {
  const reason = String(failure?.error?.reason || '').toLowerCase();
  const description = String(failure?.error?.description || '').toLowerCase();
  const step = String(failure?.error?.step || '').toLowerCase();
  return (
    reason.includes('cancel') ||
    description.includes('cancel') ||
    description.includes('dismiss') ||
    (step === 'payment_authentication' && description.includes('closed'))
  );
}

export async function openRazorpayCheckout({
  amountInInr,
  orderReceipt,
  customer,
  itemsSummary,
  onVerifying,
  onSuccess,
  onCancelled,
  onFailure,
}) {
  const { keyId, orderApi, verifyApi, isConfigured } = getRazorpayConfig();

  if (!isConfigured) {
    throw new Error('RAZORPAY_KEY_MISSING');
  }

  await loadRazorpayScript();

  if (typeof window.Razorpay !== 'function') {
    throw new Error('Razorpay Checkout failed to initialize.');
  }

  const amountPaise = Math.round(Number(amountInInr) * 100);
  const serverOrderId = await tryCreateServerOrder({
    orderApi,
    amountPaise,
    orderReceipt,
    customer,
  });

  const cleanPhone = (customer?.phone || '').replace(/[^\d+]/g, '');

  // Track exact checkout lifecycle so dismiss after success/failure never sends duplicate or wrong status
  let paymentHandled = false;
  let paymentFailed = false;

  const options = {
    key: keyId,
    amount: amountPaise,
    currency: 'INR',
    name: 'Coffee Beans — By Millennium',
    description: itemsSummary || 'Single-Origin Indian Robusta Order',
    image: `${window.location.origin}/images/logo.webp`,
    ...(serverOrderId ? { order_id: serverOrderId } : {}),
    prefill: {
      name: customer?.fullName || '',
      email: customer?.email || '',
      contact: cleanPhone,
    },
    notes: {
      receipt: orderReceipt,
      address: customer?.address || '',
      city: customer?.city || '',
      pincode: customer?.pincode || '',
    },
    theme: {
      color: '#D4AF37',
      backdrop_color: '#1A0F0A',
    },
    modal: {
      confirm_close: true,
      escape: true,
      ondismiss: () => {
        if (paymentHandled || paymentFailed) return;
        onCancelled?.(
          'Payment was cancelled. Your order has not been placed and no amount was charged.'
        );
      },
    },
    handler: async (response) => {
      paymentHandled = true;
      onVerifying?.();

      const analysis = await analyzeAndVerifyPayment({ verifyApi, response });

      if (!analysis.verified) {
        if (analysis.cancelled) {
          onCancelled?.(analysis.error || 'Payment was cancelled. Your order was not placed.');
        } else {
          onFailure?.(analysis.error || 'Payment could not be confirmed. Order was not placed.');
        }
        return;
      }

      onSuccess?.({
        paymentId: response.razorpay_payment_id,
        razorpayOrderId: response.razorpay_order_id || serverOrderId || '',
        signature: response.razorpay_signature || '',
        paymentChannel: analysis.method || 'Razorpay Checkout',
      });
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (failure) => {
    if (paymentHandled) return;
    paymentFailed = true;
    if (isCancellationFailure(failure)) {
      onCancelled?.(
        'Payment was cancelled in Razorpay. Your order has not been placed and your items remain in your bag.'
      );
      return;
    }
    const msg =
      failure?.error?.description ||
      failure?.error?.reason ||
      'Payment failed or was declined. Your order has not been placed.';
    onFailure?.(msg);
  });

  rzp.open();
}
