import { createMiddleware } from "@tanstack/react-start";
import { expireSession, getAuthToken, getSessionHeaders } from "@/lib/product-session";

export const sessionHeaders = createMiddleware({ type: "function" }).client(({ next, fetch: send = fetch }) => {
  const token = getAuthToken();
  if (!token) throw new Error("Sesi berakhir. Silakan masuk kembali.");

  return next({
    headers: getSessionHeaders(token),
    fetch: async (input, init) => {
      const response = await send(input, { ...init, mode: "same-origin", redirect: "error", cache: "no-store" });
      if (getAuthToken() !== token) throw new Error("Sesi telah berubah.");
      if (response.status === 401) expireSession(token);
      return response;
    },
  });
});
