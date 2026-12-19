export const PROVIDERS = ["gemini", "simli", "elevenlabs"] as const;
export type AiProvider = (typeof PROVIDERS)[number];
export type ApiKeyKind = "provider" | "application";

export const PROVIDER_LABELS: Record<AiProvider, string> = {
  gemini: "Gemini",
  simli: "Simli",
  elevenlabs: "ElevenLabs",
};

export interface ProductApiKey {
  id: string;
  kind: ApiKeyKind;
  name: string;
  provider: AiProvider | null;
  hint: string;
  state: "active" | "inactive" | "revoked";
  expires_at: number | null;
  updated_at: number;
  updated_by: number;
}
