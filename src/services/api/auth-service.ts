import { apiClient, ApiError } from "@/lib/api/api-client";
import { parseProductDate } from "@/lib/product-datetime";
import { clearSession, expireSession, getAuthToken, getSessionExpiry, saveSession } from "@/lib/product-session";
import type { LoginPayload, LoginResponseData, ProductSession, ProfileResponseData } from "@/types/api/auth";

const fallbackSessionLifetime = 8 * 60 * 60 * 1000;
const pendingProfiles = new Map<string, Promise<ProductSession | null>>();

function sessionFromProfile(profile: ProfileResponseData, expiresAt: number): ProductSession {
  const user = profile?.user;
  if (!Number(user?.user_id) || !Number(user?.role_id) || Number(user.user_is_banned ?? 0) !== 0) {
    throw new ApiError("Sesi login tidak valid.", 401);
  }
  // Login responses also include a token. Never copy it into route data.
  return {
    user: { ...user, user_id: Number(user.user_id), role_id: Number(user.role_id) },
    contest_team: profile.contest_team ?? [],
    scorer: profile.scorer ?? [],
    expiresAt,
  };
}

async function fetchSession(token: string, expiresAt: number) {
  try {
    const { data } = await apiClient.get<ProfileResponseData>("/v1/auth/profile", {
      suppressGlobalErrorModal: true,
    });
    return sessionFromProfile(data, expiresAt);
  } catch (error) {
    // Larasati also returns 400 for a rejected token on the profile endpoint.
    if (error instanceof ApiError && [400, 401, 403].includes(error.statusCode)) {
      expireSession(token);
      return null;
    }
    throw error;
  }
}

export const authService = {
  async login(payload: LoginPayload) {
    const previous = getAuthToken();
    const { data } = await apiClient.post<LoginResponseData>("/v1/auth/login", payload, {
      requiresAuth: false,
      suppressGlobalErrorModal: true,
    });
    if (previous !== getAuthToken()) throw new ApiError("Sesi telah berubah. Muat ulang halaman.", 409);
    const token = data?.token?.token?.trim();
    if (!token) throw new ApiError("API belum memberikan token login.", 502);
    const expiry = parseProductDate(data.token.expires_at);
    const expiresAt = Number.isFinite(expiry) ? expiry : Date.now() + fallbackSessionLifetime;
    if (expiresAt <= Date.now()) throw new ApiError("Sesi yang diberikan API sudah kedaluwarsa.", 401);
    const session = sessionFromProfile(data, expiresAt);
    saveSession(token, expiresAt);
    return session;
  },

  async getProfile() {
    const token = getAuthToken();
    if (!token) return null;
    const expiresAt = getSessionExpiry() ?? Date.now() + fallbackSessionLifetime;
    if (expiresAt <= Date.now()) {
      expireSession(token);
      return null;
    }
    const pending = pendingProfiles.get(token);
    if (pending) return pending;
    const profile = fetchSession(token, expiresAt).finally(() => pendingProfiles.delete(token));
    pendingProfiles.set(token, profile);
    return profile;
  },

  async logout() {
    const token = getAuthToken();
    if (!token) return;
    try {
      await apiClient.get("/v1/auth/logout", {
        suppressGlobalErrorModal: true,
        signal: AbortSignal.timeout(3_000),
      });
    } catch {
      // Local sign-out must also work when the API is unreachable.
    } finally {
      clearSession(token);
    }
  },
};

export async function logoutToLomba() {
  await authService.logout();
  window.location.replace("/lomba");
}
