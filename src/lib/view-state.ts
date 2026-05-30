import type { BattleConfig } from "./mock-data";

export type View = "landing" | "lobby" | "matchmaking" | "battle" | "result" | "ranking";

export type GoToView = (view: View) => void;

export type StartSearch = (config: BattleConfig) => void | Promise<void>;
