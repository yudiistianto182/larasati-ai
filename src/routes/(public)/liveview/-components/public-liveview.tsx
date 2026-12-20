import { CalendarClock, CheckCircle2, Crown, Radio, RadioTower, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { CIRCUIT_WAYPOINTS } from "@/components/liveview/circuit-waypoints";
import { PanoramicCircuit } from "@/components/liveview/panoramic-circuit";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { FloatingParticlesBackground } from "@/routes/(public)/lomba/-components/floating-particles-background";
import { getLiveviewPublications } from "@/server/product/liveview.functions";
import { currentLombaTheme as theme, lombaTitle } from "@/styles/lomba-theme";

type PublishedContests = Awaited<ReturnType<typeof getLiveviewPublications>>;
type PublicGroups = PublishedContests[number]["groups"];

const statusStyles = {
  Berlangsung: { icon: Radio, className: "border-emerald-500/50 bg-emerald-950/80 text-emerald-300" },
  Terjadwal: { icon: CalendarClock, className: "border-amber-400/40 bg-amber-400/10 text-amber-200" },
  Selesai: { icon: CheckCircle2, className: "border-stone-400/30 bg-stone-400/10 text-stone-300" },
};

function GroupPositions({ groups }: { groups: PublicGroups }) {
  return (
    <ul className="flex flex-wrap justify-center gap-2" aria-label="Posisi kelompok">
      {groups.map(({ groupNum, pos }) => (
        <li
          key={groupNum}
          className={cn(
            "flex items-center gap-2 rounded-full border py-1.5 pr-4 pl-2 text-sm",
            theme.cardBg,
            theme.borderGold,
          )}
        >
          <span className="rounded-full bg-amber-300/15 px-2 py-0.5 font-bold text-amber-200 text-xs">
            Kelompok {groupNum}
          </span>
          <span className="font-serif font-bold">{CIRCUIT_WAYPOINTS[pos].name}</span>
        </li>
      ))}
    </ul>
  );
}

function CircuitMarkers({ groups }: { groups: PublicGroups }) {
  return CIRCUIT_WAYPOINTS.map((point) => {
    const teams = groups.filter((group) => group.pos === point.pos);
    if (!teams.length) return null;
    return (
      <span
        key={point.pos}
        aria-hidden="true"
        style={{ left: `${point.leftPct}%`, top: `${point.topPct}%` }}
        className={cn(
          "absolute z-20 flex min-w-8 -translate-x-1/2 justify-center rounded-full whitespace-nowrap",
          point.topPct < 50 ? "translate-y-10" : "-translate-y-16",
          "border border-amber-100 bg-amber-300 px-2 py-1 font-black text-stone-950 text-xs shadow-lg",
        )}
      >
        {teams.length === 1 ? `K${teams[0].groupNum}` : `${teams.length} tim`}
      </span>
    );
  });
}

export function PublicLiveview({
  contestId,
  initialContests,
  initialError,
}: {
  contestId?: number;
  initialContests: PublishedContests;
  initialError: boolean;
}) {
  const [selection, setSelection] = useState<number>();
  const [contests, setContests] = useState(initialContests);
  const [connectionError, setConnectionError] = useState(initialError);

  useEffect(() => {
    let alive = true;
    let timer: number;
    async function refresh() {
      try {
        const result = await getLiveviewPublications();
        if (alive) {
          setContests(result);
          setConnectionError(false);
        }
      } catch {
        if (alive) {
          setContests([]);
          setConnectionError(true);
        }
      } finally {
        if (alive) timer = window.setTimeout(refresh, 15_000);
      }
    }
    timer = window.setTimeout(refresh, 15_000);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);

  // Keep links to a specific contest on that contest even after publication ends.
  const contest = contestId
    ? contests.find((item) => item.id === contestId)
    : (contests.find((item) => item.id === selection) ??
      contests.find((item) => item.status === "Berlangsung") ??
      contests[0]);
  const groups = contest?.groups ?? [];
  const status = contest && statusStyles[contest.status];
  const StatusIcon = status?.icon ?? (connectionError ? WifiOff : RadioTower);
  const options = contests.map((item) => ({ value: String(item.id), label: item.name }));

  return (
    <main
      className={cn(
        "relative isolate flex min-h-dvh flex-col gap-4 p-3 sm:gap-5 sm:p-6",
        theme.backgroundGradient,
        theme.textGold,
      )}
    >
      <FloatingParticlesBackground />
      <header className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", theme.btnPrimary)}>
            <Crown className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className={cn(lombaTitle, "w-fit text-xs")}>Larasati Journey</p>
            <h1 className="font-serif font-black text-amber-50 text-lg leading-tight wrap-anywhere sm:text-2xl">
              {contest?.name ?? "Midwife Circuit Challenge"}
            </h1>
          </div>
        </div>
        {!contestId && contest && contests.length > 1 && (
          <Select
            items={options}
            value={String(contest.id)}
            onValueChange={(value) => {
              if (value) setSelection(Number(value));
            }}
          >
            <SelectTrigger
              aria-label="Pilih lomba"
              className={cn("w-full rounded-xl text-sm max-sm:order-last sm:w-56", theme.cardBg, theme.borderGold)}
            >
              <SelectValue className="truncate" />
            </SelectTrigger>
            <SelectContent className={cn(theme.cardBg, theme.borderGold, theme.textGold)}>
              <SelectGroup>
                {options.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="focus:bg-amber-300/15 focus:text-amber-50"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
        <Badge
          variant="outline"
          className={cn("h-7 gap-1.5 px-3", status?.className ?? "border-amber-400/30 text-amber-200")}
        >
          <StatusIcon data-icon="inline-start" />
          {contest?.status ?? (connectionError ? "Terputus" : "Menunggu")}
        </Badge>
      </header>

      <section aria-label="Sirkuit lomba" className="relative min-h-88 flex-1 sm:min-h-112">
        <div className="absolute inset-0">
          <PanoramicCircuit groups={groups}>
            <CircuitMarkers groups={groups} />
          </PanoramicCircuit>
        </div>
      </section>

      <footer className="relative flex flex-col items-center gap-2 text-center" aria-live="polite">
        {groups.length ? (
          <GroupPositions groups={groups} />
        ) : (
          <p className="font-serif font-bold text-amber-50 text-base">
            {connectionError
              ? "Belum bisa terhubung ke server lomba."
              : contest
                ? "Posisi kelompok belum tersedia."
                : contestId
                  ? "Lomba ini belum ditayangkan."
                  : "Menunggu panitia membuka tayangan."}
          </p>
        )}
        <p className="text-xs opacity-80">
          {connectionError ? "Mencoba kembali setiap 15 detik." : "Diperbarui otomatis setiap 15 detik."}
        </p>
      </footer>
    </main>
  );
}
