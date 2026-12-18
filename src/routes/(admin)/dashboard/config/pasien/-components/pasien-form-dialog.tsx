import * as React from "react";
import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { integerError, requiredText, useFieldValidation } from "@/hooks/use-field-validation";
import { attributeIssues, PatientAttributes } from "@/routes/(admin)/dashboard/-components/patient-attributes";
import type { Pasien, PatientAttribute } from "./data";

interface PasienFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Pasien | null;
  onSubmit: (pasienData: Omit<Pasien, "id" | "created_at">) => void;
}

export function PasienFormDialog({ open, onOpenChange, initialData, onSubmit }: PasienFormDialogProps) {
  const isEditing = Boolean(initialData);
  const [nama, setNama] = React.useState("");
  const [umur, setUmur] = React.useState("");
  const [jenisKelamin, setJenisKelamin] = React.useState<Pasien["jenis_kelamin"]>("Perempuan");
  const [latarBelakang, setLatarBelakang] = React.useState("");
  const [atribut, setAtribut] = React.useState<PatientAttribute[]>([]);

  const form = useFieldValidation({
    nama: requiredText(nama, "Nama pasien"),
    umur: integerError(umur.trim() ? Number(umur) : Number.NaN, "Umur", 0, 150),
    jenisKelamin: jenisKelamin === "Perempuan" || jenisKelamin === "Laki-laki" ? undefined : "Pilih jenis kelamin.",
    latarBelakang: latarBelakang && !latarBelakang.trim() ? "Isi catatan atau kosongkan kolom ini." : undefined,
    ...attributeIssues(atribut),
  });
  const { reset } = form;

  React.useEffect(() => {
    if (!open) return;
    reset();
    setNama(initialData?.nama ?? "");
    setUmur(initialData ? String(initialData.umur) : "");
    setJenisKelamin(initialData?.jenis_kelamin ?? "Perempuan");
    setLatarBelakang(initialData?.latar_belakang ?? "");
    setAtribut(initialData?.atribut ?? []);
  }, [open, initialData, reset]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;

    onSubmit({
      nama: nama.trim(),
      umur: Number(umur),
      jenis_kelamin: jenisKelamin,
      latar_belakang: latarBelakang.trim(),
      atribut: atribut.map((item) => ({ ...item, key: item.key.trim(), value: item.value.trim() })),
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Ubah Data Pasien" : "Tambah Pasien Baru"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Perbarui informasi pasien dan kelola atribut sesuai kebutuhan."
              : "Lengkapi data pasien dan tambahkan atribut bila diperlukan."}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4 py-2">
          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field data-invalid={form.invalid("nama")} className="gap-1.5 sm:col-span-2">
              <FieldLabel htmlFor="pasien-nama">
                Nama Pasien <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                {...form.props("nama")}
                id="pasien-nama"
                placeholder="Contoh Siti Rahmawati"
                value={nama}
                onChange={(event) => setNama(event.target.value)}
                required
                autoFocus
              />
              {form.error("nama")}
            </Field>

            <Field data-invalid={form.invalid("umur")} className="gap-1.5">
              <FieldLabel htmlFor="pasien-umur">
                Umur (Tahun) <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                {...form.props("umur")}
                id="pasien-umur"
                type="number"
                min={0}
                max={150}
                step={1}
                placeholder="Contoh 28"
                value={umur}
                onChange={(event) => setUmur(event.target.value)}
                required
              />
              {form.error("umur")}
            </Field>

            <Field data-invalid={form.invalid("jenisKelamin")} className="gap-1.5">
              <FieldLabel htmlFor="pasien-gender">
                Jenis Kelamin <span className="text-destructive">*</span>
              </FieldLabel>
              <Select
                required
                value={jenisKelamin}
                onValueChange={(value) => {
                  if (value === "Perempuan" || value === "Laki-laki") setJenisKelamin(value);
                }}
              >
                <SelectTrigger {...form.props("jenisKelamin")} id="pasien-gender" className="w-full">
                  <SelectValue placeholder="Pilih Jenis Kelamin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="Perempuan">Perempuan</SelectItem>
                    <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              {form.error("jenisKelamin")}
            </Field>

            <Field data-invalid={form.invalid("latarBelakang")} className="gap-1.5 sm:col-span-2">
              <FieldLabel htmlFor="pasien-latar">Latar Belakang / Catatan Klinis</FieldLabel>
              <Textarea
                {...form.props("latarBelakang")}
                id="pasien-latar"
                placeholder="Tuliskan riwayat medis singkat atau catatan penting pasien..."
                value={latarBelakang}
                onChange={(event) => setLatarBelakang(event.target.value)}
                rows={3}
              />
              {form.error("latarBelakang")}
            </Field>
          </FieldGroup>

          <PatientAttributes form={form} attributes={atribut} onChange={setAtribut} />

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">{isEditing ? "Simpan Perubahan" : "Tambah Pasien"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
