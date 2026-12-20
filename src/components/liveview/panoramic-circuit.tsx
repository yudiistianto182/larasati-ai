import { Maximize2, Sparkles, Trophy } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CIRCUIT_WAYPOINTS } from "./circuit-waypoints";

interface PanoramicCircuitProps {
  groups: ReadonlyArray<{ pos: number; color?: string }>;
  isMinimized?: boolean;
  onMaximize?: () => void;
  children?: ReactNode;
}

export function PanoramicCircuit({
  groups,
  isMinimized = false,
  onMaximize,
  children,
}: PanoramicCircuitProps) {
  return (
    <div
      className={cn(
        "@container relative select-none transition-all duration-500",
        isMinimized
          ? "w-72 sm:w-80 h-44 sm:h-48 rounded-2xl border-2 border-[#d4af37] shadow-[0_15px_40px_rgba(0,0,0,0.9),0_0_20px_rgba(212,175,55,0.4)] cursor-pointer hover:scale-105 z-30"
          : "w-full h-full flex-1 rounded-3xl border-[2.5px] border-[#eab308]/60 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(234,179,8,0.2)]",
      )}
    >
      {/* Keyframe Animations for Energy Dash & Slow Pulsing Color Transition */}
      <style>{`
        @keyframes dashEnergyPulse {
          to { stroke-dashoffset: -1000; }
        }
        @keyframes activeStationSlowGlowPulse {
          0%, 100% {
            background-color: #24170d;
            border-color: rgba(212, 175, 55, 0.7);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.85);
            color: #fff8db;
          }
          50% {
            background-color: #71460d;
            border-color: #fde047;
            box-shadow: 0 0 30px rgba(253, 224, 71, 0.85), inset 0 0 15px rgba(253, 224, 71, 0.4);
            color: #ffffff;
          }
        }
        @keyframes activePillPulse {
          0%, 100% {
            border-color: #d4af37;
            box-shadow: 0 0 12px rgba(212, 175, 55, 0.4);
          }
          50% {
            border-color: #fde047;
            box-shadow: 0 0 28px rgba(253, 224, 71, 0.9), 0 0 45px rgba(234, 179, 8, 0.5);
          }
        }
      `}</style>

      {/* Minimized Expand Indicator Overlay */}
      {isMinimized && (
        <button type="button" onClick={onMaximize} className="absolute inset-0 z-40 cursor-pointer rounded-[inherit]">
          <span className="absolute top-2 right-2 flex items-center gap-1 rounded-lg border border-amber-400 bg-black/85 px-2 py-0.5 font-bold text-[10px] text-yellow-200 shadow-md">
            <Maximize2 aria-hidden="true" className="size-3 text-amber-400" />
            Perbesar Peta
          </span>
        </button>
      )}

      {/* Main Panoramic Arena Canvas Container */}
      <div className="size-full relative overflow-hidden rounded-[inherit] bg-[#0c0805]">
        {/* 1. SCENIC BACKGROUND PAINTING LAYER */}
        <div className="absolute inset-0 size-full z-0">
          <img
            src="/images/latarbelakangtrack.png"
            alt=""
            className="size-full object-cover object-center filter brightness-[0.78] contrast-[1.08]"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
          {/* Soften the lettering embedded in the original landing artwork behind the track. */}
          <div className="pointer-events-none absolute inset-0 backdrop-blur-xl @4xl:[mask-image:radial-gradient(ellipse_34%_48%_at_42%_52%,black_54%,transparent)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0705]/85 via-transparent to-[#0a0705]/50 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0705]/40 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* 2. Tokoh Pemandu (Larasati) Centered at Top INSIDE the Arena Board */}
        {!isMinimized && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2 @max-2xl:[&_p]:hidden @max-2xl:gap-1 @max-2xl:px-2 @max-2xl:py-1 rounded-2xl bg-gradient-to-r from-[#20140a]/95 via-[#342010]/95 to-[#20140a]/95 border-2 border-[#d4af37]/80 shadow-[0_8px_25px_rgba(0,0,0,0.85),0_0_20px_rgba(212,175,55,0.3)] backdrop-blur-md">
            <div className="relative size-11 @max-2xl:size-8 @2xl:size-12 rounded-xl overflow-hidden border-2 border-[#fde047] shrink-0 shadow-md bg-[#20140a]">
              <img
                src="/images/larasati.png"
                alt="Larasati"
                className="size-full object-cover object-top"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <Sparkles className="size-3 text-[#fde047]" />
                <span className="font-serif font-black text-xs sm:text-sm bg-gradient-to-r from-[#fffbeb] via-[#fde047] to-[#ca8a04] bg-clip-text text-transparent">
                  Larasati
                </span>
                <Badge className="bg-[#140e08] text-[#f9f586] border border-[#d4af37] text-[9px] font-bold px-1.5 py-0">
                  Tokoh Pemandu
                </Badge>
              </div>
              <p className="text-[10px] sm:text-[11px] text-[#e6cf9b] italic leading-tight">
                &ldquo;Membimbing calon bidan menguasai seni anamnesis & asuhan berbudaya.&rdquo;
              </p>
            </div>
          </div>
        )}

        {/* 3. Royal Corner Ornaments */}
        {!isMinimized && (
          <>
            <div className="absolute top-3 left-3 size-8 border-t-3 border-l-3 border-[#fde047] rounded-tl-lg pointer-events-none z-30 drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]" />
            <div className="absolute top-3 right-3 size-8 border-t-3 border-r-3 border-[#fde047] rounded-tr-lg pointer-events-none z-30 drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]" />
            <div className="absolute bottom-3 left-3 size-8 border-b-3 border-l-3 border-[#fde047] rounded-bl-lg pointer-events-none z-30 drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]" />
            <div className="absolute bottom-3 right-3 size-8 border-b-3 border-r-3 border-[#fde047] rounded-br-lg pointer-events-none z-30 drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]" />
          </>
        )}

        {/* 4. SVG ENERGY PATHS WITH RADIANT GOLD GRADIENTS */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 size-full pointer-events-none z-10"
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
        >
          <defs>
            {/* Rich Radiant Gold Gradient for the main animated path */}
            <linearGradient id="royalGoldTrackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff8db" />
              <stop offset="20%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#d4af37" />
              <stop offset="70%" stopColor="#ca8a04" />
              <stop offset="88%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#9a6a16" />
            </linearGradient>

            {/* Glowing Golden Aura Filter */}
            <filter id="goldRoadAura" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Outer Track Border */}
          <path
            d="M 100 162 C 160 170, 190 378, 260 378 C 330 378, 370 198, 440 198 C 510 198, 540 420, 610 420 C 680 420, 700 222, 770 222 C 830 222, 860 378, 910 378"
            fill="none"
            stroke="#422508"
            strokeWidth={isMinimized ? 20 : 34}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.95"
          />

          {/* Base Dark Track */}
          <path
            d="M 100 162 C 160 170, 190 378, 260 378 C 330 378, 370 198, 440 198 C 510 198, 540 420, 610 420 C 680 420, 700 222, 770 222 C 830 222, 860 378, 910 378"
            fill="none"
            stroke="#180d04"
            strokeWidth={isMinimized ? 14 : 24}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Soft Golden Ambient Underlay Glow */}
          <path
            d="M 100 162 C 160 170, 190 378, 260 378 C 330 378, 370 198, 440 198 C 510 198, 540 420, 610 420 C 680 420, 700 222, 770 222 C 830 222, 860 378, 910 378"
            fill="none"
            stroke="url(#royalGoldTrackGrad)"
            strokeWidth={isMinimized ? 8 : 14}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.3"
            filter="url(#goldRoadAura)"
          />

          {/* Animated Radiant Gold Gradient Energy Dash Line */}
          <path
            d="M 100 162 C 160 170, 190 378, 260 378 C 330 378, 370 198, 440 198 C 510 198, 540 420, 610 420 C 680 420, 700 222, 770 222 C 830 222, 860 378, 910 378"
            fill="none"
            stroke="url(#royalGoldTrackGrad)"
            strokeWidth={isMinimized ? 3.5 : 5.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="16 12"
            style={{
              filter: "drop-shadow(0 0 8px #d4af37) drop-shadow(0 0 16px rgba(212, 175, 55, 0.8))",
              animation: "dashEnergyPulse 24s linear infinite",
            }}
          />
        </svg>

        {/* 5. WAYPOINT NODES WITH DYNAMIC LIGHTING */}
        {CIRCUIT_WAYPOINTS.map((wp) => {
          const isFinish = wp.isFinish;
          const isStart = wp.isStart;
          const teamsAtPos = groups.filter((g) => g.pos === wp.pos);
          const hasActiveTeams = teamsAtPos.length > 0;
          const isPassedByAny = groups.some((g) => g.pos > wp.pos);

          // Compute dynamic multi-color border for Minimized PiP mode
          const minimizedBorderClass = "border-2 border-[#d4af37]/70";
          let dynamicStyle: CSSProperties = {};

          if (isMinimized) {
            if (hasActiveTeams) {
              if (teamsAtPos.length === 1) {
                dynamicStyle = {
                  borderColor: teamsAtPos[0].color ?? "currentColor",
                  boxShadow: `0 0 14px ${teamsAtPos[0].color ?? "currentColor"}`,
                };
              } else {
                const colorStops = teamsAtPos
                  .map((t, idx) => {
                    const startPct = (idx / teamsAtPos.length) * 100;
                    const endPct = ((idx + 1) / teamsAtPos.length) * 100;
                    return `${t.color ?? "currentColor"} ${startPct}%, ${t.color ?? "currentColor"} ${endPct}%`;
                  })
                  .join(", ");

                dynamicStyle = {
                  border: "2.5px solid transparent",
                  backgroundImage: `linear-gradient(#1e130a, #1e130a), conic-gradient(${colorStops})`,
                  backgroundOrigin: "border-box",
                  backgroundClip: "content-box, border-box",
                  boxShadow: "0 0 18px rgba(253, 224, 71, 0.6)",
                };
              }
            } else if (isPassedByAny) {
              dynamicStyle = {
                background: "linear-gradient(135deg, #d4af37, #f7e492, #ca8a04)",
                color: "#14100c",
                borderColor: "#fff8db",
                boxShadow: "0 0 12px rgba(253, 224, 71, 0.6)",
              };
            }
          }

          return (
            <div
              key={wp.pos}
              style={{
                left: `${wp.leftPct}%`,
                top: `${wp.topPct}%`,
              }}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group transition-all duration-300 z-20",
                isMinimized ? "cursor-pointer" : "cursor-default",
              )}
            >
              {/* MINIMIZED VIEW: CLEAN NUMBERED CIRCLE WITH MULTI-COLOR BORDERS (REPRESENTING TEAMS) */}
              {isMinimized ? (
                <div
                  style={dynamicStyle}
                  className={cn(
                    "size-8 rounded-full flex items-center justify-center font-serif font-black text-xs text-[#fef08a] bg-[#1a1108] shadow-lg transition-all",
                    minimizedBorderClass,
                    hasActiveTeams && "scale-110",
                  )}
                >
                  {isFinish ? (
                    <Trophy className="size-4" />
                  ) : isStart ? (
                    "00"
                  ) : (
                    `0${wp.pos}`
                  )}
                </div>
              ) : (
                /* NORMAL VIEW: SCULPTED PILL NODE WITH COLOR STATUS */
                <div
                  style={
                    hasActiveTeams
                      ? { animation: "activeStationSlowGlowPulse 3s ease-in-out infinite, activePillPulse 3s ease-in-out infinite" }
                      : undefined
                  }
                  className={cn(
                    "flex items-center gap-2.5 rounded-full border-2 backdrop-blur-xl transition-all duration-500 shadow-[0_10px_30px_rgba(0,0,0,0.85)] px-3.5 py-1.5",
                    "@max-4xl:flex-col @max-4xl:gap-1 @max-4xl:rounded-xl @max-4xl:p-1 @max-sm:rounded-full",
                    /* Status 1: Pos yang sedang aktif (hasActiveTeams) handled by slow pulse animation */
                    hasActiveTeams
                      ? "ring-2 ring-[#fde047]/60"
                      /* Status 2: Pos yang sudah dilalui (Permanent Gold Gradient) */
                      : isPassedByAny
                        ? "border-[#fff8db] bg-gradient-to-r from-[#d4af37] via-[#f7e492] to-[#c49a2a] text-[#14100c] shadow-[0_0_20px_rgba(253,224,71,0.5)] ring-1 ring-[#d4af37]/60"
                        /* Status 3: Pos yang belum dilalui */
                        : isFinish
                          ? "border-[#fde047]/60 bg-gradient-to-r from-[#382412]/95 via-[#23160a]/95 to-[#160d06]/95 text-[#fef08a]"
                          : isStart
                            ? "border-[#d4af37]/80 bg-gradient-to-r from-[#24170d]/95 to-[#150d06]/95 text-[#fff8db]"
                            : "border-[#d4af37]/60 bg-gradient-to-r from-[#24170d]/95 via-[#1a1007]/95 to-[#120a04]/95 text-[#fff8db] hover:border-[#fde047]",
                  )}
                >
                  {/* Station Number Jewel Badge */}
                  <div
                    className={cn(
                      "size-8 rounded-full flex items-center justify-center font-serif font-black text-xs shrink-0 shadow-md border transition-colors",
                      isPassedByAny && !hasActiveTeams
                        ? "bg-[#140e08] text-[#fde047] border-[#fff8db]/60"
                        : hasActiveTeams
                          ? "bg-gradient-to-tr from-[#fde047] to-[#ca8a04] text-[#14100c] border-white"
                          : "bg-gradient-to-br from-[#8c6d23] to-[#d4af37] text-[#14100c] border-white/60",
                    )}
                  >
                    {isFinish ? (
                      <Trophy className="size-4 stroke-[2.5]" />
                    ) : isStart ? (
                      "00"
                    ) : (
                      `0${wp.pos}`
                    )}
                  </div>

                  {/* Clean Station Name */}
                  <span
                    className={cn(
                      "font-serif font-bold text-xs sm:text-sm tracking-wide whitespace-nowrap pr-1 drop-shadow-xs transition-colors",
                      "@max-4xl:pr-0 @max-4xl:text-[10px] @max-sm:sr-only",
                      isPassedByAny && !hasActiveTeams
                        ? "text-[#14100c] font-black"
                        : hasActiveTeams
                          ? "text-[#ffffff] font-black"
                          : "text-[#fff8db]",
                    )}
                  >
                    {wp.name}
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {!isMinimized && children}
      </div>
    </div>
  );
}
