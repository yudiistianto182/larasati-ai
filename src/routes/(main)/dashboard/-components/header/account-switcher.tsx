import { useState } from "react";

import { EllipsisVertical, LogOut } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton, useSidebar } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { getInitials } from "@/lib/utils";
import { logoutToLomba } from "@/services/api/auth-service";
import { triggerErrorAlert } from "@/stores/error-alert-store";
import type { AuthUserData } from "@/types/api/auth";

interface AccountMenuProps {
  readonly user: AuthUserData;
  readonly inSidebar?: boolean;
}

export function AccountMenu({ user, inSidebar = false }: AccountMenuProps) {
  const { isMobile } = useSidebar();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutToLomba();
    } catch {
      triggerErrorAlert("Gagal Keluar", "Sesi belum bisa diakhiri. Silakan coba lagi.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Menu akun ${user.user_name}`}
        disabled={isLoggingOut}
        render={
          inSidebar ? (
            <SidebarMenuButton
              size="lg"
              className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
            />
          ) : (
            <Button variant="ghost" size="icon" className="rounded-full" />
          )
        }
      >
        <Avatar>
          <AvatarFallback>{getInitials(user.user_name).slice(0, 2)}</AvatarFallback>
        </Avatar>
        {inSidebar && (
          <>
            <span className="grid min-w-0 flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{user.user_name}</span>
              <span className="truncate text-muted-foreground text-xs">{user.user_email}</span>
            </span>
            <EllipsisVertical className="ml-auto" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-60 max-w-[calc(100vw-2rem)]"
        side={inSidebar && !isMobile ? "right" : "bottom"}
        align="end"
      >
        <div className="grid gap-0.5 px-2 py-1.5 text-sm">
          <span className="truncate font-medium">{user.user_name}</span>
          <span className="truncate text-muted-foreground text-xs">{user.user_email}</span>
          <span className="truncate text-muted-foreground text-xs capitalize">{user.role_name}</span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut} variant="destructive">
            {isLoggingOut ? <Spinner /> : <LogOut />}
            {isLoggingOut ? "Sedang keluar…" : "Keluar"}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
