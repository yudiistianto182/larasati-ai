import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar";
import type { AuthUserData } from "@/types/api/auth";

import { AccountMenu } from "../header/account-switcher";

export function NavUser({ user }: { readonly user: AuthUserData }) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <AccountMenu user={user} inSidebar />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
