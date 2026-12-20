/**
 * API Helper & Configuration Utilities
 * 
 * Membentuk URL media dari konfigurasi Larasati.
 */

const STORAGE_KEYS = {
  API_BASE_URL: "app_api_base_url",
} as const;

// Default API Base URL
export const DEFAULT_API_BASE_URL = "https://larasati.online/api";

/**
 * Mendapatkan API Base URL saat ini:
 * Prioritas: LocalStorage (jika custom bukan legacy localhost) -> Fallback default (https://larasati.online/api)
 */
export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const customUrl = localStorage.getItem(STORAGE_KEYS.API_BASE_URL);
    if (customUrl && customUrl.trim() && !customUrl.includes("localhost:3333")) {
      return customUrl.trim().replace(/\/+$/, "");
    }
  }
  return DEFAULT_API_BASE_URL;
}

/**
 * Mengubah API Base URL secara dinamis saat runtime
 */
export function setApiBaseUrl(newUrl: string): void {
  if (typeof window !== "undefined") {
    const cleanUrl = newUrl.trim().replace(/\/+$/, "");
    localStorage.setItem(STORAGE_KEYS.API_BASE_URL, cleanUrl);
  }
}

/**
 * Mereset API Base URL ke default
 */
export function resetApiBaseUrl(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEYS.API_BASE_URL);
  }
}

/**
 * Membentuk URL lengkap gambar storage API:
 * Format: api_url/storage/{casequestci_image} -> https://larasati.online/api/storage/{casequestci_image}
 */
export function buildStorageUrl(imagePath?: string | null): string {
  if (!imagePath || !imagePath.trim()) return "";
  const trimmed = imagePath.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  const apiBase = getApiBaseUrl().replace(/\/+$/, "");
  const cleanPath = trimmed.replace(/^\/?(api\/)?(storage\/)?/, "");
  return `${apiBase}/storage/${cleanPath}`;
}
