import type { DateRange } from "react-day-picker";
import { dateRangeError, type FieldIssues, requiredText, useFieldValidation } from "@/hooks/use-field-validation";
import { extractNumericCaseId } from "@/services/api";
import { type KelompokLomba, useContestStore } from "@/stores/contest-store";
import { useKasusStore } from "@/stores/kasus-store";
import type { ContestPeriodes } from "./use-contest-periodes";

interface ContestForm {
  nama: string;
  periodeId: number;
  periodes: ContestPeriodes;
  dateRange?: DateRange;
  selectedKasusIds: string[];
  kelompokList: KelompokLomba[];
  allowSharedKasus: boolean;
  selectedPenilaiIds: string[];
}

// The detail API can return the same case as both "12" and "KSS-12".
export function normalizeCaseIds(ids: string[]) {
  return Array.from(new Set(ids.map((id) => `KSS-${extractNumericCaseId(id)}`)));
}

function periodError(periodeId: number, { options, status }: ContestPeriodes) {
  if (status === "loading") return "Tunggu hingga daftar periode selesai dimuat.";
  if (status === "error") return "Daftar periode belum bisa dimuat. Silakan coba lagi.";
  if (!options.length) return "Belum ada periode akademik. Tambahkan periode terlebih dahulu.";
  if (!options.some((period) => period.periode_id === periodeId)) return "Pilih periode akademik yang tersedia.";
}

export function useContestValidation({
  nama,
  periodeId,
  periodes,
  dateRange,
  selectedKasusIds,
  kelompokList,
  allowSharedKasus,
  selectedPenilaiIds,
}: ContestForm) {
  const kasusList = useKasusStore((state) => state.kasusList);
  const mahasiswaList = useContestStore((state) => state.mahasiswaList);
  const penilaiList = useContestStore((state) => state.penilaiList);
  const cases = new Set(kasusList.map((item) => item.id));
  const students = new Set(mahasiswaList.map((item) => item.id));
  const judges = new Set(penilaiList.map((item) => item.id));
  const names = new Set<string>();
  const assignedMembers = new Set<string>();
  const assignedCases = new Set<string>();
  const groupIssues: FieldIssues = {
    teams: kelompokList.length ? undefined : "Tambahkan minimal satu kelompok peserta.",
  };
  const mappingIssues: FieldIssues = {};

  for (const group of kelompokList) {
    const name = group.nama.trim().toLocaleLowerCase("id");
    groupIssues[`name-${group.id}`] = requiredText(group.nama, "Nama kelompok") ??
      (names.has(name) ? "Nama kelompok sudah digunakan. Masukkan nama lain." : undefined);
    names.add(name);

    const members = group.mahasiswa_ids;
    const memberKey = `members-${group.id}`;
    if (!members.length) {
      groupIssues[memberKey] = "Pilih minimal satu mahasiswa untuk kelompok ini.";
    } else if (members.some((id) => !students.has(id))) {
      groupIssues[memberKey] = "Ada mahasiswa yang tidak tersedia. Pilih ulang anggota kelompok.";
    } else if (members.some((id) => assignedMembers.has(id))) {
      groupIssues[memberKey] = "Mahasiswa hanya dapat terdaftar di satu kelompok.";
    }
    for (const id of members) assignedMembers.add(id);

    const caseKey = `case-${group.id}`;
    const caseId = group.kasus_id && `KSS-${extractNumericCaseId(group.kasus_id)}`;
    if (!caseId || !selectedKasusIds.includes(caseId)) {
      mappingIssues[caseKey] = "Pilih satu kasus dari langkah 2 untuk kelompok ini.";
    } else if (!allowSharedKasus && selectedKasusIds.length > 1 && assignedCases.has(caseId)) {
      mappingIssues[caseKey] = "Kasus sudah digunakan. Ganti kasus atau izinkan penggunaan bersama.";
    }
    if (caseId) assignedCases.add(caseId);
  }

  const info = useFieldValidation({
    name: requiredText(nama, "Nama agenda lomba"),
    period: periodError(periodeId, periodes),
    dates: dateRangeError(dateRange),
  });
  const scenarios = useFieldValidation({
    cases: !selectedKasusIds.length
      ? "Pilih minimal satu skenario kasus."
      : selectedKasusIds.some((id) => !cases.has(id))
        ? "Ada kasus yang tidak tersedia. Pilih ulang skenario kasus."
        : undefined,
  });
  const teams = useFieldValidation(groupIssues);
  const mapping = useFieldValidation(mappingIssues);
  const scorers = useFieldValidation({
    judges: !selectedPenilaiIds.length
      ? "Pilih minimal satu penilai lomba."
      : selectedPenilaiIds.some((id) => !judges.has(id))
        ? "Ada penilai yang tidak tersedia. Pilih ulang penilai lomba."
        : undefined,
  });

  return [info, scenarios, teams, mapping, scorers];
}
