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
import { Spinner } from "@/components/ui/spinner";
import { emailError, newPasswordError, requiredText, useFieldValidation } from "@/hooks/use-field-validation";
import type { StudentAccount } from "@/lib/participant-accounts";
import type { saveStudent } from "@/server/product/students.functions";

interface StudentEditorProps {
  student?: StudentAccount;
  students: StudentAccount[];
  isDemo: boolean;
  onSave: (options: Parameters<typeof saveStudent>[0]) => ReturnType<typeof saveStudent>;
  onClose: () => void;
  onSaved: () => void;
}

export function StudentEditor({ student, students, isDemo, onClose, onSave, onSaved }: StudentEditorProps) {
  const [name, setName] = useState(student?.name ?? "");
  const [username, setUsername] = useState(student?.username ?? "");
  const [email, setEmail] = useState(student?.email ?? "");
  const [password, setPassword] = useState("");
  const taken = (field: "username" | "email", value: string) =>
    students.some((other) => other.id !== student?.id && other[field]?.toLowerCase() === value.trim().toLowerCase());

  const form = useFieldValidation({
    name: requiredText(name, "Nama lengkap") ?? (name.trim().length > 150 ? "Nama maksimal 150 karakter." : undefined),
    username:
      requiredText(username, "Username") ??
      (username.trim().length > 100 ? "Username maksimal 100 karakter." : undefined) ??
      (taken("username", username) ? "Username sudah digunakan." : undefined),
    email: emailError(email) ?? (taken("email", email) ? "Email sudah digunakan." : undefined),
    password: newPasswordError(password, Boolean(student)),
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
          id: student?.id,
          name: name.trim(),
          username: username.trim(),
          email: email.trim(),
          password: password || undefined,
        },
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      onSaved();
    } catch {
      setError("Periksa data dan koneksi, lalu coba lagi.");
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
          <DialogTitle>{student ? "Ubah Mahasiswa" : "Tambah Mahasiswa"}</DialogTitle>
          <DialogDescription>
            {isDemo
              ? "Gunakan data dan password fiktif. Perubahan hilang saat meninggalkan halaman ini."
              : "Mahasiswa menggunakan akun ini untuk masuk dan mengikuti lomba."}
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} onChange={() => setError("")} className="flex flex-col gap-5">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <FieldGroup className="gap-4">
            <Field data-invalid={form.invalid("name")}>
              <FieldLabel htmlFor="student-name">Nama lengkap</FieldLabel>
              <Input
                id="student-name"
                {...form.props("name")}
                value={name}
                onChange={(event) => setName(event.target.value)}
                name="name"
                placeholder="Nama lengkap mahasiswa"
                required
                maxLength={150}
              />
              {form.error("name")}
            </Field>
            <Field data-invalid={form.invalid("username")}>
              <FieldLabel htmlFor="student-username">Username</FieldLabel>
              <Input
                id="student-username"
                {...form.props("username")}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                name="username"
                placeholder="Username untuk masuk"
                required
                maxLength={100}
              />
              {form.error("username")}
            </Field>
            <Field data-invalid={form.invalid("email")}>
              <FieldLabel htmlFor="student-email">Email</FieldLabel>
              <Input
                id="student-email"
                {...form.props("email")}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                name="email"
                type="email"
                placeholder="nama@kampus.ac.id"
                required
                maxLength={254}
              />
              {form.error("email")}
            </Field>
            <Field data-invalid={form.invalid("password")}>
              <FieldLabel htmlFor="student-password">Password {student ? "baru" : "awal"}</FieldLabel>
              <Input
                id="student-password"
                {...form.props("password")}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                name="password"
                type="password"
                autoComplete="new-password"
                required={!student}
                minLength={8}
                maxLength={128}
              />
              {form.error("password")}
              {!form.invalid("password") && (
                <FieldDescription>
                  {student ? "Isi hanya untuk mengganti password." : "Minimal 8 karakter."}
                </FieldDescription>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Spinner data-icon="inline-start" />}
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
