import { type ComponentProps, createContext, useContext } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { type FieldIssues, type FieldValidation, integerError, requiredText } from "@/hooks/use-field-validation";
import type { StaseSoalData } from "../../../-components/data";

export type StaseNumber = 1 | 2 | 3 | 4 | 5;

export function staseIssues(data: StaseSoalData) {
  const issues: FieldIssues = {};
  let firstInvalid: StaseNumber | undefined;
  for (const number of [1, 2, 3, 4, 5] as const) {
    const { header } = data[`stase${number}`];
    const add = (key: string, message?: string) => {
      if (!message) return;
      firstInvalid ??= number;
      issues[`${number}-${key}`] = message;
    };
    add("nama", requiredText(header.nama_stase, "Nama stase"));
    add("kode", requiredText(header.kode_amplop, "Kode amplop"));
    add("durasi", integerError(header.durasi_menit, "Durasi", 1, 120));

    const score = (row: { id: string; skor: number }) => {
      add(`skor-${row.id}`, integerError(row.skor, "Skor", 0, 100));
    };
    if (number === 1 || number === 5) {
      for (const row of data[`stase${number}`].triggers) {
        add(`konteks-${row.id}`, requiredText(row.konteks, "Konteks"));
        if (!row.keyword.split(",").some((word) => word.trim())) {
          add(`keyword-${row.id}`, "Masukkan setidaknya satu kata kunci.");
        }
        score(row);
      }
    } else if (number === 2) {
      for (const row of data.stase2.faktor_risiko) {
        add(`jawaban-${row.id}`, requiredText(row.nama_jawaban, "Jawaban"));
        score(row);
      }
    } else if (number === 3) {
      for (const row of data.stase3.langkah_prosedur) {
        add(`langkah-${row.id}`, requiredText(row.nama_langkah, "Deskripsi langkah"));
        score(row);
      }
    } else {
      const options = data.stase4.pilihan_jawaban;
      for (const option of options) {
        add(`opsi-${option.id}`, requiredText(option.label, "Teks opsi"));
        // The API identifies the correct option by a strictly positive score.
        if (option.is_correct) add(`skor-${option.id}`, integerError(option.skor, "Skor", 1, 100));
      }
      if (options.length && options.filter((option) => option.is_correct).length !== 1) {
        add("kunci", "Pilih satu opsi sebagai kunci jawaban.");
      }
    }
  }
  return { issues, firstInvalid };
}

export const StaseValidation = createContext<FieldValidation | null>(null);

export function useStaseValidation() {
  const form = useContext(StaseValidation);
  if (!form) throw new Error("Form stase belum tersedia.");
  return form;
}

export function StaseInput({ field, ...props }: ComponentProps<typeof Input> & { field: string }) {
  const form = useStaseValidation();
  return (
    <Field data-invalid={form.invalid(field)} className="min-w-0 gap-1">
      <Input {...props} {...form.props(field)} required />
      {form.error(field, "text-xs")}
    </Field>
  );
}
