import { createFileRoute } from "@tanstack/react-router";
import { getProductSession } from "@/server/product/session.functions";
import { LombaExamContainer } from "./-components/lomba-exam-container";

export interface LombaSearchParams {
  lombaId?: string;
  kasusId?: string;
  expired?: string;
}

export const Route = createFileRoute("/(public)/lomba")({
  validateSearch: (search: Record<string, unknown>): LombaSearchParams => {
    return {
      lombaId: search.lombaId ? String(search.lombaId) : undefined,
      kasusId: search.kasusId ? String(search.kasusId) : undefined,
      expired: search.expired === "1" || search.expired === 1 ? "1" : undefined,
    };
  },
  loader: () => getProductSession(),
  component: LombaPage,
});

function LombaPage() {
  const session = Route.useLoaderData();
  const { lombaId, expired } = Route.useSearch();
  return <LombaExamContainer initialSession={session} preferredContestId={lombaId} sessionExpired={!session && expired === "1"} />;
}
