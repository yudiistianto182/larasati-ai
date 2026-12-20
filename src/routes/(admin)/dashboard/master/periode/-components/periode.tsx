import * as React from "react";
import {
  type ColumnFiltersState,
  type PaginationState,
  type SortingState,
  useTable,
} from "@tanstack/react-table";
import { Calendar, CheckCircle2, Clock, Plus, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { requiredText, useFieldValidation } from "@/hooks/use-field-validation";
import { dataTableFeatures } from "@/lib/data-table-features";
import { periodeService } from "@/services/api";

import type { PeriodeRow } from "./data";
import { getPeriodeColumns } from "./periode-columns";
import { PeriodeTable } from "./periode-table";

export function Periode() {
  // Periodes list state (purely from API, no fallback data)
  const [periodes, setPeriodes] = React.useState<PeriodeRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const hasFetchedRef = React.useRef(false);

  const fetchPeriodes = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await periodeService.getAll();
      const rawList = Array.isArray(res.data)
        ? res.data
        : (res.data && typeof res.data === "object" && "data" in res.data && Array.isArray((res.data as any).data))
        ? (res.data as any).data
        : [];

      setPeriodes(
        rawList.map((item: any) => ({
          periode_id: item.periode_id,
          periode_name: item.periode_name,
        }))
      );
    } catch (e) {
      console.error("[Periode] Gagal memuat data periode:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    fetchPeriodes();
  }, [fetchPeriodes]);

  // Dialog and form states
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingPeriode, setEditingPeriode] = React.useState<PeriodeRow | null>(null);
  const [periodeName, setPeriodeName] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const duplicate = periodes.some(
    (period) =>
      period.periode_id !== editingPeriode?.periode_id &&
      period.periode_name?.trim().toLowerCase() === periodeName.trim().toLowerCase(),
  );
  const form = useFieldValidation({
    name: requiredText(periodeName, "Nama periode") ?? (duplicate ? "Nama periode sudah digunakan." : undefined),
  });
  const resetForm = form.reset;

  // Delete confirmation states
  const [deletingPeriode, setDeletingPeriode] = React.useState<PeriodeRow | null>(null);

  // TanStack table states
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "periode_name", desc: false }]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const openPeriodeForm = React.useCallback(
    (periode: PeriodeRow | null) => {
      resetForm();
      setEditingPeriode(periode);
      setPeriodeName(periode?.periode_name ?? "");
      setIsDialogOpen(true);
    },
    [resetForm],
  );

  const handleDeleteTrigger = React.useCallback((periode: PeriodeRow) => {
    setDeletingPeriode(periode);
  }, []);

  const columns = React.useMemo(
    () => getPeriodeColumns(openPeriodeForm, handleDeleteTrigger),
    [openPeriodeForm, handleDeleteTrigger],
  );

  const table = useTable({
    features: dataTableFeatures,
    data: periodes,
    columns,
    state: {
      sorting,
      columnFilters,
      pagination,
    },
    getRowId: (row) => String(row.periode_id),
    autoResetPageIndex: false,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
  });

  const searchQuery = (table.getColumn("periode_name")?.getFilterValue() as string | undefined) ?? "";

  const handlePeriodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || !form.validate()) return;

    setIsSaving(true);
    try {
      const payload = { periode_name: periodeName.trim() };
      if (editingPeriode) {
        await periodeService.update(editingPeriode.periode_id, payload);
      } else {
        await periodeService.create(payload);
      }
      await fetchPeriodes();
      setIsDialogOpen(false);
    } catch (err) {
      console.error("[Periode] Gagal menyimpan periode:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDeletePeriode = async () => {
    if (!deletingPeriode) return;
    try {
      await periodeService.delete(deletingPeriode.periode_id);
      await fetchPeriodes();
    } catch (err) {
      console.error("[Periode] Gagal menghapus periode:", err);
    }
    setDeletingPeriode(null);
  };

  // Stats calculation
  const totalPeriode = periodes.length;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {/* Metric Summary Cards */}
      <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs sm:grid-cols-3 dark:*:data-[slot=card]:bg-card">
        <Card>
          <CardHeader>
            <CardTitle>
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Calendar className="size-4" />
              </div>
            </CardTitle>
            <CardDescription>Total Periode</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="font-medium text-3xl tabular-nums leading-none tracking-tight">{totalPeriode}</div>
              <Badge>
                Terdaftar
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">Kalender pelaksanaan terkonfigurasi</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <Clock className="size-4" />
              </div>
            </CardTitle>
            <CardDescription>Periode Aktif</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="font-medium text-3xl tabular-nums leading-none tracking-tight">
                {totalPeriode > 0 ? "1" : "0"}
              </div>
              <Badge variant="secondary">
                Berjalan
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">Sedang dalam masa operasional</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <div className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                <CheckCircle2 className="size-4" />
              </div>
            </CardTitle>
            <CardDescription>Status Jadwal</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="font-medium text-3xl tabular-nums leading-none tracking-tight">100%</div>
              <Badge variant="outline">
                Tersinkron
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">Jadwal lomba terhubung dengan baik</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card>
        <CardHeader className="border-b has-data-[slot=card-action]:grid-cols-1 md:has-data-[slot=card-action]:grid-cols-[1fr_auto]">
          <div>
            <CardTitle className="text-xl leading-none">Master Periode</CardTitle>
            <CardDescription className="max-w-md mt-1 leading-snug">
              Kelola dan atur periode pelaksanaan sistem serta batasan waktu operasional.
            </CardDescription>
          </div>

          <CardAction className="col-start-1 row-start-auto flex w-full flex-wrap justify-start gap-2 justify-self-stretch md:col-start-2 md:row-span-2 md:row-start-1 md:w-auto md:flex-nowrap md:justify-end md:justify-self-end">
            <InputGroup className="h-7 w-full md:w-64">
              <InputGroupAddon align="inline-start">
                <Search className="size-3.5" />
              </InputGroupAddon>
              <InputGroupInput
                className="h-7 text-xs"
                aria-label="Cari nama periode"
                placeholder="Cari nama periode…"
                value={searchQuery}
                onChange={(event) => {
                  table.getColumn("periode_name")?.setFilterValue(event.target.value || undefined);
                  table.setPageIndex(0);
                }}
              />
            </InputGroup>

            <Button size="sm" onClick={() => openPeriodeForm(null)}>
              <Plus data-icon="inline-start" /> Tambah Periode
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 px-0 pt-0">
          <PeriodeTable table={table} isLoading={isLoading} />
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !isSaving && setIsDialogOpen(open)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingPeriode ? "Ubah Nama Periode" : "Tambah Periode Baru"}</DialogTitle>
            <DialogDescription>
              {editingPeriode ? "Perbarui nama periode yang dipilih." : "Masukkan nama periode pelaksanaan lomba."}
            </DialogDescription>
          </DialogHeader>
          <form noValidate onSubmit={handlePeriodeSubmit} className="flex flex-col gap-4">
            <FieldGroup>
              <Field data-invalid={form.invalid("name")}>
                <FieldLabel htmlFor="periode-name">
                  Nama periode <span className="text-destructive" aria-hidden="true">*</span>
                </FieldLabel>
                <Input
                  {...form.props("name")}
                  id="periode-name"
                  placeholder="Periode 2027"
                  value={periodeName}
                  onChange={(event) => setPeriodeName(event.target.value)}
                  required
                />
                {form.error("name")}
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={isSaving} onClick={() => setIsDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Spinner data-icon="inline-start" />}
                {editingPeriode ? "Simpan Perubahan" : "Tambah Periode"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Periode Confirmation Dialog Modal */}
      <Dialog open={deletingPeriode !== null} onOpenChange={(open) => !open && setDeletingPeriode(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Hapus Periode</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus periode <strong>{deletingPeriode?.periode_name}</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingPeriode(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDeletePeriode}
            >
              Ya, Hapus Periode
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
