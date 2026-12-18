import { createFileRoute } from "@tanstack/react-router";
import { loadStudentAccounts } from "./-components/student-accounts";
import { StudentsPage } from "./-components/students-page";

export const Route = createFileRoute("/(admin)/dashboard/master/mahasiswa")({
  loader: () => loadStudentAccounts(),
  component: Page,
});

function Page() {
  const students = Route.useLoaderData();
  return <StudentsPage students={students} />;
}
