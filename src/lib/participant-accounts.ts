import type { SysUserItem } from "@/types/api/sys-user";
import { isParticipantRole } from "./product-access";

export function readSystemUsers(data: unknown): SysUserItem[] {
  if (Array.isArray(data)) return data as SysUserItem[];
  if (data && typeof data === "object" && "data" in data && Array.isArray(data.data)) {
    return data.data as SysUserItem[];
  }
  throw new Error("Daftar akun dari backend belum tersedia.");
}

export function isActiveParticipant(user: SysUserItem) {
  return isParticipantRole(user.user_role_id) && Number(user.user_is_banned ?? 0) === 0;
}

export interface StudentAccount {
  id: number;
  username: string;
  name: string;
  email: string;
  active: boolean;
}
