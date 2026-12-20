import { type ErrorComponentProps, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function RootError({ error, reset }: ErrorComponentProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="font-semibold text-2xl">Halaman gagal dimuat</h1>
        <p className="text-muted-foreground">
          Coba muat ulang halaman ini atau kembali ke beranda.
        </p>
        {import.meta.env.DEV ? <p className="text-destructive text-sm">{error.message}</p> : null}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={reset}>Coba lagi</Button>
        <Button nativeButton={false} variant="outline" render={<Link to="/" replace />}>
          Kembali ke beranda
        </Button>
      </div>
    </main>
  );
}
