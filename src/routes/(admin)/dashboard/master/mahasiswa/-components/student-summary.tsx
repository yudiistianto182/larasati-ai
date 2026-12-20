import { GraduationCap, UserCheck, UserX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { StudentAccount } from "@/lib/participant-accounts";

export function StudentSummary({ students, isDemo }: { students: StudentAccount[]; isDemo: boolean }) {
  const active = students.filter((student) => student.active).length;
  const metrics = [
    {
      title: "Total Mahasiswa",
      icon: GraduationCap,
      value: students.length,
      label: "Terdaftar",
      variant: "default",
      detail: isDemo ? "Jumlah akun contoh" : "Seluruh akun peserta lomba",
    },
    {
      title: isDemo ? "Mahasiswa Aktif" : "Siap Masuk Tim",
      icon: UserCheck,
      value: active,
      label: "Aktif",
      variant: "secondary",
      detail: isDemo ? "Akun contoh yang aktif" : "Dapat dipilih untuk tim lomba",
    },
    {
      title: isDemo ? "Mahasiswa Nonaktif" : "Akses Dinonaktifkan",
      icon: UserX,
      value: students.length - active,
      label: "Nonaktif",
      variant: "outline",
      detail: isDemo ? "Akun contoh yang nonaktif" : "Tidak muncul di pilihan peserta",
    },
  ] as const;

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {metrics.map(({ title, icon: Icon, value, label, variant, detail }) => (
        <Card key={title} className="gap-2 bg-linear-to-t from-primary/5 to-card shadow-xs sm:gap-4">
          <CardHeader className="max-sm:px-2">
            <CardTitle className="flex size-7 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
              <Icon aria-hidden="true" className="size-4" />
            </CardTitle>
            <CardDescription className="max-sm:text-xs">
              <span className="sm:hidden">{label}</span>
              <span className="hidden sm:inline">{title}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 max-sm:px-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-2xl leading-none tracking-tight tabular-nums sm:text-3xl">{value}</span>
              <Badge variant={variant} className="hidden sm:inline-flex">
                {label}
              </Badge>
            </div>
            <p className="hidden text-muted-foreground sm:block">{detail}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
