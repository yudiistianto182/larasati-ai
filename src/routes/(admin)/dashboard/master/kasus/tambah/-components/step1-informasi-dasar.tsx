import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import type { FieldValidation } from "@/hooks/use-field-validation";
import { PatientAttributes } from "@/routes/(admin)/dashboard/-components/patient-attributes";
import type { KasusAttribute } from "../../-components/data";

interface Step1InformasiDasarProps {
  form: FieldValidation;
  nama: string;
  onNamaChange: (value: string) => void;
  deskripsi: string;
  onDeskripsiChange: (value: string) => void;
  teksPerkenalan: string;
  onTeksPerkenalanChange: (value: string) => void;
  atribut: KasusAttribute[];
  onAtributChange: (atribut: KasusAttribute[]) => void;
}

const QUICK_KASUS_SUGGESTIONS = [
  "Diagnosis Utama",
  "Keluhan Utama",
  "Tingkat Kegawatan",
  "Riwayat Penyakit",
  "Tekanan Darah",
  "Golongan Darah",
  "Tindakan Medis",
  "Obat / Terapi",
];

export function Step1InformasiDasar({
  form,
  nama,
  onNamaChange,
  deskripsi,
  onDeskripsiChange,
  teksPerkenalan,
  onTeksPerkenalanChange,
  atribut,
  onAtributChange,
}: Step1InformasiDasarProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1 border-b pb-3">
        <h3 className="text-base font-semibold text-foreground">
          Step 1: Informasi Dasar & Atribut Kasus
        </h3>
        <p className="text-xs text-muted-foreground">
          Masukkan judul skenario kasus, deskripsi tujuan, narasi pengantar, serta parameter dinamis kasus.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Nama Kasus */}
        <Field data-invalid={form.invalid("nama")} className="gap-1.5">
          <FieldLabel htmlFor="kasus-nama" className="text-xs font-semibold">
            Nama Kasus <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            {...form.props("nama")}
            id="kasus-nama"
            placeholder="Contoh: Penanganan Persalinan Normal Primigravida Kala I Fase Aktif"
            value={nama}
            onChange={(e) => onNamaChange(e.target.value)}
            className="h-9 text-sm"
            required
          />
          {form.error("nama")}
        </Field>

        {/* Deskripsi Kasus */}
        <div className="grid gap-1.5">
          <Label htmlFor="kasus-deskripsi" className="text-xs font-semibold">
            Deskripsi Kasus
          </Label>
          <Textarea
            id="kasus-deskripsi"
            rows={2}
            placeholder="Tuliskan gambaran ringkas dan tujuan pembelajaran dari kasus ini..."
            value={deskripsi}
            onChange={(e) => onDeskripsiChange(e.target.value)}
            className="text-xs leading-relaxed"
          />
        </div>

        {/* Teks Perkenalan / Skenario Awal */}
        <div className="grid gap-1.5">
          <Label htmlFor="kasus-perkenalan" className="text-xs font-semibold">
            Teks Perkenalan / Skenario Pengantar Kasus
          </Label>
          <Textarea
            id="kasus-perkenalan"
            rows={4}
            placeholder="Tuliskan narasi situasi klinis saat peserta pertama kali menghadapi kasus (misal: kondisi saat pasien datang ke PMB / Puskesmas)..."
            value={teksPerkenalan}
            onChange={(e) => onTeksPerkenalanChange(e.target.value)}
            className="text-xs leading-relaxed"
          />
        </div>

        <PatientAttributes
          form={form}
          attributes={atribut}
          onChange={onAtributChange}
          title="Atribut Dinamis Kasus"
          suggestions={QUICK_KASUS_SUGGESTIONS}
        />
      </div>
    </div>
  );
}
