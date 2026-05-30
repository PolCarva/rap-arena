"use client";

import { useEffect, useState } from "react";
import { SCORECARD, VERDICT, type Rapper } from "@/lib/mock-data";
import type { BattleResult } from "@/lib/api-types";
import { Avatar, Icon, RankPill } from "@/components/ui";

export function Result({
  me,
  rival,
  onRematch,
  onNewRival,
  onChangeMode,
  onLobby,
  result
}: {
  me: Rapper;
  rival: Rapper;
  result?: BattleResult | null;
  onRematch: () => void;
  onNewRival: () => void;
  onChangeMode: () => void;
  onLobby: () => void;
}) {
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReveal(true), 250);
    return () => window.clearTimeout(t);
  }, []);

  const scoreA = result?.scores.me ?? 84;
  const scoreB = result?.scores.rival ?? 77;
  const scorecard = result?.scorecard ?? SCORECARD;
  const verdict = result?.verdict ?? VERDICT;
  const eloA = result ? [result.elo.me.before, result.elo.me.after] : [me.elo, me.elo + 18];
  const eloB = result ? [result.elo.rival.before, result.elo.rival.after] : [rival.elo, rival.elo - 12];
  const deltaA = result?.elo.me.delta ?? 18;
  const deltaB = result?.elo.rival.delta ?? -12;

  return (
    <div className="app-scroll" style={{ height: "100%", position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(60% 50% at 50% 0%, color-mix(in srgb,var(--accent) 20%, transparent), transparent 60%)", pointerEvents: "none" }} />
      <div className="wrap" style={{ position: "relative", padding: "clamp(28px,4vw,56px) 0 70px" }}>
        <div className="col center" style={{ textAlign: "center", marginBottom: 40 }}>
          <div className="anim-fade" style={{ marginBottom: 18 }}>
            <span className="tape">El jurado IA ya tiene veredicto</span>
          </div>
          <div className="row center gap-12 anim-pop" style={{ marginBottom: 18 }}>
            <Icon name="trophy" size={26} style={{ color: "var(--accent)" }} />
            <span className="badge badge-accent" style={{ fontSize: 12 }}>
              Ganador
            </span>
          </div>
          <div className="col center" style={{ gap: 14 }}>
            <Avatar initials={me.initials} size={88} ring />
            <h1 className="gothic glow-text" style={{ fontSize: "clamp(54px,9vw,118px)", fontWeight: 700, whiteSpace: "nowrap", lineHeight: 1 }}>
              {me.handle}
            </h1>
          </div>
          <div className="anton accent" style={{ fontSize: "clamp(18px,2.4vw,28px)", marginTop: 16 }}>
            Victoria por barras
          </div>
        </div>

        <div className="panel" style={{ padding: "clamp(20px,3vw,32px)", marginBottom: 22 }}>
          <div className="result-score row center" style={{ justifyContent: "space-between", gap: 20 }}>
            <PlayerScore mc={me} score={scoreA} reveal={reveal} win />
            <div className="col center" style={{ flex: "0 0 auto" }}>
              <div className="gothic" style={{ fontSize: "clamp(30px,3.4vw,46px)", fontWeight: 700, color: "var(--text-mute)" }}>
                VS
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--text-mute)", marginTop: 6, letterSpacing: ".14em" }}>
                SCORE FINAL
              </div>
            </div>
            <PlayerScore mc={rival} score={scoreB} reveal={reveal} violet />
          </div>
        </div>

        <div className="result-cols" style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 22, alignItems: "start" }}>
          <div className="panel" style={{ padding: "clamp(18px,2.5vw,26px)" }}>
            <div className="row between center" style={{ marginBottom: 20 }}>
              <span className="sec-label">Desglose por criterio</span>
              <div className="row center gap-14">
                <span className="mono" style={{ fontSize: 10, color: "var(--accent)" }}>
                  ● {me.handle}
                </span>
                <span className="mono" style={{ fontSize: 10, color: "var(--violet)" }}>
                  ● {rival.handle}
                </span>
              </div>
            </div>
            <div className="col gap-16">
              {scorecard.map((c, i) => {
                const aw = c.a >= c.b;
                return (
                  <div key={c.id}>
                    <div className="row between center" style={{ marginBottom: 6 }}>
                      <span className="readout" style={{ fontSize: 14, color: "var(--accent)", width: 34 }}>
                        {c.a}
                      </span>
                      <span style={{ fontSize: 13, color: "var(--text-dim)", display: "flex", alignItems: "center", gap: 6 }}>
                        {c.label}
                        {aw ? <Icon name="check" size={12} style={{ color: "var(--accent)" }} /> : null}
                      </span>
                      <span className="readout" style={{ fontSize: 14, color: "var(--violet)", width: 34, textAlign: "right" }}>
                        {c.b}
                      </span>
                    </div>
                    <div className="row" style={{ gap: 4, alignItems: "center" }}>
                      <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 4, display: "flex", justifyContent: "flex-end", overflow: "hidden" }}>
                        <div style={{ width: (reveal ? c.a : 0) + "%", height: "100%", background: "var(--accent)", borderRadius: 4, transition: "width 1s cubic-bezier(.2,.8,.2,1) " + i * 0.05 + "s" }} />
                      </div>
                      <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ width: (reveal ? c.b : 0) + "%", height: "100%", background: "var(--violet)", borderRadius: 4, transition: "width 1s cubic-bezier(.2,.8,.2,1) " + i * 0.05 + "s" }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="col gap-22">
            <div className="note" style={{ padding: "26px 24px" }}>
              <div className="row center gap-10" style={{ marginBottom: 14 }}>
                <Icon name="brain" size={20} style={{ color: "#1a1208" }} />
                <div className="anton" style={{ fontSize: 20, color: "#1a1208" }}>
                  Veredicto IA
                </div>
              </div>
              <p style={{ fontSize: 15, lineHeight: 1.7, color: "#241a10", fontStyle: "italic" }}>“{verdict}”</p>
            </div>

            <div className="panel" style={{ padding: 24 }}>
              <div className="sec-label" style={{ marginBottom: 16 }}>
                ELO actualizado
              </div>
              <EloRow mc={me} from={eloA[0]} to={eloA[1]} delta={deltaA} reveal={reveal} />
              <hr className="hair" style={{ margin: "14px 0" }} />
              <EloRow mc={rival} from={eloB[0]} to={eloB[1]} delta={deltaB} reveal={reveal} />
              <div className="badge badge-green" style={{ marginTop: 18, width: "100%", justifyContent: "center", padding: 10 }}>
                <Icon name="arrowup" size={13} /> Seguís en Underground · faltan 34 ELO para MC
              </div>
            </div>
          </div>
        </div>

        <div className="result-actions" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginTop: 26 }}>
          <button className="btn btn-primary btn-lg" onClick={onRematch}>
            <Icon name="refresh" size={17} /> Pedir revancha
          </button>
          <button className="btn btn-lg" onClick={onNewRival}>
            <Icon name="search" size={16} /> Nuevo rival
          </button>
          <button className="btn btn-lg" onClick={onChangeMode}>
            <Icon name="settings" size={16} /> Cambiar modalidad
          </button>
          <button className="btn btn-lg btn-ghost" onClick={onLobby}>
            <Icon name="exit" size={16} /> Salir al lobby
          </button>
        </div>
        <div className="row center gap-12" style={{ marginTop: 14, justifyContent: "center" }}>
          <button className="btn btn-sm btn-ghost" style={{ opacity: 0.7 }}>
            <Icon name="vol" size={14} /> Guardar clip <span className="badge" style={{ fontSize: 9, padding: "2px 6px" }}>Pronto</span>
          </button>
          <button className="btn btn-sm btn-ghost" style={{ opacity: 0.7 }}>
            <Icon name="share" size={14} /> Compartir resultado <span className="badge" style={{ fontSize: 9, padding: "2px 6px" }}>Pronto</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function PlayerScore({ mc, score, reveal, win, violet }: { mc: Rapper; score: number; reveal: boolean; win?: boolean; violet?: boolean }) {
  const col = violet ? "var(--violet)" : "var(--accent)";
  return (
    <div className="col center" style={{ gap: 10, flex: 1, opacity: win ? 1 : 0.82 }}>
      <Avatar initials={mc.initials} size={56} ring={win} color={col} />
      <div className="anton" style={{ fontSize: "clamp(18px,2.2vw,24px)", whiteSpace: "nowrap" }}>
        {mc.handle}
      </div>
      {win ? (
        <span className="badge badge-accent" style={{ fontSize: 10 }}>
          <Icon name="trophy" size={11} /> Ganador
        </span>
      ) : (
        <RankPill rank={mc.rank} small />
      )}
      <div className="display" style={{ fontSize: "clamp(50px,7vw,84px)", fontWeight: 400, color: win ? "var(--text)" : "var(--text-dim)", transition: "opacity .5s", position: "relative" }}>
        <span style={{ color: win ? col : "inherit" }}>{reveal ? score : 0}</span>
      </div>
    </div>
  );
}

function EloRow({ mc, from, to, delta, reveal }: { mc: Rapper; from: number; to: number; delta: number; reveal: boolean }) {
  const up = delta > 0;
  return (
    <div className="row between center">
      <div className="row center gap-12">
        <Avatar initials={mc.initials} size={38} />
        <div className="anton" style={{ fontSize: 16 }}>
          {mc.handle}
        </div>
      </div>
      <div className="row center gap-10">
        <span className="readout dim" style={{ fontSize: 15 }}>
          {from}
        </span>
        <Icon name="arrow" size={14} style={{ color: "var(--text-mute)" }} />
        <span className="readout" style={{ fontSize: 18, fontWeight: 700 }}>
          {reveal ? to : from}
        </span>
        <span className="badge" style={{ color: up ? "var(--green)" : "var(--accent)", borderColor: up ? "color-mix(in srgb,var(--green) 40%, transparent)" : "var(--accent)" }}>
          {up ? "+" : ""}
          {delta}
        </span>
      </div>
    </div>
  );
}
