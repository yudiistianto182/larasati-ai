import { useCallback, useId, useState } from "react";
import { z } from "zod";
import { FieldError } from "@/components/ui/field";

export type FieldIssues = Record<string, string | undefined>;

export function requiredText(value: string, label: string) {
  return value.trim() ? undefined : `${label} wajib diisi.`;
}

export function newPasswordError(value: string, editing: boolean) {
  if (editing && !value) return undefined;
  return requiredText(value, "Kata sandi") ??
    (value.length < 8 || value.length > 128 ? "Gunakan 8 sampai 128 karakter." : undefined);
}

export function emailError(value: string) {
  if (!value.trim()) return "Email wajib diisi.";
  if (value.trim().length > 254) return "Email maksimal 254 karakter.";
  if (!z.email().safeParse(value.trim()).success) return "Masukkan alamat email yang valid.";
}

export function dateRangeError(range?: { from?: Date; to?: Date }) {
  if (!range?.from || !range.to) return "Pilih tanggal mulai dan tanggal selesai.";
  if (!Number.isFinite(range.from.getTime()) || !Number.isFinite(range.to.getTime())) {
    return "Pilih tanggal yang valid.";
  }
  if (range.to < range.from) return "Tanggal selesai tidak boleh sebelum tanggal mulai.";
}

export function integerError(value: number, label: string, min: number, max: number) {
  if (!Number.isFinite(value)) return `${label} wajib diisi.`;
  if (!Number.isInteger(value) || value < min || value > max) {
    return `${label} harus berupa bilangan bulat antara ${min} dan ${max}.`;
  }
}

// Derive errors from the current values, keeping only visibility in state.
export function useFieldValidation(issues: FieldIssues) {
  const id = useId();
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const reset = useCallback(() => {
    setTouched({});
    setSubmitted(false);
  }, []);

  function invalid(name: string) {
    return Boolean((submitted || touched[name]) && issues[name]);
  }

  function props(name: string) {
    return {
      "aria-invalid": invalid(name) || undefined,
      "aria-describedby": invalid(name) ? `${id}-error-${name}` : undefined,
      onBlur: () => setTouched((current) => (current[name] ? current : { ...current, [name]: true })),
    };
  }

  function error(name: string, className?: string) {
    if (!invalid(name)) return null;
    return (
      <FieldError id={`${id}-error-${name}`} className={className}>
        {issues[name]}
      </FieldError>
    );
  }

  function validate() {
    setSubmitted(true);
    const field = Object.keys(issues).find((name) => issues[name]);
    if (!field) return true;
    requestAnimationFrame(() => {
      const message = document.getElementById(`${id}-error-${field}`);
      if (!message) return;
      const control = document.querySelector<HTMLElement>(`[aria-describedby~="${CSS.escape(message.id)}"]`);
      if (control) control.focus();
      else message.scrollIntoView({ block: "nearest" });
    });
    return false;
  }

  return { error, invalid, props, reset, validate };
}

export type FieldValidation = ReturnType<typeof useFieldValidation>;
