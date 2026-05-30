"use client";

import { useEffect, useState } from "react";
import { BEATS, CRITERIA, ME, MODES, RANKING, RIVAL, SOON, STEPS, type BattleMode, type Rapper } from "@/lib/mock-data";
import type { GoToView } from "@/lib/view-state";
import { Avatar, CamPlaceholder, DiffDots, Eq, Icon, Logo, RankPill, SecHead, Stat, accentVar } from "@/components/ui";

function LandingNav({ go, onStart }: { go: GoToView; onStart: () => void }) {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const el = document.querySelector(".landing-scroll");
    if (!el) return;
    const fn = () => setSolid(el.scrollTop > 30);
    el.addEventListener("scroll", fn);
    return () => el.removeEventListener("scroll", fn);
  }, []);

  const links = ["Inicio", "Modalidades", "Cómo funciona", "Ranking", "Seguridad"];

  return (
    <div style={{ position: "sticky", top: 0, zIndex: 50, transition: "background .3s, border-color .3s", background: solid ? "rgba(7,7,14,0.82)" : "transparent", backdropFilter: solid ? "blur(14px)" : "none", borderBottom: "1px solid " + (solid ? "var(--line)" : "transparent") }}>
      <div className="wrap-wide row between center" style={{ height: 76 }}>
        <Logo size={24} />
        <div className="row center gap-32 landing-center-nav" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          {links.map((l, i) => (
            <a
              key={l}
              className={"navlink" + (i === 0 ? " active" : "")}
              onClick={() => {
                if (l === "Ranking") go("ranking");
                if (l === "Modalidades") document.getElementById("modos")?.scrollIntoView({ behavior: "smooth" });
                if (l === "Cómo funciona") document.getElementById("como")?.scrollIntoView({ behavior: "smooth" });
                if (l === "Seguridad") document.getElementById("seguridad")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {l}
            </a>
          ))}
        </div>
        <div className="row center gap-12">
          <a className="navlink landing-login">Iniciar sesión</a>
          <button className="btn btn-primary btn-sm" onClick={onStart}>
            <Icon name="bolt" size={15} /> Buscar batalla
          </button>
        </div>
      </div>
    </div>
  );
}

function FloatCard({ style, children, delay = 0 }: { style: React.CSSProperties; children: React.ReactNode; delay?: number }) {
  return (
    <div className="panel" style={{ position: "absolute", padding: 14, animation: `floaty 6s ease-in-out ${delay}s infinite`, ...style }}>
      {children}
    </div>
  );
}

function HeroVsCard({ mc, side, active }: { mc: Rapper; side: "l" | "r"; active?: boolean }) {
  return (
    <div className="media" style={{ position: "relative", aspectRatio: "3/4", flex: 1, border: "1px solid var(--line-2)", borderRadius: "var(--r)" }}>
      <CamPlaceholder tag={side === "l" ? "CAM · MC NOVA" : "CAM · MC SOMBRA"} />
      {active && <div style={{ position: "absolute", inset: 0, borderRadius: "var(--r)" }} className="active-frame" />}
      <div style={{ position: "absolute", left: 12, right: 12, top: 12, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span className={"badge " + (active ? "badge-accent" : "")}>{active ? "● Rapeando" : "Esperando"}</span>
        <span className="badge mono">{mc.elo}</span>
      </div>
      <div style={{ position: "absolute", left: 12, bottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
        <Avatar initials={mc.initials} size={30} ring={active} />
        <div className="anton" style={{ fontSize: 18, whiteSpace: "nowrap" }}>
          {mc.handle}
        </div>
      </div>
      <div style={{ position: "absolute", right: 12, bottom: 14 }}>
        <Eq bars={5} paused={!active} height={18} />
      </div>
    </div>
  );
}

function ModeCard({ m, onPlay }: { m: BattleMode; onPlay: () => void }) {
  const color = accentVar(m.accent);
  return (
    <div className="panel card-hover" style={{ padding: 26, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -30, top: -30, width: 140, height: 140, borderRadius: "50%", background: `radial-gradient(circle, color-mix(in srgb, ${color} 16%, transparent), transparent 70%)` }} />
      <div className="row between center" style={{ position: "relative" }}>
        <span className="badge" style={{ color, borderColor: `color-mix(in srgb, ${color} 45%, transparent)` }}>
          {m.format}
        </span>
        <span className="badge badge-accent">{m.tag}</span>
      </div>
      <h3 className="display" style={{ fontSize: "clamp(28px,3vw,40px)", fontWeight: 400, marginTop: 18 }}>
        {m.name}
      </h3>
      <p className="dim" style={{ fontSize: 14, marginTop: 10, lineHeight: 1.55, minHeight: 44 }}>
        {m.desc}
      </p>
      <div className="row between center" style={{ marginTop: 18, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
        <div className="row gap-24">
          <div>
            <div className="mono" style={{ fontSize: 9, color: "var(--text-mute)", letterSpacing: ".14em" }}>
              DURACIÓN
            </div>
            <div className="readout" style={{ fontSize: 15, marginTop: 3 }}>
              {m.dur}
            </div>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 9, color: "var(--text-mute)", letterSpacing: ".14em" }}>
              DIFICULTAD
            </div>
            <div style={{ marginTop: 6 }}>
              <DiffDots level={m.diffLvl} />
            </div>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 9, color: "var(--text-mute)", letterSpacing: ".14em" }}>
              NIVEL
            </div>
            <div className="readout" style={{ fontSize: 15, marginTop: 3 }}>
              {m.rec}
            </div>
          </div>
        </div>
        <button className="btn btn-sm btn-primary" onClick={onPlay}>
          <Icon name="play" size={13} /> Jugar
        </button>
      </div>
    </div>
  );
}

export function Landing({ go, onStart }: { go: GoToView; onStart: () => void }) {
  return (
    <div className="landing-scroll app-scroll" style={{ height: "100%" }}>
      <LandingNav go={go} onStart={onStart} />

      <section style={{ position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(60% 50% at 22% 8%, color-mix(in srgb,var(--accent) 22%, transparent), transparent 60%), radial-gradient(55% 45% at 82% 12%, color-mix(in srgb,var(--violet) 20%, transparent), transparent 60%)", pointerEvents: "none" }} />
        <div className="wrap-wide" style={{ position: "relative", paddingTop: "clamp(40px,7vh,90px)", paddingBottom: 60 }}>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.05fr) minmax(0,0.95fr)", gap: 48, alignItems: "center" }} className="hero-grid">
            <div className="anim-fade">
              <div className="row center gap-10" style={{ marginBottom: 22 }}>
                <span className="badge badge-accent">
                  <Icon name="dot" size={10} /> EN VIVO
                </span>
                <span className="tape">Batallas de freestyle · Jurado IA</span>
              </div>
              <h1 className="display glow-text" style={{ fontSize: "clamp(46px, 7vw, 104px)", fontWeight: 400 }}>
                Entrá.
                <br />
                Improvisá.
                <br />
                <span className="accent">Ganá por barras.</span>
              </h1>
              <p className="dim" style={{ fontSize: "clamp(15px,1.4vw,18px)", maxWidth: 520, marginTop: 24, lineHeight: 1.6 }}>
                La plataforma de batallas de rap online donde competís contra rivales reales, rapeás sobre bases en vivo y una IA define el ganador.
              </p>
              <div className="row gap-12" style={{ marginTop: 32, flexWrap: "wrap" }}>
                <button className="btn btn-primary btn-lg" onClick={onStart}>
                  <Icon name="bolt" size={18} /> Buscar batalla
                </button>
                <button className="btn btn-lg" onClick={() => document.getElementById("modos")?.scrollIntoView({ behavior: "smooth" })}>
                  Ver modalidades
                </button>
              </div>
              <div className="row gap-24" style={{ marginTop: 40 }}>
                <Stat label="MCs activos" value="2.4K" />
                <div style={{ width: 1, background: "var(--line)" }} />
                <Stat label="Batallas hoy" value="861" />
                <div style={{ width: 1, background: "var(--line)" }} />
                <Stat label="Veredicto IA" value="< 4s" />
              </div>
            </div>

            <div style={{ position: "relative" }} className="anim-pop">
              <div className="row gap-16 center" style={{ alignItems: "stretch" }}>
                <HeroVsCard mc={ME} side="l" active />
                <HeroVsCard mc={RIVAL} side="r" />
              </div>
              <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", zIndex: 5 }}>
                <div className="anton glow-text" style={{ fontSize: "clamp(44px,5vw,72px)", color: "var(--text)", WebkitTextStroke: "1px var(--accent)", padding: "0 6px", background: "var(--bg)", borderRadius: 8 }}>
                  VS
                </div>
              </div>
              <FloatCard delay={0} style={{ left: -28, top: 30, width: 150 }}>
                <div className="mono" style={{ fontSize: 9, letterSpacing: ".14em", color: "var(--text-mute)" }}>
                  BEAT ACTIVO
                </div>
                <div className="anton" style={{ fontSize: 14, marginTop: 6 }}>
                  {BEATS[0].name}
                </div>
                <div className="row between center" style={{ marginTop: 8 }}>
                  <span className="badge mono">{BEATS[0].bpm} BPM</span>
                  <Eq bars={5} height={16} />
                </div>
              </FloatCard>
              <FloatCard delay={1.5} style={{ right: -26, bottom: 70, width: 168 }}>
                <div className="row between center">
                  <div className="mono" style={{ fontSize: 9, letterSpacing: ".14em", color: "var(--text-mute)" }}>
                    JURADO IA
                  </div>
                  <Icon name="brain" size={13} style={{ color: "var(--cyan)" }} />
                </div>
                {[
                  ["Rima", 88, "var(--accent)"],
                  ["Flow", 82, "var(--cyan)"],
                  ["Respuesta", 87, "var(--violet)"]
                ].map(([label, value, color]) => (
                  <div key={label as string} style={{ marginTop: 8 }}>
                    <div className="row between" style={{ fontSize: 10, color: "var(--text-dim)", marginBottom: 3 }}>
                      <span>{label}</span>
                      <span className="mono">{value}</span>
                    </div>
                    <div style={{ height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 4 }}>
                      <div style={{ width: `${value}%`, height: "100%", background: color as string, borderRadius: 4 }} />
                    </div>
                  </div>
                ))}
              </FloatCard>
              <FloatCard delay={0.8} style={{ left: "50%", bottom: -34, transform: "translateX(-50%)", width: 132, textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 9, letterSpacing: ".14em", color: "var(--text-mute)" }}>
                  TU TURNO
                </div>
                <div className="readout glow-text" style={{ fontSize: 30, fontWeight: 700, color: "var(--accent)" }}>
                  00:45
                </div>
              </FloatCard>
            </div>
          </div>
        </div>

        <div className="marquee" style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", padding: "14px 0" }}>
          <div className="anton" style={{ fontSize: 26, color: "var(--text-mute)" }}>
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k}>
                {["NO HAY ESCENARIO PARA TIBIOS", "TU MINUTO EMPIEZA AHORA", "GANÁ POR BARRAS", "EL JURADO IA YA TIENE VEREDICTO"].map((t) => (
                  <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 56 }}>
                    {t}
                    <span className="accent" style={{ fontSize: 14 }}>
                      ◆
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="como" className="wrap-wide" style={{ padding: "90px 0" }}>
        <SecHead kicker="Cómo funciona" title={<>Del lobby al<br />veredicto en minutos</>} />
        <div className="steps-grid" style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 1, background: "var(--line)", border: "1px solid var(--line)", borderRadius: "var(--r)", overflow: "hidden" }}>
          {STEPS.map((s) => (
            <div key={s.n} className="card-hover" style={{ background: "var(--bg)", padding: "28px 22px", minHeight: 220, display: "flex", flexDirection: "column" }}>
              <div className="gothic accent" style={{ fontSize: 52, fontWeight: 700, lineHeight: 0.8 }}>
                {s.n}
              </div>
              <div className="anton" style={{ fontSize: 19, marginTop: 16, lineHeight: 1.05 }}>
                {s.t}
              </div>
              <div className="dim" style={{ fontSize: 13, marginTop: 10, lineHeight: 1.5 }}>
                {s.d}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="modos" className="wrap-wide" style={{ padding: "20px 0 90px" }}>
        <SecHead kicker="Modalidades MVP" title={<>Elegí tu<br />formato de guerra</>} right={<button className="btn btn-sm" onClick={onStart}>Ir al lobby <Icon name="arrow" size={15} /></button>} />
        <div className="modes-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16 }}>
          {MODES.map((m) => (
            <ModeCard key={m.id} m={m} onPlay={onStart} />
          ))}
        </div>
        <div style={{ marginTop: 28 }}>
          <div className="sec-label" style={{ marginBottom: 14 }}>
            Próximamente
          </div>
          <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
            {SOON.map((s) => (
              <span key={s} className="badge" style={{ padding: "8px 14px", opacity: 0.6 }}>
                <Icon name="lock" size={12} style={{ marginRight: 2 }} /> {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap-wide" style={{ padding: "0 0 90px" }}>
        <div className="panel" style={{ overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(50% 60% at 50% 0%, color-mix(in srgb,var(--accent) 14%, transparent), transparent 60%)" }} />
          <div style={{ position: "relative", padding: "clamp(28px,4vw,56px)" }}>
            <div className="row between center" style={{ flexWrap: "wrap", gap: 16, marginBottom: 30 }}>
              <div>
                <div style={{ marginBottom: 14 }}>
                  <span className="tape">La sala de batalla</span>
                </div>
                <h2 className="display" style={{ fontSize: "clamp(30px,4vw,52px)", fontWeight: 500 }}>
                  El escenario digital
                </h2>
              </div>
              <button className="btn btn-primary" onClick={onStart}>
                <Icon name="play" size={15} /> Entrar a una batalla
              </button>
            </div>
            <div className="battle-preview" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 280px", gap: 14 }}>
              {[ME, RIVAL].map((mc, i) => (
                <div key={mc.handle} className="media" style={{ aspectRatio: "16/11", position: "relative", border: "1px solid var(--line-2)" }}>
                  <CamPlaceholder tag={"CAM · " + mc.handle} />
                  {i === 0 && <div className="active-frame" style={{ position: "absolute", inset: 0, borderRadius: "var(--r)" }} />}
                  <div style={{ position: "absolute", left: 10, bottom: 10, display: "flex", gap: 8, alignItems: "center" }}>
                    <Avatar initials={mc.initials} size={26} ring={i === 0} />
                    <span className="anton" style={{ fontSize: 15 }}>
                      {mc.handle}
                    </span>
                  </div>
                  {i === 0 && <span className="badge badge-accent" style={{ position: "absolute", left: 10, top: 10 }}>● Tu turno</span>}
                </div>
              ))}
              <div className="panel-solid col" style={{ padding: 16, gap: 12 }}>
                <div className="row between center">
                  <span className="sec-label">Jurado IA</span>
                  <Icon name="brain" size={15} style={{ color: "var(--cyan)" }} />
                </div>
                {[
                  ["Rima", 88],
                  ["Flow", 82],
                  ["Creatividad", 85],
                  ["Respuesta", 87]
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <div className="row between" style={{ fontSize: 11, marginBottom: 4 }}>
                      <span className="dim">{label}</span>
                      <span className="mono">{value}</span>
                    </div>
                    <div style={{ height: 5, background: "rgba(255,255,255,0.08)", borderRadius: 4 }}>
                      <div style={{ width: `${value}%`, height: "100%", background: "var(--accent)", borderRadius: 4 }} />
                    </div>
                  </div>
                ))}
                <div className="mono" style={{ fontSize: 10, color: "var(--text-mute)", marginTop: "auto", lineHeight: 1.5 }}>
                  “Detectando respuesta al rival…”
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap-wide" style={{ padding: "0 0 90px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 40, alignItems: "center" }} className="ai-grid">
          <div>
            <div style={{ marginBottom: 16 }}>
              <span className="tape">El jurado no es una caja negra</span>
            </div>
            <h2 className="display" style={{ fontSize: "clamp(32px,4.4vw,58px)", fontWeight: 500 }}>
              La IA explica
              <br />
              por qué ganaste
            </h2>
            <p className="dim" style={{ marginTop: 20, fontSize: 16, lineHeight: 1.6, maxWidth: 460 }}>
              Transcribe tus rimas en vivo, mide ocho criterios y te muestra el desglose. No solo declara un ganador: justifica el veredicto.
            </p>
            <div className="panel" style={{ marginTop: 24, padding: 18 }}>
              <div className="row center gap-10">
                <Icon name="dot" size={12} style={{ color: "var(--cyan)" }} />
                <span className="mono" style={{ fontSize: 12, color: "var(--text-dim)" }}>
                  TRANSCRIPCIÓN IA · EN VIVO
                </span>
              </div>
              <div style={{ marginTop: 10, fontSize: 15, lineHeight: 1.5 }}>
                “Vengo con <span className="accent">fuego</span> en la voz, <span className="accent">sombra</span> en la esquina…”
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 1, background: "var(--line)", border: "1px solid var(--line)", borderRadius: "var(--r)", overflow: "hidden" }}>
            {CRITERIA.map((c, i) => (
              <div key={c.id} style={{ background: "var(--bg)", padding: "20px 18px" }}>
                <div className="gothic" style={{ fontSize: 34, fontWeight: 700, color: "var(--text-mute)" }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="anton" style={{ fontSize: 16, marginTop: 8 }}>
                  {c.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap-wide" style={{ padding: "0 0 90px" }}>
        <SecHead kicker="Liga global" title={<>Top MCs<br />de la arena</>} right={<button className="btn btn-sm" onClick={() => go("ranking")}>Ver ranking completo <Icon name="arrow" size={15} /></button>} />
        <div className="panel" style={{ overflow: "hidden" }}>
          {RANKING.slice(0, 5).map((r, i) => (
            <div key={r.handle} className="row between center" style={{ padding: "16px 22px", borderTop: i ? "1px solid var(--line)" : "none", background: r.me ? "color-mix(in srgb,var(--accent) 7%, transparent)" : "transparent" }}>
              <div className="row center gap-16">
                <span className="gothic" style={{ fontSize: 30, width: 34, fontWeight: 700, color: i < 3 ? "var(--accent)" : "var(--text-mute)" }}>
                  {String(r.pos).padStart(2, "0")}
                </span>
                <Avatar initials={r.initials} size={36} />
                <div>
                  <div className="anton" style={{ fontSize: 17, whiteSpace: "nowrap" }}>
                    {r.handle}
                  </div>
                  <RankPill rank={r.rank} small />
                </div>
              </div>
              <div className="row center gap-32 rank-stats">
                <Stat label="ELO" value={r.elo} />
                <Stat label="W/L" value={`${r.w}-${r.l}`} />
                <Stat label="Racha" value={(r.streak > 0 ? "+" : "") + r.streak} color={r.streak > 0 ? "var(--green)" : "var(--accent)"} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="seguridad" className="wrap-wide" style={{ padding: "0 0 90px" }}>
        <SecHead kicker="Seguridad y comunidad" title={<>Reglas claras,<br />escenario sano</>} />
        <div className="safety-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
          {[
            { ic: "flag", t: "Reportá en un toque", d: "Botón de reporte siempre visible dentro de la sala, sin interrumpir la batalla." },
            { ic: "exit", t: "Abandoná cuando quieras", d: "Salí de la sala en cualquier momento. El sistema registra abandonos." },
            { ic: "shield", t: "Moderación automática", d: "Detección básica de conducta y bloqueo de usuarios reportados." },
            { ic: "cam", t: "Consentimiento de cámara y mic", d: "Antes de entrar aceptás el uso de cámara, micrófono y la transcripción de la IA." },
            { ic: "lock", t: "Restricción de edad", d: "Acceso solo para mayores. Sin datos personales en pantalla." },
            { ic: "rules", t: "Reglas de comunidad", d: "No acoso, no amenazas, no discriminación, no desnudez. Respetá el formato." }
          ].map((s) => (
            <div key={s.t} className="panel card-hover" style={{ padding: 24 }}>
              <div className="iconbtn" style={{ cursor: "default", marginBottom: 16 }}>
                <Icon name={s.ic as "flag"} size={19} />
              </div>
              <div className="anton" style={{ fontSize: 19 }}>
                {s.t}
              </div>
              <div className="dim" style={{ fontSize: 13.5, marginTop: 8, lineHeight: 1.55 }}>
                {s.d}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap-wide" style={{ padding: "0 0 90px" }}>
        <div className="panel" style={{ position: "relative", overflow: "hidden", padding: "clamp(40px,7vw,90px)", textAlign: "center" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(60% 100% at 50% 120%, color-mix(in srgb,var(--accent) 26%, transparent), transparent 60%)" }} />
          <div style={{ position: "relative" }}>
            <h2 className="display glow-text" style={{ fontSize: "clamp(40px,7vw,92px)", fontWeight: 400 }}>
              ¿Listo para subir
              <br />
              al escenario?
            </h2>
            <p className="dim" style={{ marginTop: 18, fontSize: 17 }}>
              No hay escenario para tibios. Tu minuto empieza ahora.
            </p>
            <button className="btn btn-primary btn-lg" style={{ marginTop: 30 }} onClick={onStart}>
              <Icon name="bolt" size={18} /> Buscar batalla
            </button>
          </div>
        </div>
      </section>

      <footer className="wrap-wide row between center" style={{ padding: "30px 0 50px", borderTop: "1px solid var(--line)", flexWrap: "wrap", gap: 16 }}>
        <Logo size={20} />
        <div className="mono" style={{ fontSize: 11, color: "var(--text-mute)", letterSpacing: ".1em" }}>
          © 2026 RAPARENA AI · PROTOTIPO FUNCIONAL · NO HAY ESCENARIO PARA TIBIOS
        </div>
      </footer>
    </div>
  );
}
