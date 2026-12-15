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
  const cleanPhone = phone.replace(/[\s-]/g, '').trim();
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

export function findSavedAccount(identifier = '') {
  const clean = identifier.trim().toLowerCase();
  const cleanDigits = identifier.replace(/[\s-]/g, '').trim();
  if (!clean) return null;

  const accounts = loadSavedAccounts();
  return (
    accounts.find((acc) => {
      const accEmail = (acc.email || '').trim().toLowerCase();
      const accPhone = (acc.phone || '').replace(/[\s-]/g, '').trim();
      return (
        acc.key === clean ||
        (accEmail && accEmail === clean) ||
        (accPhone && cleanDigits && accPhone === cleanDigits)
      );
    }) || null
  );
}

export function createSavedAccount(profile) {
  const email = (profile.email || '').trim();
  const phone = (profile.phone || '').trim();
  const key = normalizeUserKey(email, phone);
  const existing = loadSavedAccounts();

  const duplicate = existing.find((acc) => {
    const sameEmail = email && acc.email?.trim().toLowerCase() === email.toLowerCase();
    const samePhone =
      phone &&
      acc.phone?.replace(/[\s-]/g, '').trim() === phone.replace(/[\s-]/g, '').trim();
    return acc.key === key || sameEmail || samePhone;
  });

  if (duplicate) {
    return {
      ok: false,
      error: 'An account with this email or mobile already exists on this device. Please Sign In.',
    };
  }

  const account = {
    key,
    name: profile.name?.trim() || 'Coffee Connoisseur',
    email,
    phone,
    password: profile.password || '',
    address: profile.address?.trim() || '',
    city: profile.city?.trim() || '',
    pincode: profile.pincode?.trim() || '',
    createdAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
  };

  const accounts = [account, ...existing].slice(0, 10);
  safeWrite(KEYS.ACCOUNTS, accounts);
  return { ok: true, account, accounts };
}

export function authenticateSavedAccount({ identifier = '', password = '' }) {
  const match = findSavedAccount(identifier);
  if (!match) {
    return {
      ok: false,
      notFound: true,
      error: 'No account found with that email or mobile on this device. Create an account first.',
    };
  }

  if (match.password && match.password !== password) {
    return {
      ok: false,
      error: 'Incorrect password. Please try again.',
    };
  }

  const updated = {
    ...match,
    lastActiveAt: new Date().toISOString(),
  };
  const existing = loadSavedAccounts();
  const accounts = [updated, ...existing.filter((acc) => acc.key !== updated.key)].slice(0, 10);
  safeWrite(KEYS.ACCOUNTS, accounts);
  return { ok: true, account: updated, accounts };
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
    password: profile.password ?? prev?.password ?? '',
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
