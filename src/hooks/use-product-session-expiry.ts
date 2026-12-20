import { useEffect } from "react";
import { AUTH_TOKEN_KEY, expireSession, getAuthToken, PRODUCT_SESSION_EXPIRED } from "@/lib/product-session";

export function useProductSessionExpiry(expiresAt?: number) {
  useEffect(() => {
    const token = getAuthToken();
    const expired = () => window.location.replace("/lomba?expired=1");
    const syncAccount = () => {
      // A full navigation discards the old account's route data and in-memory stores.
      if (getAuthToken() !== token) window.location.replace("/lomba");
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === AUTH_TOKEN_KEY || event.key === null) syncAccount();
    };
    let timeout: number | undefined;
    const scheduleExpiry = () => {
      if (!token || expiresAt === undefined) return;
      const remaining = expiresAt - Date.now();
      if (remaining <= 0) {
        expireSession(token);
        return;
      }
      timeout = window.setTimeout(scheduleExpiry, Math.min(remaining, 2_147_483_647));
    };
    window.addEventListener(PRODUCT_SESSION_EXPIRED, expired);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", syncAccount);
    scheduleExpiry();
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener(PRODUCT_SESSION_EXPIRED, expired);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", syncAccount);
    };
  }, [expiresAt]);
}
