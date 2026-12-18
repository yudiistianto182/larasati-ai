import { useEffect } from "react";
import { clearLegacySession, PRODUCT_SESSION_EXPIRED } from "@/lib/product-session";

export function useProductSessionExpiry(expiresAt?: number) {
  useEffect(() => {
    clearLegacySession();
    if (expiresAt === undefined) return;
    const expired = () => window.location.replace("/lomba?expired=1");
    let timeout: number;
    const scheduleExpiry = () => {
      const remaining = expiresAt - Date.now();
      timeout = window.setTimeout(remaining <= 0 ? expired : scheduleExpiry, Math.min(Math.max(remaining, 0), 2_147_483_647));
    };
    scheduleExpiry();
    window.addEventListener(PRODUCT_SESSION_EXPIRED, expired);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener(PRODUCT_SESSION_EXPIRED, expired);
    };
  }, [expiresAt]);
}
