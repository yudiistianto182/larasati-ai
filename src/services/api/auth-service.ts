import { ApiError } from "@/lib/api/api-client";
import { clearLegacySession } from "@/lib/product-session";
import { getProductSession, loginProduct, logoutProduct } from "@/server/product/session.functions";
import type { LoginPayload } from "@/types/api/auth";

export const authService = {
  async login(payload: LoginPayload) {
    const result = await loginProduct({ data: payload });
    if (!result.status) throw new ApiError(result.message, 400);
    clearLegacySession();
    return result.data;
  },
  getProfile: () => getProductSession(),
  async logout() {
    await logoutProduct();
    clearLegacySession();
  },
};

export async function logoutToLomba() {
  await authService.logout();
  window.location.replace("/lomba");
}
