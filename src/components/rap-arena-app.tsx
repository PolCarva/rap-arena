"use client";

import { useCallback, useEffect, useState } from "react";
import { AppHeader, ReportModal, RulesModal } from "@/components/app-chrome";
import { BattleRoom } from "@/screens/battle-room";
import { Landing } from "@/screens/landing";
import { Lobby } from "@/screens/lobby";
import { Matchmaking } from "@/screens/matchmaking";
import { Ranking } from "@/screens/ranking";
import { Result } from "@/screens/result";
import { BEATS, ME, RANKING, RIVAL, type BattleConfig, type RankingEntry, type Rapper } from "@/lib/mock-data";
import type { BattleResult, BootstrapResponse, FinishBattleResponse, MatchmakingJoinResponse, StoredBattle } from "@/lib/api-types";
import type { View } from "@/lib/view-state";

export function RapArenaApp() {
  const [view, setView] = useState<View>("landing");
  const [me, setMe] = useState<Rapper>(ME);
  const [rival, setRival] = useState<Rapper>(RIVAL);
  const [ranking, setRanking] = useState<RankingEntry[]>(RANKING);
  const [config, setConfig] = useState<BattleConfig>({ modeId: "easy", beat: BEATS[0] });
  const [currentBattle, setCurrentBattle] = useState<StoredBattle | null>(null);
  const [battleResult, setBattleResult] = useState<BattleResult | null>(null);
  const [rules, setRules] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    async function loadBootstrap() {
      try {
        const res = await fetch("/api/bootstrap", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to bootstrap Rap Arena");
        const data = (await res.json()) as BootstrapResponse;
        if (!alive) return;
        setMe(data.me);
        setRival(data.rival);
        setRanking(data.ranking);
      } catch (error) {
        console.error(error);
      }
    }
    loadBootstrap();
    return () => {
      alive = false;
    };
  }, []);

  const go = useCallback((next: View) => {
    setView(next);
    window.requestAnimationFrame(() => {
      const el = document.querySelector(".landing-scroll, .app-scroll");
      if (el) el.scrollTop = 0;
    });
  }, []);

  const startSearch = useCallback(
    async (nextConfig?: BattleConfig) => {
      const desiredConfig = nextConfig || config;
      setConfig(desiredConfig);
      setBattleResult(null);
      try {
        const res = await fetch("/api/matchmaking/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(desiredConfig)
        });
        if (!res.ok) throw new Error("No se pudo crear el matchmaking");
        const data = (await res.json()) as MatchmakingJoinResponse;
        setCurrentBattle(data.battle);
        setMe(data.me);
        setRival(data.rival);
        setConfig(data.battle.config);
      } catch (error) {
        console.error(error);
        setCurrentBattle(null);
      }
      go("matchmaking");
    },
    [config, go]
  );

  const readyBattle = useCallback(async () => {
    if (currentBattle) {
      try {
        await fetch(`/api/battles/${currentBattle.id}/start`, { method: "POST" });
      } catch (error) {
        console.error(error);
      }
    }
    go("battle");
  }, [currentBattle, go]);

  const finishBattle = useCallback(async () => {
    if (!currentBattle) {
      go("result");
      return;
    }

    try {
      const res = await fetch(`/api/battles/${currentBattle.id}/finish`, { method: "POST" });
      if (!res.ok) throw new Error("No se pudo cerrar la batalla");
      const data = (await res.json()) as FinishBattleResponse;
      setCurrentBattle(data.battle);
      setBattleResult(data.result);
      setMe(data.me);
      setRival(data.rival);
      setRanking(data.ranking);
    } catch (error) {
      console.error(error);
    }
    go("result");
  }, [currentBattle, go]);

  const submitReport = useCallback(
    async (reason: string) => {
      if (!report) return;
      try {
        await fetch("/api/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ battleId: currentBattle?.id, target: report, reason })
        });
      } catch (error) {
        console.error(error);
      }
    },
    [currentBattle?.id, report]
  );

  return (
    <main className="stage col" style={{ overflow: "hidden" }}>
      {(view === "lobby" || view === "ranking") && <AppHeader go={go} current={view} me={me} />}

      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
        {view === "landing" && <Landing go={go} onStart={() => go("lobby")} />}
        {view === "lobby" && <Lobby go={go} me={me} initialMode={config.modeId} onSearch={startSearch} openRules={() => setRules(true)} />}
        {view === "matchmaking" && <Matchmaking me={me} rival={rival} config={config} onReady={readyBattle} onCancel={() => go("lobby")} onChangeMode={() => go("lobby")} />}
        {view === "battle" && <BattleRoom battleId={currentBattle?.id} me={me} rival={rival} config={config} onFinish={finishBattle} onLeave={() => go("lobby")} openRules={() => setRules(true)} openReport={(target) => setReport(target)} />}
        {view === "result" && <Result me={me} rival={rival} result={battleResult} onRematch={() => startSearch(config)} onNewRival={() => startSearch(config)} onChangeMode={() => go("lobby")} onLobby={() => go("lobby")} />}
        {view === "ranking" && <Ranking go={go} onStart={() => go("lobby")} ranking={ranking} />}
      </div>

      <div className="fx-paper" />
      <div className="fx-vignette" />
      <div className="fx-grain" />

      {rules && <RulesModal onClose={() => setRules(false)} />}
      {report && <ReportModal target={report} onSubmit={submitReport} onClose={() => setReport(null)} />}
    </main>
  );
}
