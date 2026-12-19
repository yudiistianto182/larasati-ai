import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DataTableFeatures } from "@/lib/data-table-features";
import type { AdminUserRow } from "./data";

export const getAdminUsersColumns = (
  onEdit: (user: AdminUserRow) => void,
  onDelete: (user: AdminUserRow) => void,
): ColumnDef<DataTableFeatures, AdminUserRow>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Pilih semua"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Pilih baris"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    id: "user_identity",
    header: "Pengguna",
    accessorFn: (row) => `${row.user_fullname} ${row.user_name}`,
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold text-sm text-foreground leading-tight">
          {row.original.user_fullname || row.original.user_name}
        </span>
        <span className="font-mono text-xs text-muted-foreground leading-normal">
          @{row.original.user_name}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "user_email",
    header: "Email",
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.user_email}</span>,
  },
  {
    accessorKey: "role_name",
    header: "Peran",
    cell: ({ row }) => {
      const role = row.original.role_name || "User";
      const roleLower = role.toLowerCase();
      let badgeStyle = "capitalize font-medium text-xs px-2.5 py-0.5 ";
      let variant: "default" | "secondary" | "outline" = "outline";

      if (roleLower.includes("root")) {
        variant = "default";
        badgeStyle += "bg-primary text-primary-foreground";
      } else if (roleLower.includes("admin")) {
        variant = "secondary";
        badgeStyle += "bg-blue-500/15 text-blue-400 border border-blue-500/30";
      } else if (roleLower.includes("juri")) {
        badgeStyle += "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30";
      } else if (roleLower.includes("reporter")) {
        badgeStyle += "bg-amber-500/15 text-amber-400 border border-amber-500/30";
      } else if (roleLower.includes("peserta")) {
        badgeStyle += "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30";
      } else {
        badgeStyle += "bg-muted text-muted-foreground";
      }

      return (
        <Badge variant={variant} className={badgeStyle}>
          {role}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: () => <div className="text-right">Aksi</div>,
    cell: ({ row }) => (
      <div className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                aria-label={`Aksi untuk ${row.original.user_name}`}
                className="size-8 rounded-md text-muted-foreground hover:bg-muted/50"
                size="icon-sm"
                variant="ghost"
              />
            }
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onEdit(row.original)}>
                Ubah
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => onDelete(row.original)}
              >
                Hapus
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
    enableHiding: false,
    enableSorting: false,
  },
];
