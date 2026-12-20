export interface CircuitWaypoint {
  pos: number;
  name: string;
  subtitle: string;
  iconName: string;
  leftPct: number;
  topPct: number;
  isFinish?: boolean;
  isStart?: boolean;
}

export const CIRCUIT_WAYPOINTS: CircuitWaypoint[] = [
  {
    pos: 0,
    name: "Perkenalan",
    subtitle: "Briefing Awal",
    iconName: "flag",
    leftPct: 10,
    topPct: 27,
    isStart: true,
  },
  {
    pos: 1,
    name: "Anamnesis",
    subtitle: "Pasien",
    iconName: "mic",
    leftPct: 26,
    topPct: 63,
  },
  {
    pos: 2,
    name: "Faktor Risiko",
    subtitle: "Papan Magnet",
    iconName: "magnet",
    leftPct: 44,
    topPct: 33,
  },
  {
    pos: 3,
    name: "Prosedur IVA",
    subtitle: "Urutan SOP",
    iconName: "layers",
    leftPct: 61,
    topPct: 70,
  },
  {
    pos: 4,
    name: "Interpretasi",
    subtitle: "Visual MCQ",
    iconName: "image",
    leftPct: 77,
    topPct: 37,
  },
  {
    pos: 5,
    name: "Asuhan",
    subtitle: "Konseling Empatik",
    iconName: "trophy",
    leftPct: 91,
    topPct: 63,
    isFinish: true,
  },
];
