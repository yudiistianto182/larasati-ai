import { createHash } from "node:crypto";
import { getRequest, setResponseHeader, setResponseStatus } from "@tanstack/react-start/server";
import { isAdminRole, ROOT_ROLE_ID } from "@/lib/product-access";
import type { ProfileResponseData } from "@/types/api/auth";
import { ProductRequestError, readBackendData, requestBackend } from "./backend.server";

const pendingProfiles = new Map<string, Promise<ProfileResponseData>>();

function fetchProfile(token: string) {
  const lookup = createHash("sha256").update(token).digest("hex");
  const pending = pendingProfiles.get(lookup);
  if (pending) return pending;
  const result = requestBackend("/v1/auth/profile", token)
    .then(readBackendData<ProfileResponseData>)
    .finally(() => pendingProfiles.delete(lookup));
  pendingProfiles.set(lookup, result);
  return result;
}

function rejectSession(): never {
  setResponseStatus(401);
  throw new ProductRequestError(401, "Sesi berakhir. Silakan masuk kembali.");
}

export async function authenticate() {
  setResponseHeader("Cache-Control", "private, no-store");
  const authorization = getRequest().headers.get("authorization");
  const token = authorization?.match(/^Bearer +([^\s,]+)$/i)?.[1];
  if (!token) rejectSession();

  try {
    const profile = await fetchProfile(token);
    const user = profile?.user;
    if (!user?.user_id || !Number(user.role_id) || Number(user.user_is_banned ?? 0) !== 0) {
      throw new ProductRequestError(401, "Sesi login tidak valid.");
    }
    return { token, profile };
  } catch (error) {
    if (error instanceof ProductRequestError && [400, 401, 403].includes(error.status)) {
      rejectSession();
    }
    throw error;
  }
}

export async function requireAdmin(rootOnly = false) {
  const auth = await authenticate();
  const role = Number(auth.profile.user.role_id);
  if (rootOnly ? role !== ROOT_ROLE_ID : !isAdminRole(role)) {
    throw new ProductRequestError(403, "Akun ini tidak punya izin untuk tindakan tersebut.");
  }
  return auth;
}
