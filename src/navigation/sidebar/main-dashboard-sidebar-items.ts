import { Database, LayoutDashboard, Settings, Trophy, Tv } from "lucide-react";

import { ROOT_ROLE_ID } from "@/lib/product-access";

import type { NavGroup } from "./sidebar-items";

export const mainDashboardSidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Administrasi",
    items: [
      {
        id: "midwife-default",
        title: "Ringkasan OSCE",
        url: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        id: "midwife-liveview",
        title: "Liveview Sirkuit",
        url: "/admin/liveview",
        icon: Tv,
        badge: "live",
      },
    ],
  },
  {
    id: 2,
    label: "Pengelolaan",
    items: [
      {
        id: "midwife-system",
        title: "Sistem",
        icon: Settings,
        subItems: [
          { id: "midwife-users", title: "Pengguna", url: "/dashboard/system/user" },
          { id: "midwife-roles", title: "Peran", url: "/dashboard/system/role" },
          { id: "midwife-api-keys", title: "API Key", url: "/dashboard/system/api-keys" },
        ],
      },
      {
        id: "midwife-master",
        title: "Master",
        icon: Database,
        subItems: [
          { id: "midwife-periode", title: "Periode", url: "/dashboard/master/periode" },
          { id: "midwife-mahasiswa", title: "Mahasiswa", url: "/dashboard/master/mahasiswa" },
          { id: "midwife-kasus", title: "Kasus", url: "/dashboard/master/kasus" },
          { id: "midwife-pasien", title: "Pasien", url: "/dashboard/master/pasien" },
        ],
      },
      {
        id: "midwife-contest",
        title: "Lomba",
        url: "/dashboard/contest",
        icon: Trophy,
      },
    ],
  },
];

export function getDashboardSidebarItems(roleId: number): NavGroup[] {
  if (Number(roleId) === ROOT_ROLE_ID) return mainDashboardSidebarItems;

  return mainDashboardSidebarItems.map((group) => ({
    ...group,
    items: group.items.map((item) =>
      item.subItems ? { ...item, subItems: item.subItems.filter((sub) => sub.id !== "midwife-api-keys") } : item,
    ),
  }));
}
