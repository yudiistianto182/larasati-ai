import type { CSSProperties } from "react";

import { createFileRoute, Outlet } from "@tanstack/react-router";

import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useProductSessionExpiry } from "@/hooks/use-product-session-expiry";
import { loadAdminSession } from "@/lib/admin-session-route";
import { cn } from "@/lib/utils";
import { getDashboardSidebarItems } from "@/navigation/sidebar/main-dashboard-sidebar-items";
import { SessionPending } from "@/routes/-components/session-pending";
import { getDashboardLayout } from "@/server/server-actions";

import { AccountMenu } from "@/routes/(main)/dashboard/-components/header/account-switcher";
import { LayoutControls } from "@/routes/(main)/dashboard/-components/header/layout-controls";
import { SearchDialog } from "@/routes/(main)/dashboard/-components/header/search-dialog";
import { ThemeSwitcher } from "@/routes/(main)/dashboard/-components/header/theme-switcher";
import { MidwifeSidebar } from "./-components/sidebar/midwife-sidebar";

export const Route = createFileRoute("/(admin)/dashboard")({
  ssr: false,
  pendingComponent: SessionPending,
  beforeLoad: () => loadAdminSession(),
  loader: () => getDashboardLayout(),
  component: MidwifeLayout,
});

function MidwifeLayout() {
  const { defaultOpen, variant, collapsible } = Route.useLoaderData();

  const { session } = Route.useRouteContext();
  useProductSessionExpiry(session.expiresAt);
  const items = getDashboardSidebarItems(session.user.role_id);

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 68)",
        } as CSSProperties
      }
    >
      <MidwifeSidebar variant={variant} collapsible={collapsible} authUser={session.user} items={items} />
      <SidebarInset
        className={cn(
          "[html[data-content-layout=centered]_&>*]:mx-auto",
          "[html[data-content-layout=centered]_&>*]:w-full",
          "[html[data-content-layout=centered]_&>*]:max-w-screen-2xl",
          "peer-data-[variant=inset]:border",
          "[--dashboard-header-height:--spacing(12)]",
          "min-w-0 overflow-x-clip",
        )}
      >
        <header
          className={cn(
            "flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12",
            // Handle sticky navbar style with conditional classes so blur, background, z-index, and rounded corners remain consistent across all SidebarVariant layouts.
            "[html[data-navbar-style=sticky]_&]:sticky [html[data-navbar-style=sticky]_&]:top-0 [html[data-navbar-style=sticky]_&]:z-50 [html[data-navbar-style=sticky]_&]:overflow-hidden [html[data-navbar-style=sticky]_&]:rounded-t-[inherit] [html[data-navbar-style=sticky]_&]:bg-background/50 [html[data-navbar-style=sticky]_&]:backdrop-blur-md",
          )}
        >
          <div className="flex w-full items-center justify-between px-4 lg:px-6">
            <div className="flex items-center gap-1 lg:gap-2">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mx-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
              />
              <SearchDialog items={items} />
            </div>
            <div className="flex items-center gap-2">
              <LayoutControls />
              <ThemeSwitcher />
              <AccountMenu user={session.user} />
            </div>
          </div>
        </header>
        {/* Pages can set data-content-padding="false" to render full-bleed app layouts. */}
        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
