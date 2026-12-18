import { cn } from "@/lib/utils";

export interface LombaThemeConfig {
  id: string;
  name: string;
  backgroundGradient: string;
  cardBg: string;
  borderGold: string;
  textGold: string;
  textMuted: string;
  btnPrimary: string;
  activeRing: string;
}

export const WAYANG_GOLD_THEME: LombaThemeConfig = {
  id: "wayang-gold",
  name: "Wayang Royal Gold & Bronze",
  backgroundGradient: "bg-[#120d09] bg-[radial-gradient(ellipse_at_top,_#261a0e_0%,_#0d0906_100%)]",
  cardBg: "bg-[#1c140c]/90 backdrop-blur-md",
  borderGold: "border-[#8c6d23]/50",
  textGold: "text-[#f3e5ab]",
  textMuted: "text-[#d4af37]/70",
  btnPrimary: "bg-gradient-to-r from-[#8c6d23] via-[#d4af37] to-[#8c6d23] text-[#14100c] hover:brightness-110 shadow-[0_0_20px_rgba(212,175,55,0.3)]",
  activeRing: "ring-2 ring-[#d4af37]/50 border-[#d4af37]",
};

export const currentLombaTheme = WAYANG_GOLD_THEME;

export const lombaSecondaryButton = cn(
  currentLombaTheme.cardBg,
  currentLombaTheme.borderGold,
  currentLombaTheme.textGold,
  "cursor-pointer rounded-xl border font-serif font-bold hover:bg-amber-400/10 hover:text-amber-50",
  "focus-visible:border-amber-300 focus-visible:ring-amber-300/40 dark:hover:bg-amber-400/10",
);

export const lombaTitle = cn(
  "bg-linear-to-r from-amber-50 via-yellow-300 to-yellow-600 bg-clip-text",
  "font-serif font-black tracking-wider text-transparent uppercase",
);
