"use client";

import { useState } from "react";
import { RANKING, type RankId, type RankingEntry } from "@/lib/mock-data";
import type { GoToView } from "@/lib/view-state";
import { Avatar, Icon, RankPill, Stat } from "@/components/ui";

export function Ranking({ go, onStart, ranking = RANKING }: { go: GoToView; onStart: () => void; ranking?: RankingEntry[] }) {
  const [filter, setFilter] = useState("Todas");
  const filters = ["Todas", "Minuto libre", "Easy Mode", "Hard Mode", "4x4"];
  const podium = ranking.slice(0, 3);

  return (
    <div className="app-scroll" style={{ height: "100%" }}>
      <div className="wrap-wide" style={{ padding: "clamp(22px,3vw,40px) 0 70px" }}>
        <div className="row between center" style={{ marginBottom: 28, flexWrap: "wrap", gap: 14 }}>
          <div>
            <div style={{ marginBottom: 14 }}>
              <span className="tape">Liga global · Temporada 1</span>
            </div>
            <h1 className="display" style={{ fontSize: "clamp(34px,5vw,64px)", fontWeight: 500 }}>
              Ranking de la arena
            </h1>
          </div>
          <button className="btn btn-primary" onClick={onStart}>
            <Icon name="bolt" size={15} /> Escalar posiciones
          </button>
        </div>

        <div className="row" style={{ gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
          {filters.map((f) => (
            <button key={f} className="btn btn-sm" onClick={() => setFilter(f)} style={{ borderColor: filter === f ? "var(--accent)" : "var(--line)", color: filter === f ? "var(--accent)" : "var(--text-dim)", background: filter === f ? "color-mix(in srgb,var(--accent) 8%, transparent)" : "transparent" }}>
              {f}
            </button>
          ))}
        </div>

        <div className="rank-podium" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 22 }}>
          {podium.map((r, i) => {
            const ord = [1, 0, 2][i];
            const colors = ["var(--accent)", "var(--yellow)", "var(--violet)"];
            return (
              <div key={r.handle} className="panel card-hover" style={{ padding: 24, order: ord, position: "relative", overflow: "hidden", borderColor: i === 0 ? "color-mix(in srgb,var(--yellow) 35%, transparent)" : "var(--line)" }}>
                <div style={{ position: "absolute", right: -20, top: -20, width: 110, height: 110, borderRadius: "50%", background: `radial-gradient(circle, color-mix(in srgb, ${i === 0 ? "var(--yellow)" : colors[i]} 16%, transparent), transparent 70%)` }} />
                <div className="row between center" style={{ position: "relative" }}>
                  <span className="gothic" style={{ fontSize: 56, fontWeight: 700, lineHeight: 0.8, color: i === 0 ? "var(--gold)" : "var(--text-mute)" }}>
                    0{r.pos}
                  </span>
                  {i === 0 && <Icon name="crown" size={26} style={{ color: "var(--yellow)" }} />}
                </div>
                <div className="row center gap-12" style={{ marginTop: 14, position: "relative" }}>
                  <Avatar initials={r.initials} size={48} ring={i === 0} color={i === 0 ? "var(--yellow)" : "var(--accent)"} />
                  <div>
                    <div className="anton" style={{ fontSize: 22, whiteSpace: "nowrap" }}>
                      {r.handle}
                    </div>
                    <RankPill rank={r.rank} small />
                  </div>
                </div>
                <div className="row between" style={{ marginTop: 18, position: "relative" }}>
                  <Stat label="ELO" value={r.elo} />
                  <Stat label="Win rate" value={Math.round((r.w / (r.w + r.l)) * 100) + "%"} />
                  <Stat label="Racha" value={(r.streak > 0 ? "+" : "") + r.streak} color={r.streak > 0 ? "var(--green)" : "var(--accent)"} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="panel" style={{ overflow: "hidden" }}>
          <div className="rank-row rank-head" style={{ display: "grid", gridTemplateColumns: "60px 1fr 90px 90px 80px 90px 110px", gap: 12, padding: "14px 22px", borderBottom: "1px solid var(--line)" }}>
            {["#", "MC", "ELO", "W/L", "Win %", "Racha", "Última"].map((h) => (
              <span key={h} className="mono" style={{ fontSize: 10, letterSpacing: ".14em", color: "var(--text-mute)", textTransform: "uppercase" }}>
                {h}
              </span>
            ))}
          </div>
          {ranking.map((r, i) => (
            <div key={r.handle} className="rank-row" style={{ display: "grid", gridTemplateColumns: "60px 1fr 90px 90px 80px 90px 110px", gap: 12, padding: "14px 22px", alignItems: "center", borderTop: i ? "1px solid var(--line)" : "none", background: r.me ? "color-mix(in srgb,var(--accent) 8%, transparent)" : "transparent" }}>
              <span className="gothic" style={{ fontSize: 30, fontWeight: 700, color: r.pos <= 3 ? "var(--accent)" : "var(--text-mute)" }}>
                {String(r.pos).padStart(2, "0")}
              </span>
              <div className="row center gap-12" style={{ minWidth: 0 }}>
                <Avatar initials={r.initials} size={36} ring={r.me} />
                <div style={{ minWidth: 0 }}>
                  <div className="anton" style={{ fontSize: 16, whiteSpace: "nowrap" }}>
                    {r.handle} {r.me && <span className="mono accent" style={{ fontSize: 10 }}>· vos</span>}
                  </div>
                  <RankPill rank={r.rank} small />
                </div>
              </div>
              <span className="readout" style={{ fontSize: 15 }}>{r.elo}</span>
              <span className="readout dim" style={{ fontSize: 14 }}>{r.w}-{r.l}</span>
              <span className="readout" style={{ fontSize: 14 }}>{Math.round((r.w / (r.w + r.l)) * 100)}%</span>
              <span className="readout" style={{ fontSize: 14, color: r.streak > 0 ? "var(--green)" : "var(--accent)" }}>{r.streak > 0 ? "+" : ""}{r.streak}</span>
              <span className="badge" style={{ color: r.last === "Victoria" ? "var(--green)" : "var(--accent)", borderColor: r.last === "Victoria" ? "color-mix(in srgb,var(--green) 35%, transparent)" : "color-mix(in srgb,var(--accent) 45%, transparent)" }}>{r.last}</span>
            </div>
          ))}
        </div>

        <div className="row center gap-10" style={{ marginTop: 22, flexWrap: "wrap", justifyContent: "center" }}>
          {(["rookie", "underground", "mc", "pro", "elite", "legend"] as RankId[]).map((rk, i) => (
            <span key={rk} className="row center gap-10">
              <RankPill rank={rk} small />
              {i < 5 && <Icon name="chevron" size={12} style={{ color: "var(--text-mute)" }} />}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
