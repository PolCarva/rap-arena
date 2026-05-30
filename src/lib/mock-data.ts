export type RankId = "rookie" | "underground" | "mc" | "pro" | "elite" | "legend";
export type ModeId = "minuto" | "easy" | "hard" | "4x4";
export type AccentId = "accent" | "cyan" | "violet";

export type Rapper = {
  handle: string;
  initials: string;
  elo: number;
  rank: RankId;
  wins: number;
  losses: number;
  streak: number;
  fav: string;
  region: string;
};

export type BattleMode = {
  id: ModeId;
  name: string;
  tag: string;
  desc: string;
  dur: string;
  diff: string;
  diffLvl: 1 | 2 | 3;
  format: string;
  rec: string;
  accent: AccentId;
};

export type Beat = {
  name: string;
  bpm: number | "—";
  style: string;
};

export type Criterion = {
  id: string;
  label: string;
};

export type ScoreCriterion = Criterion & {
  a: number;
  b: number;
};

export type RankingEntry = {
  pos: number;
  handle: string;
  initials: string;
  elo: number;
  rank: RankId;
  w: number;
  l: number;
  streak: number;
  last: "Victoria" | "Derrota";
  me?: boolean;
};

export type Step = {
  n: string;
  t: string;
  d: string;
};

export type BattleConfig = {
  modeId: ModeId;
  beat: Beat;
};

export const RANKS: Record<RankId, { name: string; color: string }> = {
  rookie: { name: "Rookie", color: "#7A7363" },
  underground: { name: "Underground", color: "#8794A0" },
  mc: { name: "MC", color: "#B8AE99" },
  pro: { name: "Pro", color: "#C9A04E" },
  elite: { name: "Elite", color: "#C4302B" },
  legend: { name: "Legend", color: "#E8E1D2" }
};

export const ME: Rapper = {
  handle: "MC Nova",
  initials: "NV",
  elo: 1248,
  rank: "underground",
  wins: 18,
  losses: 11,
  streak: 3,
  fav: "Easy Mode",
  region: "LATAM"
};

export const RIVAL: Rapper = {
  handle: "MC Sombra",
  initials: "SB",
  elo: 1210,
  rank: "underground",
  wins: 21,
  losses: 14,
  streak: -1,
  fav: "Minuto libre",
  region: "LATAM"
};

export const MODES: BattleMode[] = [
  {
    id: "minuto",
    name: "Minuto libre",
    tag: "MVP",
    desc: "Dos rondas de 60 segundos para demostrar flow, respuesta y presencia.",
    dur: "4 min",
    diff: "Media",
    diffLvl: 2,
    format: "2 rondas · 60s",
    rec: "1000-1600",
    accent: "cyan"
  },
  {
    id: "easy",
    name: "Easy Mode",
    tag: "MVP",
    desc: "Una palabra cada 10 segundos. Integrala, rimala y mantené el flow.",
    dur: "3 min",
    diff: "Media",
    diffLvl: 2,
    format: "Palabra / 10s",
    rec: "1100-1500",
    accent: "accent"
  },
  {
    id: "hard",
    name: "Hard Mode",
    tag: "MVP",
    desc: "Una palabra cada 5 segundos. Solo para quienes piensan rápido y responden más rápido.",
    dur: "3 min",
    diff: "Alta",
    diffLvl: 3,
    format: "Palabra / 5s",
    rec: "1500+",
    accent: "violet"
  },
  {
    id: "4x4",
    name: "4x4",
    tag: "MVP",
    desc: "Turnos cortos, ida y vuelta constante. La batalla no te deja respirar.",
    dur: "5 min",
    diff: "Alta",
    diffLvl: 3,
    format: "4 turnos x 4",
    rec: "1300+",
    accent: "cyan"
  }
];

export const SOON = ["Temáticas", "Personajes", "Doble tempo", "Objetos", "Random", "Deluxe", "Sangre", "Acapella"];

