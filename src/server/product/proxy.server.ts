import { getLeaderTeams, isAdminRole, isParticipantRole } from "@/lib/product-access";
import { parseProductDate } from "@/lib/product-datetime";
import type { ContestTeamInfo, DataCaseDetail, TrxResponseItem } from "@/types/api";
import {
  assertSameOrigin,
  errorResponse,
  privateJson,
  ProductRequestError,
  readBackendData,
  requestBackend,
} from "./backend.server";
import { authenticate } from "./session.server";

const productEndpoint =
  /^v1\/(data_case|data_contest|data_contest_team|data_patient|mst_periode|ref_method|sys_role|sys_user|trx_response|trx_response_answer)(?:\/[1-9]\d*|\/chat)?$/;
const maxBodyBytes = 32 * 1024 * 1024;
const newAttempts = new Map<number, Promise<Response>>();

function isOpen(team: ContestTeamInfo) {
  const now = Date.now();
  return (
    team.contest.is_open !== false &&
    now >= parseProductDate(team.contest.contest_datestart) &&
    now <= parseProductDate(team.contest.contest_dateend)
  );
}

function deny(): never {
  throw new ProductRequestError(403, "Akun ini tidak punya akses ke data tersebut.");
}

async function getResponses(contestId: number, token: string) {
  return readBackendData<TrxResponseItem[]>(await requestBackend(`/v1/trx_response?contest_id=${contestId}`, token));
}

async function getBody(request: Request) {
  if (request.method === "GET" || request.method === "DELETE") return undefined;
  if (Number(request.headers.get("content-length")) > maxBodyBytes) {
    throw new ProductRequestError(413, "Ukuran unggahan melebihi 32 MB.");
  }
  const buffer = await request.arrayBuffer();
  if (buffer.byteLength > maxBodyBytes) throw new ProductRequestError(413, "Ukuran unggahan melebihi 32 MB.");
  return buffer;
}

async function forward(request: Request, path: string, token: string, body?: ArrayBuffer | FormData | string) {
  const headers = new Headers();
  const contentType = typeof body === "string" ? "application/json" : request.headers.get("content-type");
  if (body && !(body instanceof FormData) && contentType) headers.set("content-type", contentType);
  const upstream = await requestBackend(path, token, { method: request.method, body, headers });
  const responseHeaders = new Headers({
    "cache-control": "private, no-store",
    "content-type": upstream.headers.get("content-type")?.includes("application/json")
      ? "application/json"
      : "text/plain; charset=utf-8",
    "x-content-type-options": "nosniff",
  });
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}

