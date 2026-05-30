"use client";

import { useEffect, useState } from "react";
import { MODES, type BattleConfig, type Rapper } from "@/lib/mock-data";
import { Avatar, CamPlaceholder, Icon, RankPill } from "@/components/ui";

export function Matchmaking({
  me,
  rival,
  config,
  onReady,
  onCancel,
  onChangeMode
}: {
  me: Rapper;
  rival: Rapper;
  config: BattleConfig;
  onReady: () => void;
  onCancel: () => void;
  onChangeMode: () => void;
}) {
  const mode = MODES.find((m) => m.id === config.modeId) || MODES[1];
  const [phase, setPhase] = useState<"searching" | "found" | "countdown">("searching");
  const [elapsed, setElapsed] = useState(0);
  const [count, setCount] = useState(3);

  useEffect(() => {
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    const found = window.setTimeout(() => setPhase("found"), 4200);
    return () => {
      window.clearInterval(t);
      window.clearTimeout(found);
    };
  }, []);

  useEffect(() => {
    if (phase === "found") {
      const t = window.setTimeout(() => setPhase("countdown"), 1900);
      return () => window.clearTimeout(t);
    }
    if (phase === "countdown") {
      if (count <= 0) {
        const t = window.setTimeout(onReady, 600);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => setCount((c) => c - 1), 850);
      return () => window.clearTimeout(t);
    }
  }, [phase, count, onReady]);

  const color = { accent: "var(--accent)", cyan: "var(--cyan)", violet: "var(--violet)" }[mode.accent];

  return (
    <div className="stage" style={{ display: "grid", placeItems: "center", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(50% 50% at 50% 40%, color-mix(in srgb, ${color} 16%, transparent), transparent 70%)`, pointerEvents: "none" }} />

      {phase === "searching" && (
        <div className="col center anim-fade" style={{ textAlign: "center", position: "relative", width: "min(620px,92vw)" }}>
          <div style={{ position: "relative", width: 240, height: 240, display: "grid", placeItems: "center", marginBottom: 30 }}>
            {[0, 1, 2].map((i) => (
              <span key={i} style={{ position: "absolute", width: 120, height: 120, borderRadius: "50%", border: `1px solid ${color}`, animation: `radar 2.6s ease-out ${i * 0.85}s infinite` }} />
            ))}
            <span style={{ position: "absolute", width: 240, height: 240, borderRadius: "50%", border: "1px solid var(--line)" }} />
            <span style={{ position: "absolute", width: 160, height: 160, borderRadius: "50%", border: "1px solid var(--line)" }} />
            <div style={{ position: "absolute", width: 240, height: 240, borderRadius: "50%", background: `conic-gradient(from 0deg, transparent 0deg, color-mix(in srgb,${color} 30%, transparent) 50deg, transparent 70deg)`, animation: "spin 2.4s linear infinite" }} />
            <Avatar initials={me.initials} size={76} ring />
          </div>

          <div className="eyebrow" style={{ marginBottom: 14 }}>
            Matchmaking · {String(Math.floor(elapsed / 60)).padStart(2, "0")}:{String(elapsed % 60).padStart(2, "0")}
          </div>
          <h1 className="display glow-text" style={{ fontSize: "clamp(32px,5vw,58px)", fontWeight: 400 }}>
            Buscando rival
            <br />
            de tu nivel…
          </h1>

          <div className="panel row" style={{ marginTop: 30, padding: 4, borderRadius: 100, gap: 4, flexWrap: "wrap", justifyContent: "center" }}>
            {[
              ["Modalidad", mode.name],
              ["ELO", `${me.elo - 50}-${me.elo + 50}`],
              ["Beat", config.beat.name],
              ["Región", me.region]
            ].map(([label, value]) => (
              <div key={label} className="col center" style={{ padding: "10px 18px", borderRadius: 100 }}>
                <span className="mono" style={{ fontSize: 9, letterSpacing: ".14em", color: "var(--text-mute)" }}>
                  {label.toUpperCase()}
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, marginTop: 3 }}>{value}</span>
              </div>
            ))}
          </div>

          <div className="row center gap-12" style={{ marginTop: 26 }}>
            <div className="media" style={{ width: 132, aspectRatio: "16/11", border: "1px solid var(--line-2)", position: "relative" }}>
              <CamPlaceholder tag="TU CÁMARA" />
              <span className="badge badge-green" style={{ position: "absolute", top: 6, left: 6, fontSize: 9, padding: "3px 6px" }}>
                ● Lista
              </span>
            </div>
            <div className="col gap-8" style={{ alignItems: "flex-start" }}>
              <span className="badge badge-green">
                <Icon name="cam" size={12} /> Cámara lista
              </span>
              <span className="badge badge-green">
                <Icon name="mic" size={12} /> Mic activo
              </span>
            </div>
          </div>

          <div className="row center gap-12" style={{ marginTop: 30, flexWrap: "wrap", justifyContent: "center" }}>
            <button className="btn" onClick={onCancel}>
              <Icon name="x" size={15} /> Cancelar búsqueda
            </button>
            <button className="btn btn-ghost" onClick={onChangeMode}>
              <Icon name="settings" size={15} /> Cambiar modalidad
            </button>
          </div>
        </div>
      )}

      {(phase === "found" || phase === "countdown") && (
        <div className="col center anim-pop" style={{ textAlign: "center", position: "relative", width: "min(880px,94vw)" }}>
          <div style={{ marginBottom: 22 }}>
            <span className="tape red">Rival encontrado</span>
          </div>
          <div className="row center" style={{ gap: "clamp(16px,4vw,56px)" }}>
            <div className="col center anim-fade" style={{ gap: 12 }}>
              <Avatar initials={me.initials} size={96} ring />
              <div className="anton" style={{ fontSize: "clamp(22px,3vw,34px)" }}>
                {me.handle}
              </div>
              <RankPill rank={me.rank} />
            </div>
            <div className="anton glow-text" style={{ fontSize: "clamp(48px,9vw,120px)", color: "var(--text)", WebkitTextStroke: "2px var(--accent)" }}>
              VS
            </div>
            <div className="col center anim-fade" style={{ gap: 12, animationDelay: ".15s" }}>
              <Avatar initials={rival.initials} size={96} ring color="var(--violet)" />
              <div className="anton" style={{ fontSize: "clamp(22px,3vw,34px)" }}>
                {rival.handle}
              </div>
              <RankPill rank={rival.rank} />
            </div>
          </div>

          {phase === "found" && (
            <div className="row center gap-10" style={{ marginTop: 34, justifyContent: "center", flexWrap: "wrap" }}>
              <span className="badge">{mode.name}</span>
              <span className="badge mono">{config.beat.name}</span>
              <span className="badge mono">{me.region}</span>
            </div>
          )}
          {phase === "countdown" && (
            <div style={{ marginTop: 30 }}>
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                La batalla empieza en
              </div>
              <div key={count} className="display glow-text anim-pop" style={{ fontSize: "clamp(70px,12vw,150px)", fontWeight: 400, color: "var(--accent)" }}>
                {count > 0 ? count : "¡YA!"}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
