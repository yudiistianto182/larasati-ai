import { format, parseISO } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { requiredText, useFieldValidation } from "@/hooks/use-field-validation";
import { cn } from "@/lib/utils";
import { attributeIssues, PatientAttributes } from "@/routes/(admin)/dashboard/-components/patient-attributes";
import {
  birthDateError,
  calculateAge,
  earliestBirthDate,
  type Pasien,
  type PatientAttribute,
  todayInJakarta,
} from "./data";

interface PasienFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Pasien | null;
  onSubmit: (pasienData: Omit<Pasien, "id" | "created_at">) => Promise<void>;
}

export function PasienFormDialog({ open, onOpenChange, initialData, onSubmit }: PasienFormDialogProps) {
  const isEditing = Boolean(initialData);
  const [nama, setNama] = React.useState("");
  const [tanggalLahir, setTanggalLahir] = React.useState("");
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
  const [jenisKelamin, setJenisKelamin] = React.useState<Pasien["jenis_kelamin"]>("Perempuan");
  const [latarBelakang, setLatarBelakang] = React.useState("");
  const [atribut, setAtribut] = React.useState<PatientAttribute[]>([]);

  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState("");
  const today = todayInJakarta();
  const parsedDate = parseISO(tanggalLahir);
  const dateIssue = birthDateError(tanggalLahir, parsedDate);
  const calculatedAge = calculateAge(tanggalLahir);
  const form = useFieldValidation({
    nama: requiredText(nama, "Nama pasien"),
    tanggalLahir: dateIssue,
    jenisKelamin: jenisKelamin === "Perempuan" || jenisKelamin === "Laki-laki" ? undefined : "Pilih jenis kelamin.",
    latarBelakang: latarBelakang && !latarBelakang.trim() ? "Isi catatan atau kosongkan kolom ini." : undefined,
    ...attributeIssues(atribut),
  });
  const { reset } = form;

  React.useEffect(() => {
    if (!open) return;
    reset();
    setSaveError("");
    setNama(initialData?.nama ?? "");
    setIsCalendarOpen(false);
    setTanggalLahir(initialData?.tanggal_lahir ?? "");
    setJenisKelamin(initialData?.jenis_kelamin ?? "Perempuan");
    setLatarBelakang(initialData?.latar_belakang ?? "");
    setAtribut(initialData?.atribut ?? []);
  }, [open, initialData, reset]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !form.validate()) return;
    setSaving(true);
    setSaveError("");
    try {
      await onSubmit({
        nama: nama.trim(),
        tanggal_lahir: tanggalLahir,
        umur: calculatedAge,
        jenis_kelamin: jenisKelamin,
        latar_belakang: latarBelakang.trim(),
        atribut: atribut.map((item) => ({ ...item, key: item.key.trim(), value: item.value.trim() })),
      });
      onOpenChange(false);
    } catch {
      setSaveError("Data pasien belum tersimpan. Periksa data dan koneksi, lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Ubah Data Pasien" : "Tambah Pasien Baru"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Perbarui informasi pasien dan kelola atribut sesuai kebutuhan."
              : "Lengkapi data pasien dan tambahkan atribut bila diperlukan."}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} onChange={() => setSaveError("")} className="flex flex-col gap-4 py-2">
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

            <Field data-invalid={form.invalid("tanggalLahir")} className="gap-1.5">
              <FieldLabel htmlFor="pasien-tgl-lahir-btn" className="justify-between">
                <span>
                  Tanggal Lahir <span className="text-destructive">*</span>
                </span>
                {!dateIssue && (
                  <Badge variant="secondary" className="text-primary text-xs">
                    {calculatedAge} Tahun
                  </Badge>
                )}
              </FieldLabel>
              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                <PopoverTrigger
                  {...form.props("tanggalLahir")}
                  id="pasien-tgl-lahir-btn"
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      className={cn("justify-between font-normal", dateIssue && "text-muted-foreground")}
                    />
                  }
                >
                  <CalendarIcon data-icon="inline-start" />
                  <span className="truncate">
                    {dateIssue ? "Pilih tanggal lahir" : format(parsedDate, "dd MMMM yyyy", { locale: idLocale })}
                  </span>
                  <ChevronDown data-icon="inline-end" />
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    locale={idLocale}
                    selected={dateIssue ? undefined : parsedDate}
                    onSelect={(selected) => {
                      if (selected) {
                        setTanggalLahir(format(selected, "yyyy-MM-dd"));
                        setIsCalendarOpen(false);
                      }
                    }}
                    defaultMonth={dateIssue ? new Date(2000, 0, 1) : parsedDate}
                    captionLayout="dropdown"
                    startMonth={earliestBirthDate}
                    endMonth={today}
                    disabled={[{ before: earliestBirthDate }, { after: today }]}
                  />
                </PopoverContent>
              </Popover>
              {form.error("tanggalLahir")}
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
              <FieldLabel htmlFor="pasien-latar">Latar Belakang / Riwayat Medis Singkat</FieldLabel>
              <Textarea
                {...form.props("latarBelakang")}
                id="pasien-latar"
                placeholder="Tuliskan riwayat medis singkat atau catatan penting pasien..."
                value={latarBelakang}
                onChange={(event) => setLatarBelakang(event.target.value)}
                rows={2}
              />
              {form.error("latarBelakang")}
            </Field>
          </FieldGroup>

          <PatientAttributes form={form} attributes={atribut} onChange={setAtribut} />

          {saveError && <FieldError>{saveError}</FieldError>}
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan…" : isEditing ? "Simpan Perubahan" : "Tambah Pasien"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
