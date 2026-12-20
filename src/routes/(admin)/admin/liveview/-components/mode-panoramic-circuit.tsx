import { PanoramicCircuit } from "@/components/liveview/panoramic-circuit";
import { cn } from "@/lib/utils";
import { CIRCUIT_WAYPOINTS, type GroupRaceState } from "./liveview-types";

interface ModePanoramicCircuitProps {
  groups: GroupRaceState[];
  isMinimized?: boolean;
  onMaximize?: () => void;
  onSelectGroup: (groupId: string) => void;
}

export function ModePanoramicCircuit({
  groups,
  isMinimized = false,
  onMaximize,
  onSelectGroup,
}: ModePanoramicCircuitProps) {
  return (
    <PanoramicCircuit groups={groups} isMinimized={isMinimized} onMaximize={onMaximize}>
      {!isMinimized &&
        groups.map((group) => {
          const target = CIRCUIT_WAYPOINTS.find((waypoint) => waypoint.pos === group.pos);
          if (!target) return null;
          const teams = groups.filter((team) => team.pos === group.pos);
          const offsetX = (teams.indexOf(group) - (teams.length - 1) / 2) * 44;

          return (
            <button
              type="button"
              key={group.id}
              onClick={() => onSelectGroup(group.id)}
              style={{
                left: `calc(${target.leftPct}% + ${offsetX}px)`,
                top: `calc(${target.topPct}% - 56px)`,
                transition: "all 0.85s cubic-bezier(0.34, 1.25, 0.64, 1)",
              }}
              className="absolute z-40 -translate-x-1/2 cursor-pointer rounded-full focus-visible:ring-2"
              title={`Klik untuk melihat detail jawaban ${group.name}`}
              aria-label={`Lihat detail jawaban ${group.name}`}
            >
              <span
                className={cn(
                  "relative block size-11 rounded-full border-[3px] shadow-2xl transition-transform hover:scale-125",
                  "sm:size-12",
                  group.borderClass,
                )}
              >
                <img
                  src={group.avatarUrl || "/images/larasati.png"}
                  alt=""
                  className="size-full rounded-full object-cover object-top"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
                <span
                  className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full border-2 border-white font-black text-[10px] text-black shadow-md"
                  style={{ backgroundColor: group.color }}
                >
                  {String(group.groupNum).padStart(2, "0")}
                </span>
              </span>
            </button>
          );
        })}
    </PanoramicCircuit>
  );
}
