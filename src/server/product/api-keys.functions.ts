import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { PROVIDERS } from "@/types/product-api-key";
import { changeKey, listKeys, productKeyId, saveKey } from "./api-keys.server";
import { assertSameOrigin, ProductRequestError } from "./backend.server";
import { sessionHeaders } from "./session.middleware";
import { requireAdmin } from "./session.server";

const keyInput = z.object({
  id: productKeyId.optional(),
  kind: z.enum(["provider", "application"]),
  name: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9][a-z0-9._ -]*$/i),
  provider: z.enum(PROVIDERS).optional(),
  secret: z.string().trim().min(8).max(1024).optional(),
});

export const getProductKeys = createServerFn({ method: "GET" })
  .middleware([sessionHeaders])
  .handler(async () => {
    const { token } = await requireAdmin(true);
    try {
      return { keys: await listKeys(token), loadError: null };
    } catch (error) {
      return {
        keys: [],
        loadError:
          error instanceof ProductRequestError && error.status !== 404
            ? error.message
            : "Endpoint daftar API key belum tersedia.",
      };
    }
  });

async function manageKey(mutate: (token: string) => Promise<string | null>) {
  try {
    assertSameOrigin(getRequest());
    const { token } = await requireAdmin(true);
    return { ok: true as const, issuedKey: await mutate(token) };
  } catch (error) {
    return {
      ok: false as const,
      message:
        error instanceof ProductRequestError && error.status !== 404
          ? error.message
          : "Aksi ini belum tersedia di API Larasati.",
    };
  }
}

export const saveProductKey = createServerFn({ method: "POST" })
  .middleware([sessionHeaders])
  .validator(keyInput)
  .handler(({ data }) => manageKey((token) => saveKey(data, token)));

export const changeProductKey = createServerFn({ method: "POST" })
  .middleware([sessionHeaders])
  .validator(z.object({ id: productKeyId, action: z.enum(["activate", "deactivate", "revoke", "rotate"]) }))
  .handler(({ data }) => manageKey((token) => changeKey(data.id, data.action, token)));
