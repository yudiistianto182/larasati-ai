import { useRouter } from "@tanstack/react-router";
import { CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, Pencil, UserCheck, Users, UserX } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { Spinner } from "@/components/ui/spinner";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { StudentAccount } from "@/lib/participant-accounts";
import {
  ManagementHeader,
  ManagementTable,
  RowActions,
  StatusBadge,
} from "@/routes/(admin)/dashboard/-components/management-table";
import { useStudentAccounts } from "./student-accounts";
import { StudentEditor } from "./student-editor";
import { StudentSummary } from "./student-summary";

const pageSize = 15;

export function StudentsPage({ students: initial }: { students: StudentAccount[] }) {
  const router = useRouter();
  const { students, isDemo, save, setActive } = useStudentAccounts(initial);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [editor, setEditor] = useState<StudentAccount | "new" | null>(null);
  const [statusTarget, setStatusTarget] = useState<StudentAccount | null>(null);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const keyword = query.toLowerCase().trim();
  const filtered = students.filter((student) =>
    [student.name, student.username, student.email].some((text) => text?.toLowerCase().includes(keyword)),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const firstPage = Math.max(0, Math.min(current - 1, pages - 3));
  const rows = filtered.slice(current * pageSize, (current + 1) * pageSize);

  function refresh(message: string) {
    setMessage(message);
    if (isDemo) return;
    void router.invalidate().catch(() => setError("Perubahan tersimpan. Muat ulang untuk melihat data terbaru."));
  }

  async function changeStatus() {
    if (!statusTarget) return;
    setUpdating(true);
    setError("");
    try {
      const result = await setActive({ data: { id: statusTarget.id, active: !statusTarget.active } });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setStatusTarget(null);
      refresh(statusTarget.active ? "Akun dinonaktifkan." : "Akun diaktifkan.");
    } catch {
      setError("Status akun belum bisa diubah. Silakan coba lagi.");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 md:gap-6">
      <StudentSummary students={students} isDemo={isDemo} />
      <Card className="@container/management">
        <ManagementHeader
          title="Master Mahasiswa"
          description={
            isDemo
              ? "Data contoh. Perubahan hilang saat Anda meninggalkan halaman ini."
              : "Kelola akun dan status peserta lomba."
          }
          searchLabel="Cari mahasiswa"
          query={query}
          onSearch={(value) => {
            setQuery(value);
            setPage(0);
          }}
          addLabel="Tambah Mahasiswa"
          onAdd={() => {
            setEditor("new");
            setError("");
          }}
        />
        <CardContent className="flex flex-col gap-4 px-0">
          {message && !error && (
            <div className="px-4">
              <Alert role="status">
                <CheckCircle2 />
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            </div>
          )}
          {error && !statusTarget && (
            <div className="px-4">
              <Alert variant="destructive">
                <CircleAlert />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}
          {rows.length ? (
            <ManagementTable label="Daftar mahasiswa">
              <TableHeader>
                <TableRow>
                  <TableHead>Mahasiswa</TableHead>
                  <TableHead className="hidden @2xl:table-cell">Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-14 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((student) => (
                  <TableRow key={student.id} className="border-border/60 hover:bg-muted/30">
                    <TableCell className="whitespace-normal">
                      <div className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
                        <span className="font-semibold leading-tight">{student.name}</span>
                        <span className="font-mono text-muted-foreground text-xs">@{student.username}</span>
                        <span className="text-muted-foreground text-xs @2xl:hidden">{student.email}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden wrap-anywhere whitespace-normal text-muted-foreground @2xl:table-cell">
                      {student.email}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={student.active ? "Aktif" : "Nonaktif"} />
                    </TableCell>
                    <TableCell className="text-right">
                      <RowActions name={student.name}>
                        <DropdownMenuItem onClick={() => setEditor(student)}>
                          <Pencil /> Ubah
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant={student.active ? "destructive" : "default"}
                          onClick={() => {
                            setStatusTarget(student);
                            setError("");
                          }}
                        >
                          {student.active ? <UserX /> : <UserCheck />}
                          {student.active ? "Nonaktifkan" : "Aktifkan"}
                        </DropdownMenuItem>
                      </RowActions>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </ManagementTable>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users />
                </EmptyMedia>
                <EmptyTitle>{keyword ? "Mahasiswa tidak ditemukan" : "Belum ada mahasiswa"}</EmptyTitle>
                <EmptyDescription>
                  {keyword ? "Coba kata kunci lain." : "Tambahkan mahasiswa agar bisa dipilih untuk tim lomba."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
          {pages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 pt-4">
              <span className="text-muted-foreground">
                Halaman {current + 1} dari {pages}
              </span>
              <Pagination className="mx-0 w-auto" aria-label="Halaman mahasiswa">
                <PaginationContent>
                  <PaginationItem>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Sebelumnya"
                      disabled={current === 0}
                      onClick={() => setPage(current - 1)}
                    >
                      <ChevronLeft />
                    </Button>
                  </PaginationItem>
                  {Array.from({ length: Math.min(3, pages) }, (_, index) => firstPage + index).map((index) => (
                    <PaginationItem key={index}>
                      <Button
                        variant={current === index ? "outline" : "ghost"}
                        size="icon"
                        aria-current={current === index ? "page" : undefined}
                        onClick={() => setPage(index)}
                      >
                        {index + 1}
                      </Button>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Berikutnya"
                      disabled={current + 1 === pages}
                      onClick={() => setPage(current + 1)}
                    >
                      <ChevronRight />
                    </Button>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>
      {editor && (
        <StudentEditor
          students={students}
          isDemo={isDemo}
          onSave={save}
          student={editor === "new" ? undefined : editor}
          onClose={() => setEditor(null)}
          onSaved={() => {
            if (editor === "new") {
              setQuery("");
              setPage(0);
            }
            setEditor(null);
            refresh("Data mahasiswa tersimpan.");
          }}
        />
      )}
      {statusTarget && (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open && !updating) setStatusTarget(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="wrap-anywhere">
                {statusTarget.active ? "Nonaktifkan" : "Aktifkan"} akun {statusTarget.name}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                {isDemo
                  ? "Perubahan ini hanya berlaku pada akun contoh di halaman ini."
                  : statusTarget.active
                    ? "Akun akan dikeluarkan dari pilihan peserta baru. Riwayat keanggotaan tetap tercatat."
                    : "Akun akan kembali tersedia untuk penugasan tim lomba."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <AlertDialogFooter>
              <Button type="button" variant="outline" disabled={updating} onClick={() => setStatusTarget(null)}>
                Batal
              </Button>
              <Button
                type="button"
                variant={statusTarget.active ? "destructive" : "default"}
                disabled={updating}
                onClick={changeStatus}
              >
                {updating && <Spinner data-icon="inline-start" />}
                {statusTarget.active ? "Nonaktifkan" : "Aktifkan"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
