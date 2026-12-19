// Avatar identifier used by the Simli session function.
export const SIMLI_FACE_ID: string =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SIMLI_FACE_ID) ||
  "1bbd026a-e281-4a8f-bea7-6e57e8bee437";
