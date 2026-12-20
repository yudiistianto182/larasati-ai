import { redirect } from "@tanstack/react-router";
import { isAdminRole, ROOT_ROLE_ID } from "@/lib/product-access";
import { getProductSession } from "@/server/product/session.functions";

export async function loadAdminSession(rootOnly = false) {
  const session = await getProductSession();
  if (!session) throw redirect({ to: "/lomba", search: {}, replace: true });
  if (rootOnly ? session.user.role_id !== ROOT_ROLE_ID : !isAdminRole(session.user.role_id)) {
    throw redirect({ to: "/unauthorized", replace: true });
  }
  return { session };
}
