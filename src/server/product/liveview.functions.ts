import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { assertSameOrigin, ProductRequestError } from "./backend.server";
import { getPublishedCircuits, setContestPublication } from "./liveview.server";
import { sessionHeaders } from "./session.middleware";
import { requireAdmin } from "./session.server";

export const getLiveviewPublications = createServerFn({ method: "GET" }).handler(() => {
  setResponseHeader("Cache-Control", "no-store");
  return getPublishedCircuits();
});

export const setLiveviewPublication = createServerFn({ method: "POST" })
  .middleware([sessionHeaders])
  .validator(z.object({ contestId: z.number().int().positive(), published: z.boolean() }))
  .handler(async ({ data }) => {
    try {
      assertSameOrigin(getRequest());
      const { token } = await requireAdmin();
      await setContestPublication(data.contestId, data.published, token);
      return { ok: true as const, published: data.published };
    } catch (error) {
      return {
        ok: false as const,
        message:
          error instanceof ProductRequestError && error.status !== 404
            ? error.message
            : "Endpoint publikasi Liveview belum tersedia di API Larasati.",
      };
    }
  });
