import { Spinner } from "@/components/ui/spinner";

export function SessionPending() {
  return (
    <main className="flex min-h-dvh items-center justify-center gap-2 text-muted-foreground text-sm" role="status">
      <Spinner aria-hidden="true" />
      Memeriksa sesi…
    </main>
  );
}
