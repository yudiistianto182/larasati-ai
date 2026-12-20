import { redirect } from "@tanstack/react-router";
import { isAdminRole, ROOT_ROLE_ID } from "@/lib/product-access";
import { authService } from "@/services/api/auth-service";

export async function loadAdminSession(rootOnly = false) {
  const session = await authService.getProfile();
  if (!session) throw redirect({ to: "/lomba", search: {}, replace: true });
  if (rootOnly ? session.user.role_id !== ROOT_ROLE_ID : !isAdminRole(session.user.role_id)) {
    throw redirect({ to: "/unauthorized", replace: true });
  }
  return { session };
}
