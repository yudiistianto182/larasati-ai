import { type FormEvent, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { requiredText, useFieldValidation } from "@/hooks/use-field-validation";
import type { saveProductKey } from "@/server/product/api-keys.functions";
import {
  type AiProvider,
  type ApiKeyKind,
  type ProductApiKey,
  PROVIDERS,
  PROVIDER_LABELS,
} from "@/types/product-api-key";

interface ApiKeyEditorProps {
  kind: ApiKeyKind;
  record?: ProductApiKey;
  keys: ProductApiKey[];
  isDemo: boolean;
  onSave: (options: Parameters<typeof saveProductKey>[0]) => ReturnType<typeof saveProductKey>;
  onClose: () => void;
  onSaved: (issuedKey: string | null) => void;
}

export function ApiKeyEditor({ kind, record, keys, isDemo, onSave, onClose, onSaved }: ApiKeyEditorProps) {
  const [provider, setProvider] = useState<AiProvider>(record?.provider ?? "gemini");
  const [name, setName] = useState(record?.name ?? "");
  const [secret, setSecret] = useState("");
  const duplicate =
    isDemo &&
    keys.some(
      (key) =>
        key.kind === kind &&
        key.state !== "revoked" &&
        key.id !== record?.id &&
        key.name.toLowerCase() === name.trim().toLowerCase(),
    );
  const form = useFieldValidation({
    name:
      requiredText(name, "Nama key") ??
      (!/^[a-z0-9][a-z0-9._ -]{0,79}$/i.test(name.trim())
        ? "Awali dengan huruf atau angka. Gunakan maksimal 80 huruf, angka, spasi, titik, tanda hubung, atau garis bawah."
        : undefined) ??
      (duplicate ? "Nama key sudah digunakan." : undefined),
    provider: kind === "provider" && !PROVIDERS.includes(provider) ? "Pilih provider." : undefined,
    secret:
      kind === "provider" && (!record || secret)
        ? requiredText(secret, "Nilai key") ??
          (secret.trim().length < 8 || secret.trim().length > 1024 ? "Gunakan 8 sampai 1.024 karakter." : undefined)
        : undefined,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate() || saving) return;
    setSaving(true);
    setError("");
    try {
      const result = await onSave({
        data: {
          id: record?.id,
          kind,
          name: name.trim(),
          provider: kind === "provider" ? provider : undefined,
          secret: secret.trim() || undefined,
        },
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      onSaved(result.issuedKey);
    } catch {
      setError("Periksa nama dan nilai key sebelum menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? "Ubah API Key" : "Tambah API Key"}</DialogTitle>
          <DialogDescription>
            {isDemo
              ? "Gunakan nilai fiktif. Key demo tidak memberi akses dan akan hilang saat meninggalkan halaman."
              : kind === "provider"
                ? "Nama membantu mengenali kredensial provider."
                : "Key ini memberi akses baca status lomba yang ditayangkan."}
          </DialogDescription>
        </DialogHeader>
        <form noValidate className="flex flex-col gap-5" onSubmit={submit} onChange={() => setError("")}>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <FieldGroup className="gap-4">
            <Field data-invalid={form.invalid("name")}>
              <FieldLabel htmlFor="key-name">Nama key</FieldLabel>
              <Input
                id="key-name"
                name="name"
                {...form.props("name")}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={kind === "provider" ? "Misalnya gemini-lomba" : "Misalnya liveview-kampus"}
                required
                maxLength={80}
              />
              {form.error("name")}
            </Field>
            {kind === "provider" && (
              <>
                <Field data-invalid={form.invalid("provider")}>
                  <FieldLabel htmlFor="key-provider">Provider</FieldLabel>
                  <Select
                    value={provider}
                    disabled={Boolean(record)}
                    items={PROVIDERS.map((value) => ({ value, label: PROVIDER_LABELS[value] }))}
                    onValueChange={(value) => {
                      if (value) setProvider(value);
                    }}
                  >
                    <SelectTrigger {...form.props("provider")} id="key-provider" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {PROVIDERS.map((value) => (
                          <SelectItem key={value} value={value}>
                            {PROVIDER_LABELS[value]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {form.error("provider")}
                </Field>
                <Field data-invalid={form.invalid("secret")}>
                  <FieldLabel htmlFor="key-secret">{record ? "Nilai key baru" : "Nilai API key"}</FieldLabel>
                  <Input
                    id="key-secret"
                    name="secret"
                    {...form.props("secret")}
                    value={secret}
                    onChange={(event) => setSecret(event.target.value)}
                    type="password"
                    autoComplete="new-password"
                    required={!record}
                    minLength={8}
                    maxLength={1024}
                  />
                  {form.error("secret")}
                  {!form.invalid("secret") && (
                    <FieldDescription>
                      {record ? "Isi hanya untuk mengganti nilai key." : "Minimal 8 karakter."}
                    </FieldDescription>
                  )}
                </Field>
              </>
            )}
            {kind === "application" && !record && !isDemo && (
              <FieldDescription>
                Masa berlaku ditentukan oleh API. Salin nilai key saat ditampilkan setelah penerbitan.
              </FieldDescription>
            )}
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Spinner data-icon="inline-start" />}
              {record ? "Simpan" : "Buat API Key"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
