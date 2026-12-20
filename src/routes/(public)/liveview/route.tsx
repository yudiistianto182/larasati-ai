import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getLiveviewPublications } from "@/server/product/liveview.functions";
import { PublicLiveview } from "./-components/public-liveview";

export const Route = createFileRoute("/(public)/liveview")({
  validateSearch: z.object({ contestId: z.coerce.number().int().positive().optional().catch(undefined) }),
  loader: async () => {
    try {
      return { contests: await getLiveviewPublications(), available: true };
    } catch {
      return { contests: [], available: false };
    }
  },
  component: PublicLiveviewRoute,
});

function PublicLiveviewRoute() {
  const { contests, available } = Route.useLoaderData();
  const { contestId } = Route.useSearch();
  return <PublicLiveview contestId={contestId} initialContests={contests} initialError={!available} />;
}
