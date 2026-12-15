const KEYS = {
  CART: 'cbm_cart_v1',
  CURRENT_USER: 'cbm_current_user_v1',
  ACCOUNTS: 'cbm_accounts_v1',
  ORDERS: 'cbm_orders_v1',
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

function safeRemove(key) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function normalizeUserKey(email = '', phone = '') {
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail) return cleanEmail;
  const cleanPhone = phone.replace(/\s+/g, '').trim();
  return cleanPhone || 'guest';
}

export function loadCart() {
  const data = safeRead(KEYS.CART, []);
  return Array.isArray(data) ? data : [];
}

export function saveCart(items) {
  safeWrite(KEYS.CART, Array.isArray(items) ? items : []);
}

export function loadCurrentUser() {
  const data = safeRead(KEYS.CURRENT_USER, null);
  return data && typeof data === 'object' ? data : null;
}

export function saveCurrentUser(user) {
  if (!user) {
    safeRemove(KEYS.CURRENT_USER);
    return;
  }
  safeWrite(KEYS.CURRENT_USER, user);
}

export function loadSavedAccounts() {
  const data = safeRead(KEYS.ACCOUNTS, []);
  return Array.isArray(data) ? data : [];
}

export function upsertSavedAccount(profile) {
  const key = normalizeUserKey(profile.email, profile.phone);
  const existing = loadSavedAccounts();
  const prev = existing.find((acc) => acc.key === key);

  const merged = {
    key,
    name: profile.name?.trim() || prev?.name || 'Coffee Connoisseur',
    email: profile.email?.trim() || prev?.email || '',
    phone: profile.phone?.trim() || prev?.phone || '',
    address: profile.address?.trim() || prev?.address || '',
    city: profile.city?.trim() || prev?.city || '',
    pincode: profile.pincode?.trim() || prev?.pincode || '',
    createdAt: prev?.createdAt || new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  };

  const next = [merged, ...existing.filter((acc) => acc.key !== key)].slice(0, 10);
  safeWrite(KEYS.ACCOUNTS, next);
  return { account: merged, accounts: next };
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
