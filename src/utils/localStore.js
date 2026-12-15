const KEYS = {
  CART: 'cbm_cart_v1',
  ORDERS: 'cbm_orders_v1',
  LAST_SHIPPING: 'cbm_last_shipping_v1',
};

function safeRead(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadCart() {
  const data = safeRead(KEYS.CART, []);
  return Array.isArray(data) ? data : [];
}

export function saveCart(items) {
  safeWrite(KEYS.CART, Array.isArray(items) ? items : []);
}

export function loadOrders() {
  const data = safeRead(KEYS.ORDERS, []);
  return Array.isArray(data) ? data : [];
}

export function appendOrder(order) {
  const existing = loadOrders();
  const next = [order, ...existing];
  safeWrite(KEYS.ORDERS, next);
  return next;
}

export function loadLastShipping() {
  const data = safeRead(KEYS.LAST_SHIPPING, null);
  return data && typeof data === 'object' ? data : null;
}

export function saveLastShipping(shipping) {
  if (!shipping) return;
  safeWrite(KEYS.LAST_SHIPPING, {
    fullName: shipping.fullName?.trim() || '',
    email: shipping.email?.trim() || '',
    phone: shipping.phone?.trim() || '',
    address: shipping.address?.trim() || '',
    city: shipping.city?.trim() || '',
    pincode: shipping.pincode?.trim() || '',
  });
}
