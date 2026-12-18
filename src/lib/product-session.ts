export const PRODUCT_SESSION_EXPIRED = "midwife:session-expired";

export function clearLegacySession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem("app_auth_token");
    window.localStorage.removeItem("app_auth_user");
  } catch {
    // The app session uses an HTTP-only cookie.
  }
}
