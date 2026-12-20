import type { ApiResponse } from "@/lib/api/api-client";
import { DEFAULT_API_BASE_URL } from "@/lib/api/api-helper";

export class ProductRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ProductRequestError";
  }
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  // Fetch Metadata is supplied by the browser and remains accurate behind a reverse proxy.
  // If a proxy removes it, accept the known public origin or the direct request origin.
  const allowed = site
    ? site === "same-origin"
    : origin === "https://larasati.online" || origin === new URL(request.url).origin;
  if (!allowed) {
    throw new ProductRequestError(403, "Permintaan harus berasal dari aplikasi Midwife.");
  }
}

export async function requestBackend(path: string, token?: string, options?: RequestInit) {
  const baseUrl = DEFAULT_API_BASE_URL;
  const headers = new Headers(options?.headers);
  headers.set("accept", "application/json");
  if (token) headers.set("authorization", `Bearer ${token}`);
  try {
    return await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      redirect: "error",
      cache: "no-store",
      signal: options?.signal ?? AbortSignal.timeout(20_000),
    });
  } catch {
    throw new ProductRequestError(502, "Backend Larasati belum merespons.");
  }
}

export async function readBackendData<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => null)) as Partial<ApiResponse<T>> | null;
  if (!response.ok || body?.status === false) {
    throw new ProductRequestError(response.ok ? 400 : response.status, body?.message || "Permintaan backend gagal.");
  }
  if (!body || body.data === undefined) {
    throw new ProductRequestError(502, "Respons backend tidak sesuai kontrak.");
  }
  return body.data;
}

export function backendRoute(path: string | undefined, fallback: string) {
  const route = (path?.trim() || fallback).replace(/\/+$/, "");
  if (!/^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+$/i.test(route)) {
    throw new ProductRequestError(500, "Path API Larasati tidak valid.");
  }
  return route;
}

export async function readBackendMutation(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const body = (await response.json().catch(() => null)) as Partial<ApiResponse> | null;
  if (!response.ok || body?.status === false) {
    throw new ProductRequestError(
      response.ok ? 400 : response.status,
      body?.message || "Perubahan gagal disimpan di API Larasati.",
    );
  }
  if (!body || (body.status !== true && body.data === undefined)) {
    throw new ProductRequestError(502, "Respons mutasi API Larasati tidak sesuai kontrak.");
  }
  return body.data;
}

export function privateJson(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "private, no-store" } });
}

export function errorResponse(error: unknown) {
  if (error instanceof ProductRequestError) {
    return privateJson({ status: false, message: error.message }, error.status);
  }
  return privateJson({ status: false, message: "Permintaan belum dapat diproses." }, 500);
}
