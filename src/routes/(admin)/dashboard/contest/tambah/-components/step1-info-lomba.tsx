import { Calendar, FileText, RefreshCw, Trophy } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { DateRangePicker } from "@/components/date-range-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { FieldValidation } from "@/hooks/use-field-validation";
import type { ContestPeriodes } from "./use-contest-periodes";

interface Step1InfoLombaProps {
  form: FieldValidation;
  periodes: ContestPeriodes;
  nama: string;
  onNamaChange: (val: string) => void;
  periodeId: number;
  onPeriodeIdChange: (val: number) => void;
  dateRange: DateRange | undefined;
  onDateRangeChange: (val: DateRange | undefined) => void;
  deskripsi: string;
  onDeskripsiChange: (val: string) => void;
}

export function Step1InfoLomba({
  form,
  periodes,
  nama,
  onNamaChange,
  periodeId,
  onPeriodeIdChange,
  dateRange,
  onDateRangeChange,
  deskripsi,
  onDeskripsiChange,
}: Step1InfoLombaProps) {
  const options = periodes.options.map((item) => ({ value: String(item.periode_id), label: item.periode_name }));
  const selectedPeriod = options.find((option) => option.value === String(periodeId));

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-border/80 bg-card p-4 sm:p-5 shadow-2xs">
      <div className="flex items-center gap-2.5 border-b pb-3.5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Trophy className="size-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground">Informasi Dasar Agenda Lomba</h3>
          <p className="text-xs text-muted-foreground">
            Lengkapi nama agenda lomba, periode akademik, jadwal pelaksanaan, dan petunjuk umum.
          </p>
        </div>
      </div>

      <FieldGroup className="gap-4">
        <Field data-invalid={form.invalid("name")} className="gap-1.5">
          <FieldLabel htmlFor="lomba-nama" className="font-semibold text-xs">
            Nama Agenda Lomba <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="lomba-nama"
            required
            {...form.props("name")}
            placeholder="Contoh: Midwife OSCE Circuit Challenge 2026"
            value={nama}
            onChange={(event) => onNamaChange(event.target.value)}
            className="h-8 font-semibold text-xs"
          />
          {form.error("name", "text-xs")}
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field data-invalid={form.invalid("period")} className="gap-1.5">
            <FieldLabel htmlFor="lomba-periode" className="font-semibold text-xs">
              Periode Akademik <span className="text-destructive">*</span>
            </FieldLabel>
            <Select
              required
              items={options}
              value={selectedPeriod?.value ?? null}
              onValueChange={(value) => onPeriodeIdChange(Number(value))}
            >
              <SelectTrigger
                id="lomba-periode"
                {...form.props("period")}
                className="h-8 w-full bg-background font-medium text-xs"
              >
                <SelectValue placeholder={periodes.status === "loading" ? "Memuat periode…" : "Pilih periode"} />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectGroup>
                  {options.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {form.error("period", "text-xs")}
            {periodes.status !== "loading" && !options.length && (
              <Button type="button" variant="outline" size="sm" onClick={periodes.retry}>
                <RefreshCw data-icon="inline-start" />
                Muat ulang periode
              </Button>
            )}
          </Field>

          <Field data-invalid={form.invalid("dates")} className="min-w-0 gap-1.5">
            <FieldLabel htmlFor="lomba-jadwal" className="font-semibold text-xs">
              <Calendar className="size-3.5 text-muted-foreground" />
              Jadwal Pelaksanaan <span className="text-destructive">*</span>
            </FieldLabel>
            <DateRangePicker
              id="lomba-jadwal"
              {...form.props("dates")}
              date={dateRange ?? { from: undefined }}
              onDateChange={onDateRangeChange}
              placeholder="Pilih rentang tanggal pelaksanaan…"
              className="w-full text-xs"
            />
            {form.error("dates", "text-xs")}
          </Field>
        </div>

        <Field className="gap-1.5">
          <FieldLabel htmlFor="lomba-deskripsi" className="font-semibold text-xs">
            <FileText className="size-3.5 text-muted-foreground" />
            Deskripsi & Petunjuk Teknis Lomba (opsional)
          </FieldLabel>
          <Textarea
            id="lomba-deskripsi"
            rows={4}
            placeholder="Tuliskan petunjuk umum, latar belakang sirkuit kompetisi, atau kriteria khusus bagi peserta…"
            value={deskripsi}
            onChange={(event) => onDeskripsiChange(event.target.value)}
            className="text-xs leading-relaxed"
          />
        </Field>
      </FieldGroup>
    </div>
  );
}
