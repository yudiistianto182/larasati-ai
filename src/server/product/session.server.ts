import { createHash, randomBytes } from "node:crypto";
import {
  deleteCookie,
  getCookie,
  getRequest,
  setResponseHeader,
  unsealSession,
  updateSession,
} from "@tanstack/react-start/server";
import { isAdminRole, ROOT_ROLE_ID } from "@/lib/product-access";
import { parseProductDate } from "@/lib/product-datetime";
import type { LoginPayload, LoginResponseData, ProductSession, ProfileResponseData } from "@/types/api/auth";
import { assertSameOrigin, ProductRequestError, readBackendData, requestBackend } from "./backend.server";

const cookieName = "midwife_session";
const fallbackSessionLifetime = 8 * 60 * 60 * 1000;
const pendingProfiles = new Map<string, Promise<ProfileResponseData>>();
let developmentSecret: string | undefined;

interface BackendSession {
  token: string;
  userId: number;
  expiresAt: number;
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || new URL(getRequest().url).protocol === "https:",
    sameSite: "lax" as const,
    path: "/",
  };
}

function sessionConfiguration(maxAge?: number) {
  const configuredSecret = process.env.MIDWIFE_SESSION_SECRET?.trim();
  if (!configuredSecret && process.env.NODE_ENV !== "production") {
    developmentSecret ??= randomBytes(32).toString("base64url");
  }
  const password = configuredSecret || developmentSecret;
  if (!password || password.length < 32) {
    throw new ProductRequestError(503, "MIDWIFE_SESSION_SECRET harus diisi dengan nilai acak minimal 32 karakter.");
  }
  return { name: cookieName, password, sessionHeader: false as const, maxAge, cookie: cookieOptions() };
}

async function readSession(): Promise<BackendSession | null> {
  const cookie = getCookie(cookieName);
  if (!cookie) return null;
  const config = sessionConfiguration();
  try {
    const result = await unsealSession(config, cookie);
    const session = result.data as Partial<BackendSession> | undefined;
    if (
      !session ||
      typeof session.token !== "string" ||
      !session.token ||
      typeof session.userId !== "number" ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Date.now()
    )
      return null;
    return { token: session.token, userId: session.userId, expiresAt: session.expiresAt };
  } catch {
    return null;
  }
}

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

function publicProfile(data: ProfileResponseData, expiresAt: number): ProductSession {
  const user = data.user;
  if (!user?.user_id || !Number(user.role_id) || Number(user.user_is_banned ?? 0) !== 0) {
    throw new ProductRequestError(401, "Sesi login tidak valid.");
  }
  return {
    user: {
      user_id: Number(user.user_id),
      user_name: user.user_name,
      user_email: user.user_email,
      role_id: Number(user.role_id),
      role_name: user.role_name,
    },
    contest_team: data.contest_team ?? [],
    scorer: data.scorer ?? [],
    expiresAt,
  };
}

export async function authenticate() {
  const stored = await readSession();
  if (!stored) throw new ProductRequestError(401, "Sesi berakhir. Silakan masuk kembali.");

  try {
    const data = await fetchProfile(stored.token);
    if (Number(data.user?.user_id) !== stored.userId || stored.expiresAt <= Date.now()) {
      throw new ProductRequestError(401, "Sesi login tidak valid.");
    }
    return { token: stored.token, profile: publicProfile(data, stored.expiresAt) };
  } catch (error) {
    if (error instanceof ProductRequestError && [400, 401, 403].includes(error.status)) {
      throw new ProductRequestError(401, "Sesi berakhir. Silakan masuk kembali.");
    }
    throw error;
  }
}

export async function requireAdmin(rootOnly = false) {
  const auth = await authenticate();
  if (rootOnly ? auth.profile.user.role_id !== ROOT_ROLE_ID : !isAdminRole(auth.profile.user.role_id)) {
    throw new ProductRequestError(403, "Akun ini tidak punya izin untuk tindakan tersebut.");
  }
  return auth;
}

export async function getSessionProfile() {
  setResponseHeader("Cache-Control", "private, no-store");
  try {
    return (await authenticate()).profile;
  } catch (error) {
    if (error instanceof ProductRequestError && error.status === 401) return null;
    throw error;
  }
}

export async function startSession(payload: LoginPayload) {
  assertSameOrigin(getRequest());
  const config = sessionConfiguration();
  const loggedIn = await readBackendData<LoginResponseData>(
    await requestBackend("/v1/auth/login", undefined, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
  const token = loggedIn.token?.token;
  if (!token) throw new ProductRequestError(502, "Backend belum memberikan sesi login.");

  const now = Date.now();
  const apiExpiry = parseProductDate(loggedIn.token.expires_at);
  const expiresAt = Number.isFinite(apiExpiry) ? apiExpiry : now + fallbackSessionLifetime;
  if (expiresAt <= now) throw new ProductRequestError(401, "Sesi yang diberikan backend sudah kedaluwarsa.");

  const profile = publicProfile(loggedIn, expiresAt);
  const maxAge = Math.ceil((expiresAt - now) / 1000);
  setResponseHeader("Cache-Control", "private, no-store");
  await updateSession<BackendSession>({ ...config, maxAge }, { token, userId: profile.user.user_id, expiresAt });
  return profile;
}

export async function endSession() {
  assertSameOrigin(getRequest());
  const stored = await readSession().catch(() => null);
  deleteCookie(cookieName, cookieOptions());
  setResponseHeader("Cache-Control", "private, no-store");
  if (!stored) return;

  try {
    await requestBackend("/v1/auth/logout", stored.token, { signal: AbortSignal.timeout(3_000) });
  } catch {
    // The browser cookie has already been cleared.
  }
}
