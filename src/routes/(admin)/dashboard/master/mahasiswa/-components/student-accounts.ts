import { useState } from "react";
import type { StudentAccount } from "@/lib/participant-accounts";
import { isManagementDemo } from "@/routes/(admin)/dashboard/-components/management-source";
import { listStudents, saveStudent, setStudentActive } from "@/server/product/students.functions";

const sampleStudents: StudentAccount[] = [
  { id: 1, name: "Nisa Pratiwi", username: "nisa", email: "nisa@example.com", active: true },
  { id: 2, name: "Ana Kusuma", username: "ana.k", email: "ana.k@example.com", active: false },
  { id: 3, name: "Dewi Ayu Lestari", username: "dewi", email: "dewi@example.com", active: true },
  { id: 4, name: "Intan Permata", username: "intan.p", email: "intan.p@example.com", active: true },
  { id: 5, name: "Aulia Rahma", username: "aulia", email: "aulia@example.com", active: true },
];

export async function loadStudentAccounts() {
  return isManagementDemo ? sampleStudents : listStudents();
}

export function useStudentAccounts(initial: StudentAccount[]) {
  const [rows, setRows] = useState(initial);
  if (!isManagementDemo) {
    return { students: initial, save: saveStudent, setActive: setStudentActive, isDemo: false };
  }

  function save({ data }: Parameters<typeof saveStudent>[0]): ReturnType<typeof saveStudent> {
    // Keep only public account fields in memory. Passwords are never retained.
    const { id, name, username, email } = data;
    const fields = { name, username, email };
    setRows((current) => {
      if (id !== undefined) {
        return current.map((student) => (student.id === id ? { ...student, ...fields } : student));
      }
      const nextId = current.reduce((max, student) => Math.max(max, student.id), 0) + 1;
      return [{ ...fields, id: nextId, active: true }, ...current];
    });
    return Promise.resolve({ ok: true as const });
  }

  function setActive({ data }: Parameters<typeof setStudentActive>[0]): ReturnType<typeof setStudentActive> {
    setRows((current) =>
      current.map((student) => (student.id === data.id ? { ...student, active: data.active } : student)),
    );
    return Promise.resolve({ ok: true as const });
  }

  return { students: rows, save, setActive, isDemo: true };
}
