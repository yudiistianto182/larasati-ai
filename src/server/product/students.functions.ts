import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { type StudentAccount, readSystemUsers } from "@/lib/participant-accounts";
import { isParticipantRole, PARTICIPANT_ROLE_ID } from "@/lib/product-access";
import type { SysUserItem } from "@/types/api/sys-user";
import { assertSameOrigin, ProductRequestError, readBackendData, requestBackend } from "./backend.server";
import { sessionHeaders } from "./session.middleware";
import { requireAdmin } from "./session.server";

const studentId = z.number().int().positive();
const studentInput = z.object({
  id: studentId.optional(),
  username: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(150),
  email: z.email().max(254),
  password: z.string().min(8).max(128).optional(),
});

async function getStudents(token: string) {
  const users = await readBackendData<unknown>(await requestBackend("/v1/sys_user", token));
  return readSystemUsers(users).filter((user) => isParticipantRole(user.user_role_id));
}

async function updateStudent(token: string, path: string, method: "POST" | "PUT", data: object) {
  const response = await requestBackend(path, token, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = (await response.json().catch(() => null)) as { status?: boolean; message?: string } | null;
  if (!response.ok || result?.status === false) {
    throw new ProductRequestError(
      response.ok ? 400 : response.status,
      result?.message || "Perubahan mahasiswa gagal disimpan.",
    );
  }
}

function studentFields(user: SysUserItem) {
  return { user_name: user.user_name, user_fullname: user.user_fullname, user_email: user.user_email };
}

async function changeStudent(action: (token: string) => Promise<void>) {
  try {
    assertSameOrigin(getRequest());
    const { token } = await requireAdmin();
    await action(token);
    return { ok: true as const };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof ProductRequestError ? error.message : "Data mahasiswa belum dapat disimpan.",
    };
  }
}

export const listStudents = createServerFn({ method: "GET" })
  .middleware([sessionHeaders])
  .handler(async (): Promise<StudentAccount[]> => {
    const { token } = await requireAdmin();
    const users = await getStudents(token);
    return users.map((user) => ({
      id: Number(user.user_id),
      username: user.user_name,
      name: user.user_fullname,
      email: user.user_email,
      active: Number(user.user_is_banned ?? 0) === 0,
    }));
  });

export const saveStudent = createServerFn({ method: "POST" })
  .middleware([sessionHeaders])
  .validator(studentInput)
  .handler(({ data }) =>
    changeStudent(async (token) => {
      const fields = {
        user_name: data.username,
        user_fullname: data.name,
        user_email: data.email,
        user_role_id: String(PARTICIPANT_ROLE_ID),
        ...(data.password ? { user_password: data.password } : {}),
      };
      if (!data.id) {
        if (!data.password) throw new ProductRequestError(400, "Isi password awal mahasiswa.");
        await updateStudent(token, "/v1/sys_user", "POST", { ...fields, user_is_banned: "0" });
        return;
      }
      const current = (await getStudents(token)).find((user) => Number(user.user_id) === data.id);
      if (!current) throw new ProductRequestError(404, "Akun Peserta tidak ditemukan.");
      await updateStudent(token, `/v1/sys_user/${data.id}`, "PUT", {
        ...fields,
        user_is_banned: String(current.user_is_banned ?? 0),
      });
    }),
  );

export const setStudentActive = createServerFn({ method: "POST" })
  .middleware([sessionHeaders])
  .validator(z.object({ id: studentId, active: z.boolean() }))
  .handler(({ data }) =>
    changeStudent(async (token) => {
      const current = (await getStudents(token)).find((user) => Number(user.user_id) === data.id);
      if (!current) throw new ProductRequestError(404, "Akun Peserta tidak ditemukan.");
      await updateStudent(token, `/v1/sys_user/${data.id}`, "PUT", {
        ...studentFields(current),
        user_role_id: String(PARTICIPANT_ROLE_ID),
        user_is_banned: data.active ? "0" : "1",
      });
    }),
  );
