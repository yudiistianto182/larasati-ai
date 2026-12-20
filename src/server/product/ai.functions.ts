import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { getLeaderTeams, isAdminRole, isParticipantRole } from "@/lib/product-access";
import { parseProductDate } from "@/lib/product-datetime";
import { SIMLI_FACE_ID } from "@/lib/simli-config";
import { getProviderKey } from "./api-keys.server";
import { assertSameOrigin, ProductRequestError } from "./backend.server";
import { sessionHeaders } from "./session.middleware";
import { authenticate } from "./session.server";

const geminiContent = z.object({
  role: z.enum(["user", "model"]),
  parts: z
    .array(z.object({ text: z.string().max(24_000) }))
    .min(1)
    .max(2),
});

export type GeminiContent = z.infer<typeof geminiContent>;

async function getAiSession() {
  assertSameOrigin(getRequest());
  const auth = await authenticate();
  const now = Date.now();
  const canPlay =
    isParticipantRole(auth.profile.user.role_id) &&
    getLeaderTeams(auth.profile.contest_team ?? []).some(
      ({ contest }) =>
        contest.is_open !== false &&
        now >= parseProductDate(contest.contest_datestart) &&
        now <= parseProductDate(contest.contest_dateend),
    );
  if (!isAdminRole(auth.profile.user.role_id) && !canPlay) {
    throw new ProductRequestError(403, "Akses AI hanya tersedia untuk lomba aktif.");
  }
  return auth.token;
}

export const generateProductGeminiReply = createServerFn({ method: "POST" })
  .middleware([sessionHeaders])
  .validator(z.object({ contents: z.array(geminiContent).min(1).max(10) }))
  .handler(async ({ data }) => {
    const token = await getAiSession();
    const key = await getProviderKey("gemini", token);
    if (!key) return null;
    const model = encodeURIComponent(process.env.GEMINI_MODEL || "gemini-3.5-flash-lite");
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: data.contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 65, topP: 0.9 },
        }),
        signal: AbortSignal.timeout(3500),
      });
      if (!response.ok) return null;
      const result = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      return result.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    } catch {
      return null;
    }
  });

export const createProductSimliSession = createServerFn({ method: "POST" })
  .middleware([sessionHeaders])
  .handler(async () => {
    const token = await getAiSession();
    const key = await getProviderKey("simli", token);
    const faceId = (process.env.SIMLI_FACE_ID ?? SIMLI_FACE_ID).trim();
    if (!key || !faceId) return null;
    try {
      const response = await fetch("https://api.simli.ai/compose/token", {
        method: "POST",
        headers: { "content-type": "application/json", "x-simli-api-key": key },
        body: JSON.stringify({ faceId, handleSilence: true, maxSessionLength: 600, maxIdleTime: 300 }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) return null;
      const result = (await response.json()) as { session_token?: unknown };
      return typeof result.session_token === "string" ? result.session_token : null;
    } catch {
      return null;
    }
  });
