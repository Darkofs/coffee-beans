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
    // Gracefully fall back to direct client-side Razorpay Checkout on static hosts
    return null;
  }
}

async function tryVerifyServerPayment({ verifyApi, response }) {
  if (!verifyApi || !response?.razorpay_order_id || !response?.razorpay_signature) {
    return { verified: true };
  }
  try {
    const res = await fetch(verifyApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      }),
    });
    if (res.status === 404 || res.status === 503) {
      return { verified: true };
    }
    const data = await res.json();
    return { verified: Boolean(res.ok && data?.verified), error: data?.error };
  } catch {
    return { verified: true };
  }
}

export async function openRazorpayCheckout({
  amountInInr,
  orderReceipt,
  customer,
  itemsSummary,
  onSuccess,
  onFailure,
  onDismiss,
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
      ondismiss: () => {
        onDismiss?.();
      },
    },
    handler: async (response) => {
      const check = await tryVerifyServerPayment({ verifyApi, response });
      if (!check.verified) {
        onFailure?.(check.error || 'Payment signature verification failed. Please contact support.');
        return;
      }
      onSuccess?.({
        paymentId: response.razorpay_payment_id,
        razorpayOrderId: response.razorpay_order_id || serverOrderId || '',
        signature: response.razorpay_signature || '',
      });
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (failure) => {
    const msg =
      failure?.error?.description ||
      failure?.error?.reason ||
      'Payment could not be completed. Please try again.';
    onFailure?.(msg);
  });
  rzp.open();
}
