import { createFileRoute } from "@tanstack/react-router";
import { loadAdminSession } from "@/lib/admin-session-route";
import { loadApiKeys } from "./-components/api-key-accounts";
import { ApiKeysPage } from "./-components/api-keys-page";

export const Route = createFileRoute("/(admin)/dashboard/system/api-keys")({
  beforeLoad: () => loadAdminSession(true),
  loader: () => loadApiKeys(),
  component: Page,
});

function Page() {
  const { keys, loadError } = Route.useLoaderData();
  return <ApiKeysPage keys={keys} loadError={loadError} />;
}
