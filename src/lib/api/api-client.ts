import { DEFAULT_API_BASE_URL } from "@/lib/api/api-helper";
import { expireSession, getAuthToken } from "@/lib/product-session";
import { useErrorAlertStore } from "@/stores/error-alert-store";

export interface ApiResponse<T = unknown> {
  status: boolean;
  message: string;
  data: T;
}

export interface RequestOptions extends RequestInit {
  queryParams?: Record<string, string | number | boolean | null | undefined>;
  requiresAuth?: boolean;
  suppressGlobalErrorModal?: boolean;
  errorTitle?: string;
}

export class ApiError extends Error {
  statusCode: number;
  responseBody?: unknown;

  constructor(message: string, statusCode: number, responseBody?: unknown) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.responseBody = responseBody;
  }
}

function responseMessage(data: unknown, fallback: string) {
  if (!data || typeof data !== "object") return fallback;
  if ("message" in data && data.message) return String(data.message);
  if ("errors" in data && Array.isArray(data.errors) && data.errors.length) {
    return data.errors
      .map((item: unknown) => {
        if (item && typeof item === "object") {
          if ("message" in item) return String(item.message);
          if ("field" in item) return String(item.field);
        }
        return String(item);
      })
      .join(", ");
  }
  return fallback;
}

export async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  const { queryParams, requiresAuth = true, headers: customHeaders, suppressGlobalErrorModal, errorTitle, ...init } =
    options;
  // Authenticated requests always use the trusted API, independent of the media URL preference.
  const url = new URL(`${DEFAULT_API_BASE_URL}/${endpoint.replace(/^\/+/, "")}`);
  for (const [name, value] of Object.entries(queryParams || {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(name, String(value));
  }
  const token = requiresAuth ? getAuthToken() : null;
  if (requiresAuth && !token) throw new ApiError("Sesi berakhir. Silakan masuk kembali.", 401);
  const headers = new Headers(customHeaders);
  if (token) headers.set("authorization", `Bearer ${token}`);
  headers.set("accept", "application/json");
  if (init.body && !(init.body instanceof FormData)) {
    headers.set("content-type", "application/json");
  }

  try {
    const response = await fetch(url, {
      ...init,
      headers,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: init.signal ?? AbortSignal.timeout(20_000),
    });

    const raw = await response.text();
    let data: unknown = null;
    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        if (response.ok) throw new ApiError("Format respons API tidak sesuai.", 502);
      }
    }
    if (token && getAuthToken() !== token) throw new ApiError("Sesi telah berubah.", 401);
    const envelope = data && typeof data === "object" && "status" in data ? data : null;
    if (!response.ok || envelope?.status === false) {
      const fallback = response.ok ? "Permintaan gagal diproses" : `HTTP ${response.status}: ${response.statusText}`;
      throw new ApiError(responseMessage(data, fallback), response.status, data);
    }
    if (envelope && "data" in envelope) return envelope as ApiResponse<T>;
    return { status: true, message: "Success", data: data as T };
  } catch (error) {
    const apiError =
      error instanceof ApiError
        ? error
        : new ApiError(`Koneksi API Gagal: ${error instanceof Error ? error.message : "Network error"}`, 0);

    if (token && token !== getAuthToken()) throw apiError;
    if (apiError.statusCode === 401 && token) {
      expireSession(token);
    } else if (!suppressGlobalErrorModal) {
      useErrorAlertStore
        .getState()
        .showError(errorTitle || "Peringatan Sistem", apiError.message, apiError.statusCode || undefined);
    }

    throw apiError;
  }
}

/**
 * Convenience HTTP Methods
 */
export const apiClient = {
  get: <T>(endpoint: string, options?: Omit<RequestOptions, "method">) =>
    request<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(endpoint, {
      ...options,
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  put: <T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  delete: <T>(endpoint: string, options?: Omit<RequestOptions, "method">) =>
    request<T>(endpoint, { ...options, method: "DELETE" }),
};
