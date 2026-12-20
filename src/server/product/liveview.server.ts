import { z } from "zod";
import {
  backendRoute,
  ProductRequestError,
  readBackendData,
  readBackendMutation,
  requestBackend,
} from "./backend.server";

const statuses = z.enum(["Terjadwal", "Berlangsung", "Selesai"]);
const publication = z.object({
  id: z.coerce.number().int().positive(),
  name: z.string().trim().min(1),
  status: statuses,
});

// The public board only needs the group number and its current position.
const circuitPublication = publication.extend({
  groups: z
    .array(z.object({ groupNum: z.number().int().positive(), pos: z.number().int().min(0).max(5) }))
    .refine((groups) => new Set(groups.map(({ groupNum }) => groupNum)).size === groups.length)
    .catch([]),
});

function liveviewPath() {
  return backendRoute(process.env.LARASATI_LIVEVIEW_PATH, "/v1/liveview");
}

export async function getPublishedCircuits() {
  try {
    const response = await requestBackend(liveviewPath(), undefined, { signal: AbortSignal.timeout(5_000) });
    return z.array(circuitPublication).parse(await readBackendData<unknown>(response));
  } catch {
    throw new ProductRequestError(502, "Tayangan sirkuit belum tersedia.");
  }
}

export async function getPublishedContests(applicationKey: string) {
  const path = backendRoute(process.env.LARASATI_INTEGRATION_CONTESTS_PATH, "/v1/integrations/lomba");
  const data = await readBackendData<unknown>(await requestBackend(path, applicationKey));
  const parsed = z.array(publication).safeParse(data);
  if (!parsed.success) throw new ProductRequestError(502, "Format status tayangan dari API Larasati belum sesuai.");
  return parsed.data;
}

export async function setContestPublication(contestId: number, published: boolean, token: string) {
  await readBackendMutation(
    await requestBackend(`${liveviewPath()}/${contestId}`, token, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ published }),
    }),
  );
}
