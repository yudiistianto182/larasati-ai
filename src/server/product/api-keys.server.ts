import { z } from "zod";
import { parseProductDate } from "@/lib/product-datetime";
import type { SysConfigDetail, SysConfigDropdownItem } from "@/types/api";
import { type AiProvider, type ApiKeyKind, type ProductApiKey, PROVIDERS } from "@/types/product-api-key";
import {
  backendRoute,
  ProductRequestError,
  readBackendData,
  readBackendMutation,
  requestBackend,
} from "./backend.server";

const providerConfig = {
  gemini: "GEMINI_API_KEY",
  simli: "SIMLI_API_KEY",
  elevenlabs: "ELEVENLABS_API_KEY",
} as const;

export const productKeyId = z.string().regex(/^[a-z0-9_-]{1,100}$/i);

const keyMetadata = z.object({
  id: z.union([productKeyId, z.number().int().positive()]).transform(String),
  kind: z.enum(["provider", "application"]),
  name: z.string(),
  provider: z.enum(PROVIDERS).nullable().default(null),
  hint: z
    .string()
    .default("")
    .transform((value) => value.slice(-4)),
  state: z.enum(["active", "inactive", "revoked"]),
  expires_at: z.union([z.number().int(), z.string()]).nullable().default(null),
  updated_at: z.number().int().default(0),
  updated_by: z.number().int().default(0),
});

interface KeyForm {
  id?: string;
  kind: ApiKeyKind;
  name: string;
  provider?: AiProvider;
  secret?: string;
}

function keysPath() {
  return backendRoute(process.env.LARASATI_API_KEYS_PATH, "/v1/sys_api_key");
}

export async function listKeys(token: string): Promise<ProductApiKey[]> {
  const data = await readBackendData<unknown>(await requestBackend(keysPath(), token));
  const rows = data && typeof data === "object" && "data" in data ? data.data : data;
  const result = z.array(keyMetadata).safeParse(rows);
  if (!result.success) throw new ProductRequestError(502, "Format daftar API key dari backend belum sesuai.");
  return result.data.map((key) => {
    const expiry = typeof key.expires_at === "string" ? parseProductDate(key.expires_at) : key.expires_at;
    return { ...key, expires_at: expiry !== null && Number.isFinite(expiry) ? expiry : null };
  });
}

async function mutateKey(
  token: string,
  path: string,
  method: "POST" | "PUT" | "DELETE",
  body?: object,
  issuesApplicationKey = false,
) {
  const data = await readBackendMutation(
    await requestBackend(path, token, {
      method,
      ...(body ? { headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}),
    }),
  );
  if (!issuesApplicationKey) return null;

  const issuedKey = z.object({ issued_key: z.string().min(1) }).safeParse(data);
  if (!issuedKey.success) throw new ProductRequestError(502, "API belum mengembalikan nilai key yang baru.");
  return issuedKey.data.issued_key;
}

export function saveKey(input: KeyForm, token: string) {
  const { id, ...body } = input;
  const path = keysPath();
  return mutateKey(token, id ? `${path}/${id}` : path, id ? "PUT" : "POST", body, !id && input.kind === "application");
}

export function changeKey(id: string, action: "activate" | "deactivate" | "revoke" | "rotate", token: string) {
  const path = `${keysPath()}/${id}`;
  if (action === "revoke") return mutateKey(token, path, "DELETE");
  return mutateKey(token, `${path}/${action}`, "POST", undefined, action === "rotate");
}

export async function getProviderKey(provider: AiProvider, token: string) {
  const keyName = providerConfig[provider];
  try {
    const config = await readBackendData<SysConfigDetail>(await requestBackend(`/v1/sys_config/${keyName}`, token));
    return config.config_value?.trim() || null;
  } catch (error) {
    if (!(error instanceof ProductRequestError) || error.status !== 404) return null;
  }
  try {
    const options = await readBackendData<SysConfigDropdownItem[]>(
      await requestBackend("/v1/sys_config?dropdown=1", token),
    );
    return options.find((option) => option.id === keyName)?.text?.trim() || null;
  } catch {
    return null;
  }
}
