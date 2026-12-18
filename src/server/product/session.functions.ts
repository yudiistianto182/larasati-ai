import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ProductRequestError } from "./backend.server";
import { endSession, getSessionProfile, startSession } from "./session.server";

export const getProductSession = createServerFn({ method: "GET" }).handler(() => getSessionProfile());

export const loginProduct = createServerFn({ method: "POST" })
  .validator(z.object({ user_name: z.string().trim().min(1).max(150), user_password: z.string().min(1).max(256) }))
  .handler(async ({ data }) => {
    try {
      return { status: true as const, data: await startSession(data) };
    } catch (error) {
      return {
        status: false as const,
        message: error instanceof ProductRequestError ? error.message : "Login gagal. Silakan coba kembali.",
      };
    }
  });

export const logoutProduct = createServerFn({ method: "POST" }).handler(() => endSession());
