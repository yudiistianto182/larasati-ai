import * as React from "react";
import {
  type ColumnFiltersState,
  type PaginationState,
  type SortingState,
  useTable,
} from "@tanstack/react-table";
import { Eye, EyeOff, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { emailError, newPasswordError, requiredText, useFieldValidation } from "@/hooks/use-field-validation";
import { dataTableFeatures } from "@/lib/data-table-features";
import { roleService, userService } from "@/services/api";

import { adminRoles, type AdminUserRow } from "./data";
import { getAdminUsersColumns } from "./users-columns";
import { AdminUsersTable } from "./users-table";

export function AdminUsers() {
  // Users list state (purely from API, no fallback data)
  const [users, setUsers] = React.useState<AdminUserRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  // Master roles state (loaded dynamically from roleService.getDropdown / Master Role API)
  const [availableRoles, setAvailableRoles] = React.useState(adminRoles);
  const hasFetchedRef = React.useRef(false);

  const fetchUsers = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await userService.getAll();
      const rawList = Array.isArray(res.data)
        ? res.data
        : (res.data && typeof res.data === "object" && "data" in res.data && Array.isArray((res.data as any).data))
        ? (res.data as any).data
        : null;

      if (rawList) {
        setUsers(
          rawList.map((u: any, idx: number) => ({
            user_id: u.user_id,
            user_name: u.user_name || "",
            user_fullname: u.user_fullname || u.user_name || "-",
            user_email: u.user_email || "-",
            user_role_id: Number(u.user_role_id ?? u.role_id ?? 0),
            role_name: u.role_name || u.role?.role_name || "User",
            user_is_banned: u.user_is_banned ?? 0,
            numb: u.numb ?? idx + 1,
          }))
        );
      }
    } catch (e) {
      console.error("[Users] Failed to fetch users:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    fetchUsers();

    // Memuat master role untuk dropdown dari Master Role API
    async function fetchRoles() {
      try {
        const roleRes = await roleService.getDropdown();
        if (roleRes.status && Array.isArray(roleRes.data) && roleRes.data.length > 0) {
          setAvailableRoles(
            roleRes.data.map((r) => ({
              role_id: Number(r.id),
              role_name: String(r.text),
            }))
          );
        } else {
          const allRoles = await roleService.getAll();
          if (allRoles.status && Array.isArray(allRoles.data) && allRoles.data.length > 0) {
            setAvailableRoles(
              allRoles.data.map((r) => ({
                role_id: Number(r.id),
                role_name: String(r.text),
              }))
            );
          }
        }
      } catch (err) {
        console.warn("[Users] Gagal memuat master role dari API:", err);
      }
    }

    fetchRoles();
  }, [fetchUsers]);

  // Dialog open states
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<AdminUserRow | null>(null);
  const [deletingUser, setDeletingUser] = React.useState<AdminUserRow | null>(null);

  const [username, setUsername] = React.useState("");
  const [fullname, setFullname] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [roleId, setRoleId] = React.useState<number | null>(null);
  const validRole = availableRoles.some((role) => role.role_id === roleId && role.role_id > 0);
  const taken = (field: "user_name" | "user_email", value: string) =>
    users.some((user) =>
      user.user_id !== editingUser?.user_id && user[field]?.toLowerCase() === value.trim().toLowerCase(),
    );
  const form = useFieldValidation({
    username: editingUser
      ? undefined
      : requiredText(username, "Nama pengguna") ??
        (taken("user_name", username) ? "Nama pengguna sudah digunakan." : undefined),
    fullname: requiredText(fullname, "Nama lengkap"),
    email: emailError(email) ?? (taken("user_email", email) ? "Email sudah digunakan." : undefined),
    role: validRole ? undefined : "Pilih peran pengguna.",
    password: newPasswordError(password, Boolean(editingUser)),
  });
  const resetForm = form.reset;

  const generateRandomPassword = React.useCallback(() => {
    return Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }, []);

  // TanStack table states
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "user_identity", desc: false }]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const openUserForm = React.useCallback(
    (user: AdminUserRow | null) => {
      resetForm();
      setShowPassword(false);
      setEditingUser(user);
      setUsername(user?.user_name ?? "");
      setFullname(user?.user_fullname ?? "");
      setEmail(user?.user_email === "-" ? "" : (user?.user_email ?? ""));
      setRoleId(user?.user_role_id ?? null);
      setPassword("");
      setIsDialogOpen(true);
    },
    [resetForm],
  );

  const handleDeleteTrigger = React.useCallback((user: AdminUserRow) => {
    setDeletingUser(user);
  }, []);

  const columns = React.useMemo(
    () => getAdminUsersColumns(openUserForm, handleDeleteTrigger),
    [openUserForm, handleDeleteTrigger]
  );

  const table = useTable({
    features: dataTableFeatures,
    data: users,
    columns,
    state: {
      sorting,
      columnFilters,
      pagination,
    },
    getRowId: (row) => String(row.user_id),
    autoResetPageIndex: false,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
  });

  const searchQuery = (table.getColumn("user_identity")?.getFilterValue() as string | undefined) ?? "";

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || !form.validate() || roleId === null) return;

    setIsSaving(true);
    try {
      const payload = {
        user_name: editingUser ? editingUser.user_name : username.trim(),
        user_fullname: fullname.trim(),
        user_email: email.trim(),
        user_role_id: String(roleId),
        user_is_banned: String(editingUser?.user_is_banned ?? 0),
        ...(password && { user_password: password }),
      };
      if (editingUser) {
        await userService.update(editingUser.user_id, payload);
      } else {
        await userService.create(payload);
      }
      await fetchUsers();
      setIsDialogOpen(false);
      setPassword("");
    } catch (err) {
      console.error("[Users] Gagal menyimpan pengguna:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDeleteUser = async () => {
    if (!deletingUser) return;
    try {
      await userService.delete(deletingUser.user_id);
      await fetchUsers();
    } catch (err) {
      console.error("[Users] Gagal menghapus user:", err);
    }
    setDeletingUser(null);
  };

  // Convert roles mapping to options formatted for Select items attribute
  const roleSelectItems = React.useMemo(
    () => availableRoles.map((r) => ({ value: String(r.role_id), label: r.role_name })),
    [availableRoles]
  );

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Card>
        <CardHeader className="border-b has-data-[slot=card-action]:grid-cols-1 md:has-data-[slot=card-action]:grid-cols-[1fr_auto]">
          <CardTitle className="text-xl leading-none">Pengguna</CardTitle>
          <CardDescription className="max-w-sm leading-snug">
            Kelola akun pengguna dan peran mereka dalam lomba.
          </CardDescription>
          <CardAction className="col-start-1 row-start-auto flex w-full flex-wrap justify-start gap-2 justify-self-stretch md:col-start-2 md:row-span-2 md:row-start-1 md:w-auto md:flex-nowrap md:justify-end md:justify-self-end">
            <InputGroup className="h-7 w-full md:w-64">
              <InputGroupAddon align="inline-start">
                <Search className="size-3.5" />
              </InputGroupAddon>
              <InputGroupInput
                className="h-7"
                aria-label="Cari pengguna"
                placeholder="Cari pengguna…"
                value={searchQuery}
                onChange={(event) => {
                  table.getColumn("user_identity")?.setFilterValue(event.target.value || undefined);
                  table.setPageIndex(0);
                }}
              />
            </InputGroup>
            <Button size="sm" onClick={() => openUserForm(null)}>
              <Plus data-icon="inline-start" /> Tambah Pengguna
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-0">
          <AdminUsersTable table={table} isLoading={isLoading} />
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !isSaving && setIsDialogOpen(open)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingUser ? "Ubah Pengguna" : "Tambah Pengguna"}</DialogTitle>
            <DialogDescription>
              {editingUser ? "Perbarui data dan peran pengguna." : "Isi semua kolom untuk membuat akun pengguna."}
            </DialogDescription>
          </DialogHeader>
          <form noValidate onSubmit={handleUserSubmit} className="flex flex-col gap-4">
            <FieldGroup className="gap-4">
              <Field data-invalid={form.invalid("username")} data-disabled={Boolean(editingUser)}>
                <FieldLabel htmlFor="user-name">Nama pengguna</FieldLabel>
                <Input
                  {...form.props("username")}
                  id="user-name"
                  maxLength={100}
                  placeholder="siti.rahma"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  disabled={Boolean(editingUser)}
                  required={!editingUser}
                />
                {form.error("username")}
              </Field>
              <Field data-invalid={form.invalid("fullname")}>
                <FieldLabel htmlFor="user-fullname">Nama lengkap</FieldLabel>
                <Input
                  {...form.props("fullname")}
                  id="user-fullname"
                  maxLength={150}
                  placeholder="Siti Rahma"
                  value={fullname}
                  onChange={(event) => setFullname(event.target.value)}
                  required
                />
                {form.error("fullname")}
              </Field>
              <Field data-invalid={form.invalid("email")}>
                <FieldLabel htmlFor="user-email">Email</FieldLabel>
                <Input
                  {...form.props("email")}
                  id="user-email"
                  type="email"
                  placeholder="siti.rahma@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
                {form.error("email")}
              </Field>
              <Field data-invalid={form.invalid("role")}>
                <FieldLabel htmlFor="user-role">Peran</FieldLabel>
                <Select
                  items={roleSelectItems}
                  value={validRole ? String(roleId) : null}
                  onValueChange={(value) => setRoleId(value === null ? null : Number(value))}
                  required
                >
                  <SelectTrigger {...form.props("role")} id="user-role" className="w-full">
                    <SelectValue placeholder="Pilih peran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {roleSelectItems.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {form.error("role")}
              </Field>
              <Field data-invalid={form.invalid("password")}>
                <FieldLabel htmlFor="user-password">
                  {editingUser ? "Kata sandi baru (opsional)" : "Kata sandi"}
                </FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    {...form.props("password")}
                    id="user-password"
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    placeholder={editingUser ? "Kosongkan jika tidak diubah" : "Masukkan kata sandi"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required={!editingUser}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      size="icon-xs"
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      onClick={() => setShowPassword((visible) => !visible)}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </InputGroupButton>
                    <InputGroupButton type="button" onClick={() => setPassword(generateRandomPassword())}>
                      Acak
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {form.error("password")}
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={isSaving} onClick={() => setIsDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Spinner data-icon="inline-start" />}
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete User Modal */}
      <Dialog open={deletingUser !== null} onOpenChange={(open) => !open && setDeletingUser(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Hapus Pengguna</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus pengguna <strong>{deletingUser?.user_name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setDeletingUser(null)}>
              Batal
            </Button>
            <Button type="button" variant="destructive" onClick={confirmDeleteUser}>
              Ya, Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
