"use client";

import { useState } from "react";
import { BEATS, MODES, SOON, type BattleConfig, type Beat, type ModeId, type Rapper } from "@/lib/mock-data";
import type { GoToView, StartSearch } from "@/lib/view-state";
import { Avatar, CamPlaceholder, DiffDots, Eq, Icon, RankPill, Stat, accentVar } from "@/components/ui";

export function Lobby({
  me,
  onSearch,
  openRules,
  initialMode
}: {
  go: GoToView;
  me: Rapper;
  onSearch: StartSearch;
  openRules: () => void;
  initialMode: ModeId;
}) {
  const [mode, setMode] = useState<ModeId>(initialMode || "easy");
  const [beatMode, setBeatMode] = useState<"auto" | "manual">("auto");
  const [beatIdx, setBeatIdx] = useState(0);
  const [cam, setCam] = useState(true);
  const [mic, setMic] = useState(true);
  const [accepted, setAccepted] = useState(false);

  const selMode = MODES.find((m) => m.id === mode) || MODES[1];
  const winRate = Math.round((me.wins / (me.wins + me.losses)) * 100);
  const beat: Beat = beatMode === "auto" ? { name: "Aleatorio", bpm: "—", style: "Auto" } : BEATS[beatIdx];

  const start = () => {
    const config: BattleConfig = { modeId: mode, beat };
    onSearch(config);
  };

  return (
    <div className="app-scroll" style={{ height: "100%" }}>
      <div className="wrap-wide" style={{ padding: "clamp(22px,3vw,40px) 0 60px" }}>
        <div className="row between center" style={{ marginBottom: 26, flexWrap: "wrap", gap: 14 }}>
          <div>
            <div style={{ marginBottom: 14 }}>
              <span className="tape">Lobby</span>
            </div>
            <h1 className="display" style={{ fontSize: "clamp(34px,5vw,60px)", fontWeight: 500 }}>
              Prepará las barras
            </h1>
          </div>
          <span className="badge badge-green">
            <Icon name="dot" size={10} /> Online · {me.region}
          </span>
        </div>

        <div className="panel" style={{ padding: 20, marginBottom: 22 }}>
          <div className="lobby-profile" style={{ display: "grid", gridTemplateColumns: "auto 1px 1fr", gap: 22, alignItems: "center" }}>
            <div className="row center gap-16">
              <Avatar initials={me.initials} size={64} ring />
              <div>
                <div className="anton" style={{ fontSize: 26 }}>
                  {me.handle}
                </div>
                <div className="row center gap-10" style={{ marginTop: 6 }}>
                  <RankPill rank={me.rank} />
                  <span className="badge mono">{me.elo} ELO</span>
                </div>
              </div>
            </div>
            <div style={{ background: "var(--line)", alignSelf: "stretch" }} />
            <div className="lobby-stats row between" style={{ gap: 18, flexWrap: "wrap" }}>
              <Stat label="Victorias" value={me.wins} color="var(--green)" />
              <Stat label="Derrotas" value={me.losses} color="var(--accent)" />
              <Stat label="Win rate" value={winRate + "%"} />
              <Stat label="Racha" value={"+" + me.streak} color="var(--green)" />
              <Stat label="Modalidad fav" value={me.fav} />
            </div>
          </div>
        </div>

        <div className="lobby-grid" style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 22, alignItems: "start" }}>
          <div>
            <div className="sec-label" style={{ marginBottom: 14 }}>
              Elegí modalidad
            </div>
            <div className="lobby-modes" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }}>
              {MODES.map((m) => {
                const color = accentVar(m.accent);
                const selected = mode === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className="card-hover"
                    style={{
                      padding: 20,
                      borderRadius: "var(--r)",
                      cursor: "pointer",
                      position: "relative",
                      overflow: "hidden",
                      border: "1px solid " + (selected ? color : "var(--line)"),
                      background: selected ? `linear-gradient(180deg, color-mix(in srgb, ${color} 10%, transparent), transparent)` : "rgba(255,255,255,0.02)",
                      boxShadow: selected ? `0 0 calc(30px*var(--glow)) color-mix(in srgb, ${color} 22%, transparent)` : "none"
                    }}
                  >
                    <div className="row between center">
                      <span className="badge" style={{ color, borderColor: `color-mix(in srgb, ${color} 45%, transparent)` }}>
                        {m.format}
                      </span>
                      {selected && <Icon name="check" size={18} style={{ color }} />}
                    </div>
                    <h3 className="display" style={{ fontSize: 28, fontWeight: 400, marginTop: 14 }}>
                      {m.name}
                    </h3>
                    <p className="dim" style={{ fontSize: 13, marginTop: 8, lineHeight: 1.5, minHeight: 56 }}>
                      {m.desc}
                    </p>
                    <div className="row between center" style={{ marginTop: 12, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                      <span className="mono" style={{ fontSize: 11, color: "var(--text-dim)" }}>
                        <Icon name="clock" size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                        {m.dur}
                      </span>
                      <DiffDots level={m.diffLvl} />
                      <span className="mono" style={{ fontSize: 11, color: "var(--text-dim)" }}>
                        {m.rec}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sec-label" style={{ margin: "24px 0 12px" }}>
              Próximamente
            </div>
            <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
              {SOON.map((s) => (
                <span key={s} className="badge" style={{ padding: "7px 12px", opacity: 0.55 }}>
                  <Icon name="lock" size={11} /> {s}
                </span>
              ))}
            </div>
          </div>

          <div className="panel" style={{ padding: 20, position: "sticky", top: 12 }}>
            <div className="sec-label" style={{ marginBottom: 16 }}>
              Configuración previa
            </div>

            <div className="media" style={{ aspectRatio: "16/10", position: "relative", border: "1px solid var(--line-2)", marginBottom: 12 }}>
              {cam ? (
                <CamPlaceholder tag="VISTA PREVIA · TU CÁMARA" />
              ) : (
                <div className="col center" style={{ position: "absolute", inset: 0, justifyContent: "center", background: "var(--bg-2)", color: "var(--text-mute)", gap: 8 }}>
                  <Icon name="camoff" size={26} />
                  <span className="mono" style={{ fontSize: 11 }}>
                    CÁMARA APAGADA
                  </span>
                </div>
              )}
              {cam && (
                <span className="badge badge-green" style={{ position: "absolute", top: 10, left: 10 }}>
                  <Icon name="dot" size={9} /> Lista
                </span>
              )}
            </div>

            <div className="row between center" style={{ padding: "12px 14px", borderRadius: "var(--r-sm)", border: "1px solid var(--line)", marginBottom: 16 }}>
              <div className="row center gap-10">
                <Icon name={mic ? "mic" : "micoff"} size={17} style={{ color: mic ? "var(--green)" : "var(--text-mute)" }} />
                <span style={{ fontSize: 13 }}>Micrófono</span>
              </div>
              {mic ? <Eq bars={6} height={16} color="var(--green)" /> : <span className="mono dim" style={{ fontSize: 11 }}>SILENCIADO</span>}
            </div>

            <div className="row gap-10" style={{ marginBottom: 18 }}>
              <button className={"btn btn-sm btn-block " + (cam ? "" : "btn-ghost")} onClick={() => setCam(!cam)}>
                <Icon name={cam ? "cam" : "camoff"} size={14} /> {cam ? "Cámara on" : "Cámara off"}
              </button>
              <button className={"btn btn-sm btn-block " + (mic ? "" : "btn-ghost")} onClick={() => setMic(!mic)}>
                <Icon name={mic ? "mic" : "micoff"} size={14} /> {mic ? "Mic on" : "Mic off"}
              </button>
            </div>

            <div className="sec-label" style={{ marginBottom: 10 }}>
              Beat
            </div>
            <div className="row gap-8" style={{ marginBottom: 10 }}>
              {(["auto", "manual"] as const).map((b) => (
                <button key={b} onClick={() => setBeatMode(b)} className="btn btn-sm btn-block" style={{ borderColor: beatMode === b ? "var(--accent)" : "var(--line)", color: beatMode === b ? "var(--accent)" : "var(--text-dim)" }}>
                  {b === "auto" ? "Automático" : "Manual"}
                </button>
              ))}
            </div>
            {beatMode === "manual" && (
              <div className="col gap-6" style={{ marginBottom: 12 }}>
                {BEATS.map((b, i) => (
                  <button key={b.name} onClick={() => setBeatIdx(i)} className="row between center" style={{ padding: "10px 12px", borderRadius: "var(--r-sm)", border: "1px solid " + (beatIdx === i ? "var(--accent)" : "var(--line)"), background: beatIdx === i ? "color-mix(in srgb,var(--accent) 8%, transparent)" : "transparent", cursor: "pointer", color: "var(--text)" }}>
                    <div className="row center gap-10">
                      <Icon name="play" size={11} />
                      <span style={{ fontSize: 13 }}>{b.name}</span>
                    </div>
                    <span className="mono dim" style={{ fontSize: 11 }}>
                      {b.bpm} BPM
                    </span>
                  </button>
                ))}
              </div>
            )}
            {beatMode === "auto" && (
              <div className="row between center" style={{ padding: "12px 14px", borderRadius: "var(--r-sm)", border: "1px solid var(--line)", marginBottom: 12 }}>
                <span className="dim" style={{ fontSize: 13 }}>
                  El sistema elige por vos
                </span>
                <Eq bars={5} height={15} />
              </div>
            )}

            <div onClick={() => setAccepted(!accepted)} className="row center gap-12" style={{ padding: "12px 0", cursor: "pointer" }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, border: "1px solid " + (accepted ? "var(--accent)" : "var(--line-2)"), background: accepted ? "var(--accent)" : "transparent", display: "grid", placeItems: "center", flex: "0 0 auto" }}>
                {accepted && <Icon name="check" size={14} style={{ color: "#0A0A12" }} />}
              </span>
              <span style={{ fontSize: 12.5, color: "var(--text-dim)", lineHeight: 1.4 }}>
                Acepto usar cámara y micrófono y que la IA transcriba y evalúe mi participación.{" "}
                <a
                  onClick={(e) => {
                    e.stopPropagation();
                    openRules();
                  }}
                  style={{ color: "var(--accent)", cursor: "pointer" }}
                >
                  Ver reglas
                </a>
              </span>
            </div>

            <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 8 }} disabled={!accepted} onClick={start}>
              <Icon name="search" size={17} /> Buscar rival
            </button>
            <div className="row between center" style={{ marginTop: 12 }}>
              <span className="mono" style={{ fontSize: 10, color: "var(--text-mute)" }}>
                {selMode.name.toUpperCase()} · {beat.name.toUpperCase()}
              </span>
              <span className="mono" style={{ fontSize: 10, color: "var(--text-mute)" }}>
                ELO {me.elo - 50}-{me.elo + 50}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
