import { createFileRoute } from "@tanstack/react-router";
import { proxyProductApi } from "@/server/product/proxy.server";

export const Route = createFileRoute("/api/backend/$")({
  server: {
    handlers: {
      GET: ({ request, params }) => proxyProductApi(request, params._splat),
      POST: ({ request, params }) => proxyProductApi(request, params._splat),
      PUT: ({ request, params }) => proxyProductApi(request, params._splat),
      DELETE: ({ request, params }) => proxyProductApi(request, params._splat),
    },
  },
});
