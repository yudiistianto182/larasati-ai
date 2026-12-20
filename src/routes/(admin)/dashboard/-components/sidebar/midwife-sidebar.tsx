import { Link } from "@tanstack/react-router";

import { Crown } from "lucide-react";
import { useShallow } from "zustand/react/shallow";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { APP_CONFIG } from "@/config/app-config";
import type { NavGroup } from "@/navigation/sidebar/sidebar-items";
import { NavMain } from "@/routes/(main)/dashboard/-components/sidebar/nav-main";
import { NavUser } from "@/routes/(main)/dashboard/-components/sidebar/nav-user";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import type { AuthUserData } from "@/types/api/auth";

type MidwifeSidebarProps = React.ComponentProps<typeof Sidebar> & {
  authUser: AuthUserData;
  items: readonly NavGroup[];
};

export function MidwifeSidebar({ authUser, items, ...props }: MidwifeSidebarProps) {
  const { sidebarVariant, sidebarCollapsible, isSynced } = usePreferencesStore(
    useShallow((s) => ({
      sidebarVariant: s.values.sidebar_variant,
      sidebarCollapsible: s.values.sidebar_collapsible,
      isSynced: s.isSynced,
    })),
  );

  const variant = isSynced ? sidebarVariant : props.variant;
  const collapsible = isSynced ? sidebarCollapsible : props.collapsible;

  return (
    <Sidebar {...props} variant={variant} collapsible={collapsible}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link to="/dashboard" />}>
              <Crown />
              <span className="font-semibold text-base">{APP_CONFIG.name}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={items} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={authUser} />
      </SidebarFooter>
    </Sidebar>
  );
}