export const BEATS: Beat[] = [
  { name: "Dark Boom Bap", bpm: 92, style: "Old School" },
  { name: "Trap Arena", bpm: 140, style: "Trap" },
  { name: "Old School 92", bpm: 90, style: "Boom Bap" },
  { name: "Drill Session", bpm: 144, style: "Drill" },
  { name: "Latin Freestyle", bpm: 96, style: "Latin" }
];

export const WORDS = ["fuego", "calle", "sombra", "corona", "espejo", "ruido", "destino", "barrio", "hielo", "trueno"];

export const CRITERIA: Criterion[] = [
  { id: "rima", label: "Rima" },
  { id: "flow", label: "Flow" },
  { id: "crea", label: "Creatividad" },
  { id: "coh", label: "Coherencia" },
  { id: "punch", label: "Punchlines" },
  { id: "resp", label: "Respuesta" },
  { id: "consigna", label: "Uso de consigna" },
  { id: "impacto", label: "Impacto" }
];

export const SCORECARD: ScoreCriterion[] = [
  { id: "rima", label: "Rima", a: 88, b: 79 },
  { id: "flow", label: "Flow", a: 82, b: 86 },
  { id: "crea", label: "Creatividad", a: 85, b: 74 },
  { id: "coh", label: "Coherencia", a: 90, b: 71 },
  { id: "punch", label: "Punchlines", a: 81, b: 83 },
  { id: "resp", label: "Respuesta", a: 87, b: 72 },
  { id: "consigna", label: "Uso de consigna", a: 92, b: 78 },
  { id: "impacto", label: "Impacto", a: 79, b: 74 }
];

export const VERDICT =
  "MC Nova ganó por mayor coherencia en la respuesta, mejor uso de las palabras obligatorias y mayor variedad de rimas internas. MC Sombra tuvo buen flow, pero perdió precisión en la segunda ronda.";

export const RANKING: RankingEntry[] = [
  { pos: 1, handle: "Klan Cero", initials: "KC", elo: 1742, rank: "legend", w: 96, l: 22, streak: 11, last: "Victoria" },
  { pos: 2, handle: "Lira Norte", initials: "LN", elo: 1688, rank: "elite", w: 81, l: 19, streak: 6, last: "Victoria" },
  { pos: 3, handle: "Barzeta", initials: "BZ", elo: 1601, rank: "elite", w: 74, l: 25, streak: -2, last: "Derrota" },
  { pos: 4, handle: "Flow Denso", initials: "FD", elo: 1554, rank: "pro", w: 69, l: 31, streak: 3, last: "Victoria" },
  { pos: 5, handle: "Nexo MC", initials: "NX", elo: 1498, rank: "pro", w: 60, l: 28, streak: 4, last: "Victoria" },
  { pos: 6, handle: "Rima Sur", initials: "RS", elo: 1432, rank: "mc", w: 55, l: 33, streak: -1, last: "Derrota" },
  { pos: 7, handle: "MC Sombra", initials: "SB", elo: 1210, rank: "underground", w: 21, l: 14, streak: -1, last: "Derrota" },
  { pos: 8, handle: "MC Nova", initials: "NV", elo: 1248, rank: "underground", w: 18, l: 11, streak: 3, last: "Victoria", me: true }
];

export const STEPS: Step[] = [
  { n: "01", t: "Elegí modalidad", d: "Minuto libre, Easy, Hard o 4x4. Cada una con su ritmo." },
  { n: "02", t: "Te emparejamos por ELO", d: "Matchmaking busca un rival de tu nivel en tu región." },
  { n: "03", t: "Rapeás por turnos", d: "Sobre una base en vivo, con timer y consigna activa." },
  { n: "04", t: "La IA evalúa", d: "Rimas, flow, respuesta, coherencia y uso de consigna." },
  { n: "05", t: "Subís de ranking", d: "Ganás ELO, escalás de rango y armás tu racha." }
];

export const DATA = {
  RANKS,
  ME,
  RIVAL,
  MODES,
  SOON,
  BEATS,
  WORDS,
  CRITERIA,
  SCORECARD,
  VERDICT,
  RANKING,
  STEPS
};
