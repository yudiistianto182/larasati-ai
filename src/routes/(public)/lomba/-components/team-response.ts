import { trxResponseService } from "@/services/api/trx-response-service";
import type { ContestTeamInfo } from "@/types/api/auth";

export function positiveId(value: number | string | null | undefined) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

export async function findTeamResponse(team: ContestTeamInfo) {
  const contestId = Number(team.contest.contest_id);
  const teamId = Number(team.contestteam_id);
  const { status, data } = await trxResponseService.getAll(contestId);
  if (!status || !Array.isArray(data)) {
    throw new Error("Progres tim belum bisa diperiksa. Silakan coba lagi.");
  }

  const match = data.find(
    (row) => Number(row.response_contest_id) === contestId && Number(row.response_contestteam_id) === teamId,
  );
  if (!match) return null;

  const id = positiveId(match.response_id);
  if (!id || Number(match.response_case_id) !== Number(team.case?.case_id)) {
    throw new Error("Data pengerjaan tim berubah. Muat ulang halaman untuk memperbarui kasus.");
  }
  const completed =
    match.pos_completed_count ?? match.pos?.filter((pos) => pos.is_completed).length ?? match.pos_completed?.length ?? 0;
  const total = match.pos_total_count ?? match.pos?.length ?? 5;
  return { id, submitted: Number(match.response_is_submited) === 1 || (total > 0 && completed >= total) };
}

export function startTeamResponse(team: ContestTeamInfo, patientId: number | undefined, canSubmit: () => boolean) {
  async function start() {
    // Periksa ulang di dalam kunci karena tab lain mungkin sudah membuat catatan tim.
    const existing = await findTeamResponse(team);
    if (existing) return existing;

    const caseId = positiveId(team.case?.case_id);
    if (!caseId || !patientId) throw new Error("Kasus atau pasien untuk tim ini belum tersedia.");
    if (!canSubmit()) throw new Error("Jadwal lomba sudah berakhir.");
    const result = await trxResponseService.store({
      contest_id: team.contest.contest_id,
      contestteam_id: team.contestteam_id,
      case_id: caseId,
      patient_id: patientId,
    });
    const id = positiveId(result.data?.response_id ?? result.data?.data?.response_id);
    if (id) return { id, submitted: false };

    const saved = await findTeamResponse(team);
    if (!saved) throw new Error("Catatan pengerjaan tim belum tersedia. Silakan coba lagi.");
    return saved;
  }

  return navigator.locks ? navigator.locks.request(`lomba-response-${team.contestteam_id}`, start) : start();
}
