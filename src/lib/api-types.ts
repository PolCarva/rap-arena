import type { BattleConfig, Beat, BattleMode, RankingEntry, Rapper, ScoreCriterion } from "./mock-data";

export type BattleStatus = "created" | "active" | "finished" | "abandoned";

export type StoredBattle = {
  id: string;
  status: BattleStatus;
  config: BattleConfig;
  meHandle: string;
  rivalHandle: string;
  createdAt: string;
  startedAt?: string;
  finishedAt?: string;
  result?: BattleResult;
};

export type EloChange = {
  handle: string;
  before: number;
  after: number;
  delta: number;
};

export type BattleResult = {
  battleId: string;
  winnerHandle: string;
  scores: {
    me: number;
    rival: number;
  };
  scorecard: ScoreCriterion[];
  verdict: string;
  elo: {
    me: EloChange;
    rival: EloChange;
  };
  createdAt: string;
};

export type ReportRecord = {
  id: string;
  battleId?: string;
  target: string;
  reason: string;
  createdAt: string;
};

export type WebRtcSignalRecord = {
  id: string;
  battleId: string;
  senderRole: string;
  receiverRole: string;
  type: string;
  payload: unknown;
  createdAt: string;
  consumedAt?: string;
};

export type BootstrapResponse = {
  me: Rapper;
  rival: Rapper;
  modes: BattleMode[];
  beats: Beat[];
  ranking: RankingEntry[];
};

export type MatchmakingJoinResponse = {
  battle: StoredBattle;
  me: Rapper;
  rival: Rapper;
};

export type BattleRoomResponse = {
  battle: StoredBattle;
  me: Rapper;
  rival: Rapper;
};

export type FinishBattleResponse = {
  battle: StoredBattle;
  result: BattleResult;
  me: Rapper;
  rival: Rapper;
  ranking: RankingEntry[];
};
