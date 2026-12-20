import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="font-semibold text-2xl">Halaman tidak ditemukan</h1>
        <p className="text-muted-foreground">Periksa kembali alamat halaman atau kembali ke beranda.</p>
      </div>
      <Button nativeButton={false} variant="outline" render={<Link to="/" replace />}>
        Kembali ke beranda
      </Button>
    </main>
  );
}