async function participantPost(request: Request, endpoint: string, token: string, teams: ContestTeamInfo[]) {
  const body = await getBody(request);
  const payloadRequest = new Response(body, { headers: request.headers });
  const multipart = request.headers.get("content-type")?.startsWith("multipart/form-data");
  const form = multipart ? await payloadRequest.formData().catch(() => null) : null;
  const json = multipart ? null : ((await payloadRequest.json().catch(() => null)) as Record<string, unknown> | null);
  if (!form && (!json || typeof json !== "object" || Array.isArray(json))) {
    throw new ProductRequestError(400, "Data permintaan tidak valid.");
  }
  const value = (key: string) => (form ? form.get(key) : json?.[key]);

  if (endpoint === "v1/trx_response") {
    const team = teams.find(
      (item) =>
        Number(item.contestteam_id) === Number(value("contestteam_id")) &&
        Number(item.contest.contest_id) === Number(value("contest_id")) &&
        Number(item.case?.case_id) === Number(value("case_id")),
    );
    if (!team?.case?.case_id) return deny();
    const teamId = Number(team.contestteam_id);
    const contestId = Number(team.contest.contest_id);
    const caseId = Number(team.case.case_id);
    const existing = newAttempts.get(teamId);
    if (existing) return (await existing).clone();
    const createAttempt = (async () => {
      const attempts = await getResponses(contestId, token);
      const match = attempts.find((item) => Number(item.response_contestteam_id) === teamId);
      if (match) return privateJson({ status: true, data: { response_id: match.response_id } });
      const detail = await readBackendData<DataCaseDetail>(await requestBackend(`/v1/data_case/${caseId}`, token));
      const patientId = Number(value("patient_id"));
      if (
        !detail.patient?.some(
          (patient) => Number(patient.casepatient_patient_id ?? patient.patient?.patient_id) === patientId,
        )
      ) {
        return deny();
      }
      const response = await requestBackend("/v1/trx_response", token, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contest_id: String(contestId),
          contestteam_id: String(teamId),
          case_id: String(caseId),
          patient_id: String(patientId),
        }),
      });
      const data: unknown = await response.json().catch(() => null);
      return privateJson(data, response.status);
    })();
    newAttempts.set(teamId, createAttempt);
    try {
      return (await createAttempt).clone();
    } finally {
      newAttempts.delete(teamId);
    }
  }

  const responseId = Number(value("response_id"));
  if (!Number.isSafeInteger(responseId) || responseId <= 0) return deny();

  const contestIds = [...new Set(teams.map((team) => Number(team.contest.contest_id)))];
  const groups = await Promise.all(contestIds.map((contestId) => getResponses(contestId, token)));
  const attempt = groups
    .flat()
    .find(
      (item) =>
        Number(item.response_id) === responseId &&
        teams.some(
          (team) =>
            Number(item.response_contestteam_id) === Number(team.contestteam_id) &&
            Number(item.response_contest_id) === Number(team.contest.contest_id),
        ),
    );
  if (!attempt) return deny();
  const questId = Number(value("casequest_id"));
  if (!Number.isSafeInteger(questId) || questId <= 0) return deny();
  if (attempt.pos?.length && !attempt.pos.some((pos) => Number(pos.casequest_id) === questId)) return deny();
  const ids = { response_id: String(responseId), casequest_id: String(questId) };
  if (form) {
    const file = form.get("file");
    if (endpoint !== "v1/trx_response_answer" || !(file instanceof File)) {
      throw new ProductRequestError(400, "Unggahan rekaman tidak valid.");
    }
    const recording = new FormData();
    recording.set("response_id", ids.response_id);
    recording.set("casequest_id", ids.casequest_id);
    recording.set("file", file);
    return forward(request, "/v1/trx_response_answer", token, recording);
  }
  if (endpoint === "v1/trx_response_answer/chat") {
    const message = json?.text;
    if (typeof message !== "string" || !message.trim() || message.length > 10_000) {
      throw new ProductRequestError(400, "Pesan chat tidak valid.");
    }
    return forward(
      request,
      "/v1/trx_response_answer/chat",
      token,
      JSON.stringify({ ...ids, sender: 2, text: message }),
    );
  }
  return forward(
    request,
    "/v1/trx_response_answer",
    token,
    JSON.stringify({
      ...ids,
      answers: json?.answers,
      casequestcioption_id: json?.casequestcioption_id,
      responseanswer_submited: json?.responseanswer_submited,
      duration: json?.duration,
    }),
  );
}

export async function proxyProductApi(request: Request, endpoint: string | undefined) {
  try {
    if (
      !endpoint ||
      !productEndpoint.test(endpoint) ||
      (endpoint.endsWith("/chat") && endpoint !== "v1/trx_response_answer/chat")
    ) {
      throw new ProductRequestError(404, "Endpoint tidak tersedia.");
    }
    if (request.method !== "GET") assertSameOrigin(request);
    const { token, profile } = await authenticate();
    const query = new URL(request.url).searchParams;
    if (isAdminRole(profile.user.role_id)) {
      return await forward(request, `/${endpoint}${new URL(request.url).search}`, token, await getBody(request));
    }
    if (!isParticipantRole(profile.user.role_id)) return deny();
    const teams = getLeaderTeams(profile.contest_team);
    if (request.method === "GET") {
      if (endpoint === "v1/trx_response") {
        const contestId = Number(query.get("contest_id"));
        const own = teams.filter((team) => Number(team.contest.contest_id) === contestId);
        if (own.length === 0) return deny();
        const all = await getResponses(contestId, token);
        return privateJson({
          status: true,
          data: all.filter(
            (entry) =>
              Number(entry.response_contest_id) === contestId &&
              own.some((team) => Number(entry.response_contestteam_id) === Number(team.contestteam_id)),
          ),
        });
      }
      const caseId = /^v1\/data_case\/([1-9]\d*)$/.exec(endpoint)?.[1];
      if (caseId && teams.some((team) => Number(team.case?.case_id) === Number(caseId) && isOpen(team))) {
        return await forward(request, `/${endpoint}`, token);
      }
    }
    if (
      request.method === "POST" &&
      ["v1/trx_response", "v1/trx_response_answer", "v1/trx_response_answer/chat"].includes(endpoint)
    ) {
      return await participantPost(request, endpoint, token, teams.filter(isOpen));
    }
    return deny();
  } catch (error) {
    return errorResponse(error);
  }
}
