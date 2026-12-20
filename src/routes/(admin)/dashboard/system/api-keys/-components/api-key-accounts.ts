import { useState } from "react";
import { isManagementDemo } from "@/routes/(admin)/dashboard/-components/management-source";
import { changeProductKey, getProductKeys, saveProductKey } from "@/server/product/api-keys.functions";
import type { ProductApiKey } from "@/types/product-api-key";

const metadata = { expires_at: null, updated_at: 0, updated_by: 0 };
const sampleKeys: ProductApiKey[] = [
  {
    ...metadata,
    id: "demo-gemini",
    kind: "provider",
    name: "Anamnesis",
    provider: "gemini",
    hint: "a011",
    state: "active",
  },
  {
    ...metadata,
    id: "demo-gemini-backup",
    kind: "provider",
    name: "Anamnesis cadangan",
    provider: "gemini",
    hint: "a012",
    state: "inactive",
  },
  {
    ...metadata,
    id: "demo-simli",
    kind: "provider",
    name: "Pasien virtual",
    provider: "simli",
    hint: "p003",
    state: "active",
  },
  {
    ...metadata,
    id: "demo-elevenlabs",
    kind: "provider",
    name: "Suara pasien",
    provider: "elevenlabs",
    hint: "s678",
    state: "inactive",
  },
  {
    ...metadata,
    id: "demo-liveview",
    kind: "application",
    name: "Tayangan kampus",
    provider: null,
    hint: "t001",
    state: "active",
  },
  {
    ...metadata,
    id: "demo-archive",
    kind: "application",
    name: "Simulasi semester lalu",
    provider: null,
    hint: "t002",
    state: "revoked",
  },
];

export async function loadApiKeys() {
  return isManagementDemo ? { keys: sampleKeys, loadError: null } : getProductKeys();
}

export function useApiKeys(initial: ProductApiKey[]) {
  const [rows, setRows] = useState(initial);
  if (!isManagementDemo) {
    return { keys: initial, save: saveProductKey, change: changeProductKey, isDemo: false };
  }

  function save({ data }: Parameters<typeof saveProductKey>[0]): ReturnType<typeof saveProductKey> {
    const { id, kind, name, provider } = data;
    const now = Date.now();
    const issuedKey = !id && kind === "application" ? `demo_only_${now.toString(36)}` : null;
    // Display a synthetic suffix, even when a provider key was entered.
    const hint = issuedKey || data.secret ? now.toString(36).slice(-4) : undefined;
    setRows((current) => {
      if (id) {
        return current.map((key) =>
          key.id === id ? { ...key, name, hint: hint ?? key.hint, updated_at: now } : key,
        );
      }
      const key: ProductApiKey = {
        ...metadata,
        id: `demo-${now}`,
        kind,
        name,
        provider: provider ?? null,
        hint: hint ?? "",
        state: kind === "application" ? "active" : "inactive",
        updated_at: now,
      };
      return [key, ...current];
    });
    return Promise.resolve({ ok: true as const, issuedKey });
  }

  function change({ data }: Parameters<typeof changeProductKey>[0]): ReturnType<typeof changeProductKey> {
    const target = rows.find((row) => row.id === data.id);
    if (!target || target.state === "revoked") {
      return Promise.resolve({ ok: false as const, message: "Key contoh ini tidak tersedia." });
    }
    const now = Date.now();
    const issuedKey = data.action === "rotate" ? `demo_only_${now.toString(36)}` : null;
    const state = data.action === "revoke" ? "revoked" : data.action === "deactivate" ? "inactive" : "active";
    setRows((current) =>
      current.map((key): ProductApiKey => {
        if (key.id === data.id) {
          return { ...key, state, hint: issuedKey?.slice(-4) ?? key.hint, updated_at: now };
        }
        if (
          data.action === "activate" &&
          target.provider &&
          key.provider === target.provider &&
          key.state === "active"
        ) {
          return { ...key, state: "inactive", updated_at: now };
        }
        return key;
      }),
    );
    return Promise.resolve({ ok: true as const, issuedKey });
  }

  return { keys: rows, save, change, isDemo: true };
}
