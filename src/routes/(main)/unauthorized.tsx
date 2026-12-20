import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { currentLombaTheme as theme, lombaTitle } from "@/styles/lomba-theme";

export const Route = createFileRoute("/(main)/unauthorized")({
  component: page,
});

function page() {
  return (
    <main className={cn("flex min-h-dvh items-center justify-center p-4", theme.backgroundGradient)}>
      <Card
        className={cn(
          "w-full max-w-md gap-6 rounded-3xl border-2 p-6 text-center shadow-2xl sm:p-8",
          theme.borderGold,
          theme.cardBg,
        )}
      >
        <CardHeader className="justify-items-center gap-3 px-0">
          <div className={cn("flex size-14 items-center justify-center rounded-2xl", theme.btnPrimary)}>
            <Lock aria-hidden="true" className="size-6" />
          </div>
          <CardTitle>
            <h1 className={cn(lombaTitle, "text-xl sm:text-2xl")}>Akses Terbatas</h1>
          </CardTitle>
          <CardDescription className={cn("leading-relaxed", theme.textGold)}>
            Akun ini belum memiliki izin untuk membuka halaman tersebut.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Button
            nativeButton={false}
            render={<Link to="/lomba" search={{}} />}
            className={cn(
              theme.btnPrimary,
              "h-11 w-full gap-2 rounded-xl border-amber-100/60 font-serif font-bold text-xs tracking-wider uppercase",
              "focus-visible:border-amber-300 focus-visible:ring-amber-300/40",
            )}
          >
            <ArrowLeft data-icon="inline-start" />
            Kembali ke Lomba
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
