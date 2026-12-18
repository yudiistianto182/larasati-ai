import { differenceInYears, format, isValid, parseISO } from "date-fns";
import { parseProductDate } from "@/lib/product-datetime";

export interface PatientAttribute {
  id: string;
  key: string;
  value: string;
}

export interface Pasien {
  id: string;
  nama: string;
  tanggal_lahir: string; // YYYY-MM-DD
  umur?: number;
  jenis_kelamin: "Perempuan" | "Laki-laki";
  latar_belakang: string;
  atribut: PatientAttribute[];
  created_at: string;
}

export const earliestBirthDate = new Date(1920, 0, 1);
const jakartaDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });

export function todayInJakarta() {
  return parseISO(jakartaDate.format(new Date()));
}

export function birthDateError(value: string, date = parseISO(value)) {
  if (!value) return "Tanggal lahir wajib diisi.";
  if (!isValid(date) || format(date, "yyyy-MM-dd") !== value) return "Pilih tanggal lahir yang valid.";
  if (date < earliestBirthDate) return "Pilih tanggal lahir mulai 1 Januari 1920.";
  if (date > todayInJakarta()) return "Tanggal lahir tidak boleh melewati hari ini.";
}

export function calculateAge(tanggalLahir: string) {
  const date = parseISO(tanggalLahir);
  if (birthDateError(tanggalLahir, date)) return undefined;
  return differenceInYears(todayInJakarta(), date);
}

// The API can return a local date or a UTC timestamp for midnight in Jakarta.
function readDate(value?: string | null) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(value) || !isValid(parseISO(value))) return "";
  const time = parseProductDate(value);
  return Number.isFinite(time) ? jakartaDate.format(time) : "";
}

export function readPatientDates(patient: {
  patient_birthdate_text?: string | null;
  patient_birthdate?: string | null;
  patient_age?: number | null;
  created_at?: string | null;
  insert_timestamp?: string | null;
}) {
  const date = readDate(patient.patient_birthdate_text) || readDate(patient.patient_birthdate);
  const calculated = calculateAge(date);
  const age = patient.patient_age;
  return {
    tanggal_lahir: calculated === undefined ? "" : date,
    umur: calculated ?? (age != null && Number.isInteger(age) && age >= 0 && age <= 150 ? age : undefined),
    created_at: readDate(patient.created_at) || readDate(patient.insert_timestamp),
  };
}

