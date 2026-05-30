import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import {
  BEATS,
  ME,
  MODES,
  RANKING,
  RIVAL,
  SCORECARD,
  VERDICT,
  type BattleConfig,
  type Beat,
  type RankingEntry,
  type Rapper
} from "@/lib/mock-data";
import type { BattleResult, ReportRecord, StoredBattle } from "@/lib/api-types";

type ProfileRow = {
  handle: string;
  initials: string;
  elo: number;
  rank: Rapper["rank"];
  wins: number;
  losses: number;
  streak: number;
  fav: string;
  region: string;
  is_me: 0 | 1;
  is_rival: 0 | 1;
};

type BattleRow = {
  id: string;
  status: StoredBattle["status"];
  mode_id: BattleConfig["modeId"];
  beat_name: string;
  beat_bpm: string;
  beat_style: string;
  me_handle: string;
  rival_handle: string;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
};

type ResultRow = {
  battle_id: string;
  winner_handle: string;
  me_score: number;
  rival_score: number;
  scorecard_json: string;
  verdict: string;
  elo_json: string;
  created_at: string;
};

type ReportRow = {
  id: string;
  battle_id: string | null;
  target: string;
  reason: string;
  created_at: string;
};

type SignalRow = {
  id: string;
  battle_id: string;
  sender_role: string;
  receiver_role: string;
  type: string;
  payload_json: string;
  created_at: string;
  consumed_at: string | null;
};

const dataDir = path.join(process.cwd(), ".data");
const dbPath = process.env.SQLITE_PATH ? path.resolve(process.cwd(), process.env.SQLITE_PATH) : path.join(dataDir, "rap-arena.sqlite");

let dbInstance: Database.Database | null = null;

function db() {
  if (!dbInstance) {
    mkdirSync(dataDir, { recursive: true });
    dbInstance = new Database(dbPath);
    dbInstance.pragma("journal_mode = WAL");
    dbInstance.pragma("foreign_keys = ON");
    ensureSchema(dbInstance);
    seedIfNeeded(dbInstance);
  }
  return dbInstance;
}

function ensureSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS rapper_profiles (
      handle TEXT PRIMARY KEY,
      initials TEXT NOT NULL,
      elo INTEGER NOT NULL,
      rank TEXT NOT NULL,
      wins INTEGER NOT NULL,
      losses INTEGER NOT NULL,
      streak INTEGER NOT NULL,
      fav TEXT NOT NULL,
      region TEXT NOT NULL,
      is_me INTEGER NOT NULL DEFAULT 0,
      is_rival INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS battles (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      mode_id TEXT NOT NULL,
      beat_name TEXT NOT NULL,
      beat_bpm TEXT NOT NULL,
      beat_style TEXT NOT NULL,
      me_handle TEXT NOT NULL,
      rival_handle TEXT NOT NULL,
      created_at TEXT NOT NULL,
      started_at TEXT,
      finished_at TEXT
    );

    CREATE TABLE IF NOT EXISTS battle_results (
      battle_id TEXT PRIMARY KEY,
      winner_handle TEXT NOT NULL,
      me_score INTEGER NOT NULL,
      rival_score INTEGER NOT NULL,
      scorecard_json TEXT NOT NULL,
      verdict TEXT NOT NULL,
      elo_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (battle_id) REFERENCES battles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      battle_id TEXT,
      target TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (battle_id) REFERENCES battles(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS webrtc_signals (
      id TEXT PRIMARY KEY,
      battle_id TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      receiver_role TEXT NOT NULL,
      type TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      consumed_at TEXT,
      FOREIGN KEY (battle_id) REFERENCES battles(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_webrtc_signals_receiver
      ON webrtc_signals (battle_id, receiver_role, created_at);
  `);
}

function seedIfNeeded(database: Database.Database) {
  const count = database.prepare("SELECT COUNT(*) as count FROM rapper_profiles").get() as { count: number };
  if (count.count > 0) return;

  const insert = database.prepare(`
    INSERT INTO rapper_profiles (
      handle, initials, elo, rank, wins, losses, streak, fav, region, is_me, is_rival
    ) VALUES (
      @handle, @initials, @elo, @rank, @wins, @losses, @streak, @fav, @region, @is_me, @is_rival
    )
  `);

  const seedProfiles = new Map<string, Rapper & { is_me?: 0 | 1; is_rival?: 0 | 1 }>();
  RANKING.forEach((entry) => {
    seedProfiles.set(entry.handle, {
      handle: entry.handle,
      initials: entry.initials,
      elo: entry.elo,
      rank: entry.rank,
      wins: entry.w,
      losses: entry.l,
      streak: entry.streak,
      fav: entry.handle === RIVAL.handle ? RIVAL.fav : entry.handle === ME.handle ? ME.fav : "Minuto libre",
      region: "LATAM",
      is_me: entry.me ? 1 : 0,
      is_rival: entry.handle === RIVAL.handle ? 1 : 0
    });
  });

  seedProfiles.set(ME.handle, { ...ME, is_me: 1, is_rival: 0 });
  seedProfiles.set(RIVAL.handle, { ...RIVAL, is_me: 0, is_rival: 1 });

  const trx = database.transaction(() => {
    Array.from(seedProfiles.values()).forEach((profile) => {
      insert.run({
        ...profile,
        is_me: profile.is_me ?? 0,
        is_rival: profile.is_rival ?? 0
      });
    });
  });

  trx();
}

function id(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function now() {
  return new Date().toISOString();
}

function rankFromElo(elo: number): Rapper["rank"] {
  if (elo >= 1700) return "legend";
  if (elo >= 1550) return "elite";
  if (elo >= 1400) return "pro";
  if (elo >= 1250) return "mc";
  if (elo >= 1050) return "underground";
  return "rookie";
}

function profileFromRow(row: ProfileRow): Rapper {
  return {
    handle: row.handle,
    initials: row.initials,
    elo: row.elo,
    rank: row.rank,
    wins: row.wins,
    losses: row.losses,
    streak: row.streak,
    fav: row.fav,
    region: row.region
  };
}

function getProfileByFlag(database: Database.Database, flag: "is_me" | "is_rival") {
  const row = database.prepare(`SELECT * FROM rapper_profiles WHERE ${flag} = 1 LIMIT 1`).get() as ProfileRow | undefined;
  if (!row) throw new Error(`Missing profile with ${flag}`);
  return profileFromRow(row);
}

function rankingFromDb(database: Database.Database): RankingEntry[] {
  const rows = database.prepare("SELECT * FROM rapper_profiles ORDER BY elo DESC").all() as ProfileRow[];
  return rows.map((row, index) => ({
    pos: index + 1,
    handle: row.handle,
    initials: row.initials,
    elo: row.elo,
    rank: row.rank,
    w: row.wins,
    l: row.losses,
    streak: row.streak,
    last: row.streak >= 0 ? "Victoria" : "Derrota",
    me: row.is_me === 1
  }));
}

function beatFromBattleRow(row: BattleRow): Beat {
  return {
    name: row.beat_name,
    bpm: row.beat_bpm === "—" ? "—" : Number(row.beat_bpm),
    style: row.beat_style
  };
}

function resultFromRow(row: ResultRow): BattleResult {
  return {
    battleId: row.battle_id,
    winnerHandle: row.winner_handle,
    scores: {
      me: row.me_score,
      rival: row.rival_score
    },
    scorecard: JSON.parse(row.scorecard_json),
    verdict: row.verdict,
    elo: JSON.parse(row.elo_json),
    createdAt: row.created_at
  };
}

function battleFromRow(database: Database.Database, row: BattleRow): StoredBattle {
  const result = database.prepare("SELECT * FROM battle_results WHERE battle_id = ?").get(row.id) as ResultRow | undefined;
  return {
    id: row.id,
    status: row.status,
    config: {
      modeId: row.mode_id,
      beat: beatFromBattleRow(row)
    },
    meHandle: row.me_handle,
    rivalHandle: row.rival_handle,
    createdAt: row.created_at,
    startedAt: row.started_at || undefined,
    finishedAt: row.finished_at || undefined,
    result: result ? resultFromRow(result) : undefined
  };
}

export async function getBootstrap() {
  const database = db();
  return {
    me: getProfileByFlag(database, "is_me"),
    rival: getProfileByFlag(database, "is_rival"),
    modes: MODES,
    beats: BEATS,
    ranking: rankingFromDb(database)
  };
}

export async function getBattle(battleId: string) {
  const database = db();
  const row = database.prepare("SELECT * FROM battles WHERE id = ?").get(battleId) as BattleRow | undefined;
  if (!row) return null;
  return {
    battle: battleFromRow(database, row),
    me: getProfileByFlag(database, "is_me"),
    rival: getProfileByFlag(database, "is_rival")
  };
}

export async function createMatch(config: BattleConfig) {
  const database = db();
  const me = getProfileByFlag(database, "is_me");
  const rival = getProfileByFlag(database, "is_rival");
  const selectedBeat = config.beat.bpm === "—" ? BEATS[Math.floor(Math.random() * BEATS.length)] : config.beat;
  const battleId = id("battle");
  const createdAt = now();

  database
    .prepare(
      `INSERT INTO battles (
        id, status, mode_id, beat_name, beat_bpm, beat_style, me_handle, rival_handle, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(battleId, "created", config.modeId, selectedBeat.name, String(selectedBeat.bpm), selectedBeat.style, me.handle, rival.handle, createdAt);

  const row = database.prepare("SELECT * FROM battles WHERE id = ?").get(battleId) as BattleRow;
  return { battle: battleFromRow(database, row), me, rival };
}

export async function startBattle(battleId: string) {
  const database = db();
  const row = database.prepare("SELECT * FROM battles WHERE id = ?").get(battleId) as BattleRow | undefined;
  if (!row) return null;

  if (row.status === "created") {
    database.prepare("UPDATE battles SET status = ?, started_at = ? WHERE id = ?").run("active", now(), battleId);
  }

  const updated = database.prepare("SELECT * FROM battles WHERE id = ?").get(battleId) as BattleRow;
  return battleFromRow(database, updated);
}

export async function finishBattle(battleId: string) {
  const database = db();
  const existingBattle = database.prepare("SELECT * FROM battles WHERE id = ?").get(battleId) as BattleRow | undefined;
  if (!existingBattle) return null;

  const existingResult = database.prepare("SELECT * FROM battle_results WHERE battle_id = ?").get(battleId) as ResultRow | undefined;
  if (existingResult) {
    return {
      battle: battleFromRow(database, existingBattle),
      result: resultFromRow(existingResult),
      me: getProfileByFlag(database, "is_me"),
      rival: getProfileByFlag(database, "is_rival"),
      ranking: rankingFromDb(database)
    };
  }

  const me = getProfileByFlag(database, "is_me");
  const rival = getProfileByFlag(database, "is_rival");
  const meBefore = me.elo;
  const rivalBefore = rival.elo;
  const meDelta = 18;
  const rivalDelta = -12;
  const meAfter = meBefore + meDelta;
  const rivalAfter = rivalBefore + rivalDelta;
  const finishedAt = now();

  const elo = {
    me: {
      handle: me.handle,
      before: meBefore,
      after: meAfter,
      delta: meDelta
    },
    rival: {
      handle: rival.handle,
      before: rivalBefore,
      after: rivalAfter,
      delta: rivalDelta
    }
  };

  const write = database.transaction(() => {
    database
      .prepare("UPDATE rapper_profiles SET elo = ?, wins = wins + 1, streak = CASE WHEN streak < 0 THEN 1 ELSE streak + 1 END, rank = ?, updated_at = ? WHERE is_me = 1")
      .run(meAfter, rankFromElo(meAfter), finishedAt);
    database
      .prepare("UPDATE rapper_profiles SET elo = ?, losses = losses + 1, streak = CASE WHEN streak > 0 THEN -1 ELSE streak - 1 END, rank = ?, updated_at = ? WHERE is_rival = 1")
      .run(rivalAfter, rankFromElo(rivalAfter), finishedAt);
    database.prepare("UPDATE battles SET status = ?, finished_at = ? WHERE id = ?").run("finished", finishedAt, battleId);
    database
      .prepare(
        `INSERT INTO battle_results (
          battle_id, winner_handle, me_score, rival_score, scorecard_json, verdict, elo_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(battleId, me.handle, 84, 77, JSON.stringify(SCORECARD), VERDICT, JSON.stringify(elo), finishedAt);
  });

  write();

  const battle = database.prepare("SELECT * FROM battles WHERE id = ?").get(battleId) as BattleRow;
  const result = database.prepare("SELECT * FROM battle_results WHERE battle_id = ?").get(battleId) as ResultRow;

  return {
    battle: battleFromRow(database, battle),
    result: resultFromRow(result),
    me: getProfileByFlag(database, "is_me"),
    rival: getProfileByFlag(database, "is_rival"),
    ranking: rankingFromDb(database)
  };
}

export async function createReport(input: { battleId?: string; target: string; reason: string }) {
  const database = db();
  const report: ReportRecord = {
    id: id("report"),
    battleId: input.battleId,
    target: input.target,
    reason: input.reason,
    createdAt: now()
  };

  database.prepare("INSERT INTO reports (id, battle_id, target, reason, created_at) VALUES (?, ?, ?, ?, ?)").run(report.id, report.battleId ?? null, report.target, report.reason, report.createdAt);
  return report;
}

export async function createSignal(input: { battleId: string; senderRole: string; receiverRole: string; type: string; payload: unknown }) {
  const database = db();
  const battle = database.prepare("SELECT id FROM battles WHERE id = ?").get(input.battleId) as { id: string } | undefined;
  if (!battle) return null;

  const signal = {
    id: id("signal"),
    battleId: input.battleId,
    senderRole: input.senderRole,
    receiverRole: input.receiverRole,
    type: input.type,
    payload: input.payload,
    createdAt: now()
  };

  database
    .prepare("INSERT INTO webrtc_signals (id, battle_id, sender_role, receiver_role, type, payload_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(signal.id, signal.battleId, signal.senderRole, signal.receiverRole, signal.type, JSON.stringify(signal.payload), signal.createdAt);

  return signal;
}

export async function getSignals(input: { battleId: string; receiverRole: string; after?: string | null }) {
  const database = db();
  const rows = input.after
    ? (database.prepare("SELECT * FROM webrtc_signals WHERE battle_id = ? AND receiver_role = ? AND created_at > ? ORDER BY created_at ASC").all(input.battleId, input.receiverRole, input.after) as SignalRow[])
    : (database.prepare("SELECT * FROM webrtc_signals WHERE battle_id = ? AND receiver_role = ? ORDER BY created_at ASC").all(input.battleId, input.receiverRole) as SignalRow[]);

  return rows.map((row) => ({
    id: row.id,
    battleId: row.battle_id,
    senderRole: row.sender_role,
    receiverRole: row.receiver_role,
    type: row.type,
    payload: JSON.parse(row.payload_json),
    createdAt: row.created_at,
    consumedAt: row.consumed_at || undefined
  }));
}
