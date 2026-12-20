import { createFileRoute } from "@tanstack/react-router";
import { errorResponse, privateJson } from "@/server/product/backend.server";
import { getPublishedContests } from "@/server/product/liveview.server";

export const Route = createFileRoute("/api/integrations/lomba")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const key = /^Bearer ([^\s,]+)$/i.exec(request.headers.get("authorization") || "")?.[1];
        if (!key) return privateJson({ status: false, message: "API key diperlukan." }, 401);
        try {
          return privateJson({ status: true, data: await getPublishedContests(key) });
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
