import { Plus, Sparkles, Trash2 } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { type FieldIssues, type FieldValidation, requiredText } from "@/hooks/use-field-validation";

interface Attribute {
  id: string;
  key: string;
  value: string;
}

const patientSuggestions = [
  "Golongan Darah",
  "Tekanan Darah",
  "Riwayat Alergi",
  "Kontak Darurat",
  "Berat Badan",
  "Tinggi Badan",
  "Usia Kehamilan",
  "Riwayat Penyakit",
];

export function attributeIssues(attributes: Attribute[]) {
  const issues: FieldIssues = {};
  for (const attribute of attributes) {
    issues[`key-${attribute.id}`] = requiredText(attribute.key, "Nama atribut");
    issues[`value-${attribute.id}`] = requiredText(attribute.value, "Nilai atribut");
  }
  return issues;
}

interface PatientAttributesProps {
  attributes: Attribute[];
  onChange: (attributes: Attribute[]) => void;
  form: FieldValidation;
  title?: string;
  suggestions?: readonly string[];
}

export function PatientAttributes({
  attributes,
  onChange,
  form,
  title = "Atribut Dinamis Pasien",
  suggestions = patientSuggestions,
}: PatientAttributesProps) {
  const prefix = useId();

  function add(key = "") {
    const id = `attr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    onChange([...attributes, { id, key, value: "" }]);
  }

  function update(id: string, field: "key" | "value", value: string) {
    onChange(attributes.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }

  return (
    <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5">
      <FieldSet className="min-w-0 gap-3">
        <FieldLegend variant="label" className="mb-0 font-semibold">
          {title}
        </FieldLegend>
        <p className="text-muted-foreground text-xs">
          Atribut bersifat opsional. Isi nama dan nilai setiap atribut yang ditambahkan.
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1 text-muted-foreground text-xs">
            <Sparkles className="size-3 text-primary" /> Saran cepat
          </span>
          {suggestions.map((item) => (
            <Button
              key={item}
              type="button"
              variant="outline"
              size="xs"
              className="rounded-full text-[11px] font-normal"
              onClick={() => add(item)}
            >
              <Plus data-icon="inline-start" />
              {item}
            </Button>
          ))}
        </div>
        {attributes.map((attribute, index) => (
          <FieldGroup
            key={attribute.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 sm:grid-cols-[1fr_1fr_auto]"
          >
            {(["key", "value"] as const).map((field) => {
              const name = `${field}-${attribute.id}`;
              const label = field === "key" ? "Nama atribut" : "Nilai atribut";
              return (
                <Field key={field} data-invalid={form.invalid(name)} className="min-w-0 gap-1.5">
                  <FieldLabel className="sr-only" htmlFor={`${prefix}-${name}`}>
                    {label} {index + 1}
                  </FieldLabel>
                  <Input
                    {...form.props(name)}
                    id={`${prefix}-${name}`}
                    placeholder={label}
                    required
                    value={attribute[field]}
                    onChange={(event) => update(attribute.id, field, event.target.value)}
                    className="bg-background"
                  />
                  {form.error(name, "text-xs")}
                </Field>
              );
            })}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="col-start-2 row-start-1 text-muted-foreground hover:text-destructive sm:col-start-3"
              onClick={() => onChange(attributes.filter((item) => item.id !== attribute.id))}
              aria-label={`Hapus atribut ${index + 1}`}
            >
              <Trash2 />
            </Button>
          </FieldGroup>
        ))}
        <Button type="button" variant="outline" onClick={() => add()} className="border-dashed">
          <Plus data-icon="inline-start" /> Tambah Atribut
        </Button>
      </FieldSet>
    </div>
  );
}
