export const PRODUCT_SESSION_EXPIRED = "midwife:session-expired";
export const AUTH_TOKEN_KEY = "app_auth_token";
const EXPIRY_KEY = "app_auth_expires_at";

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY)?.trim() || null;
  } catch {
    return null;
  }
}

export function getSessionHeaders(token = getAuthToken()): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getSessionExpiry() {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(EXPIRY_KEY);
  return value && Number.isFinite(Number(value)) ? Number(value) : null;
}

export function saveSession(token: string, expiresAt: number) {
  if (typeof window === "undefined") throw new Error("Login hanya tersedia di browser.");
  try {
    // Publish the token last so other tabs can already read its expiration.
    window.localStorage.removeItem("app_auth_user");
    window.localStorage.setItem(EXPIRY_KEY, String(expiresAt));
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    throw new Error("Sesi tidak dapat disimpan. Izinkan penyimpanan situs di browser, lalu coba lagi.");
  }
}

export function clearSession(token: string) {
  // A delayed response from an older account must not revoke the current login.
  if (getAuthToken() !== token) return;
  window.localStorage.removeItem(EXPIRY_KEY);
  window.localStorage.removeItem("app_auth_user");
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
}

export function expireSession(token: string) {
  if (getAuthToken() !== token) return;
  clearSession(token);
  window.dispatchEvent(new Event(PRODUCT_SESSION_EXPIRED));
}
