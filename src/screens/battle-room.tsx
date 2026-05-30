"use client";

import { useEffect, useRef, useState } from "react";
import { BEATS, CRITERIA, MODES, WORDS, type BattleConfig, type Criterion, type Rapper } from "@/lib/mock-data";
import { Avatar, CamPlaceholder, Eq, Icon, Logo, RankPill } from "@/components/ui";

const TURN_SECONDS = 45;
const TOTAL_TURNS = 4;

const BARS = {
  0: [
    "vengo con fuego en la voz y sombra en la esquina",
    "tu corona es de utilería, la mía pesa toneladas",
    "rimo en la calle sin red y el destino me firma",
    "espejo roto, te miro y no hay flow que te asista"
  ],
  1: [
    "la calle me crió, el ruido es mi sinfonía",
    "destino marcado, en el barrio soy profecía",
    "hielo en la mirada, trueno cuando improviso",
    "corona en la testa y tu verso sale sumiso"
  ]
};

const REACTIONS = ["¡OOOH!", "¡UFFF!", "¡FUEGO!", "¡BARS!", "¡TOMA!", "¡BUAH!", "¡NO!", "¡RIMA!"];
const AI_MSGS = ["Analizando rimas multisilábicas…", "Detectando respuesta al rival…", "Evaluando uso de consigna…", "Flow estable.", "Buena coherencia temática.", "Midiendo densidad de punchlines…"];

type Metric = Criterion & { a: number; b: number };
type Reaction = { id: number; text: string; x: number; y: number; rot: number };

export function BattleRoom({
  battleId,
  me,
  rival,
  config,
  onFinish,
  onLeave,
  openRules,
  openReport
}: {
  battleId?: string;
  me: Rapper;
  rival: Rapper;
  config: BattleConfig;
  onFinish: () => void;
  onLeave: () => void;
  openRules: () => void;
  openReport: (target: string) => void;
}) {
  const mode = MODES.find((m) => m.id === config.modeId) || MODES[1];
  const beat = config.beat && config.beat.bpm !== "—" ? config.beat : BEATS[0];
  const wordMode = mode.id === "easy" || mode.id === "hard";
  const wordInterval = mode.id === "hard" ? 5 : 10;

  const [phase, setPhase] = useState<"turn" | "change">("turn");
  const [active, setActive] = useState<0 | 1>(0);
  const [turn, setTurn] = useState(1);
  const [left, setLeft] = useState(TURN_SECONDS);
  const [elapsed, setElapsed] = useState(0);
  const [changeN, setChangeN] = useState(3);
  const [fast, setFast] = useState(true);
  const [curWord, setCurWord] = useState(WORDS[0]);
  const [nextIn, setNextIn] = useState(wordInterval);
  const [caption, setCaption] = useState("");
  const [lastCap, setLastCap] = useState("");
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [metrics, setMetrics] = useState<Metric[]>(() => CRITERIA.map((c) => ({ ...c, a: 12 + Math.random() * 8, b: 12 + Math.random() * 8 })));
  const [aiMsg, setAiMsg] = useState(AI_MSGS[0]);
  const [aiOpen, setAiOpen] = useState(false);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [beatPos, setBeatPos] = useState(18);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const wordClock = useRef(0);
  const wordIdx = useRef(1);
  const barIdx = useRef(0);
  const wIdx = useRef(0);
  const rid = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function openMedia() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaError("CÁMARA NO SOPORTADA");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        setLocalStream(stream);
        setMediaError(null);
      } catch {
        setMediaError("PERMISO DE CÁMARA / MIC");
      }
    }

    openMedia();

    return () => {
      cancelled = true;
      setLocalStream((stream) => {
        stream?.getTracks().forEach((track) => track.stop());
        return null;
      });
    };
  }, []);

  useEffect(() => {
    if (!localStream) return;
    localStream.getVideoTracks().forEach((track) => {
      track.enabled = cam;
    });
    localStream.getAudioTracks().forEach((track) => {
      track.enabled = mic;
    });
  }, [localStream, cam, mic]);

  useEffect(() => {
    if (phase !== "turn") return;
    const id = window.setInterval(() => {
      setLeft((l) => (l <= 1 ? 0 : l - 1));
      setElapsed((e) => e + 1);
      setBeatPos((p) => (p + 3) % 100);
      if (wordMode) {
        wordClock.current += 1;
        setNextIn(Math.max(0, wordInterval - wordClock.current));
        if (wordClock.current >= wordInterval) {
          wordClock.current = 0;
          const next = WORDS[wordIdx.current % WORDS.length];
          wordIdx.current += 1;
          setCurWord(next);
          setNextIn(wordInterval);
        }
      }
      setMetrics((ms) => ms.map((m) => (active === 0 ? { ...m, a: Math.min(96, m.a + Math.random() * 3) } : { ...m, b: Math.min(96, m.b + Math.random() * 3) })));
    }, fast ? 300 : 1000);
    return () => window.clearInterval(id);
  }, [phase, fast, active, wordMode, wordInterval]);

  useEffect(() => {
    if (phase !== "turn") return;
    const id = window.setInterval(() => {
      const pool = BARS[active];
      const line = pool[barIdx.current % pool.length];
      const words = line.split(" ");
      if (wIdx.current < words.length) {
        setCaption(words.slice(0, wIdx.current + 1).join(" "));
        wIdx.current += 1;
      } else {
        setLastCap(line);
        if (Math.random() > 0.4) fireReaction();
        barIdx.current += 1;
        wIdx.current = 0;
        setCaption("");
      }
    }, fast ? 230 : 460);
    return () => window.clearInterval(id);
  }, [phase, active, fast]);

  useEffect(() => {
    if (phase === "turn" && left === 0) {
      if (turn >= TOTAL_TURNS) {
        const t = window.setTimeout(onFinish, 700);
        return () => window.clearTimeout(t);
      }
      setPhase("change");
      setChangeN(3);
    }
  }, [left, phase, turn, onFinish]);

  useEffect(() => {
    if (phase !== "change") return;
    if (changeN <= 0) {
      const t = window.setTimeout(() => {
        setActive((a) => (a === 0 ? 1 : 0));
        setTurn((x) => x + 1);
        setLeft(TURN_SECONDS);
        wordClock.current = 0;
        barIdx.current = 0;
        wIdx.current = 0;
        setCaption("");
        setLastCap("");
        setPhase("turn");
      }, 380);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setChangeN((n) => n - 1), fast ? 430 : 820);
    return () => window.clearTimeout(t);
  }, [phase, changeN, fast]);

  useEffect(() => {
    const id = window.setInterval(() => setAiMsg(AI_MSGS[Math.floor(Math.random() * AI_MSGS.length)]), fast ? 1500 : 3000);
    return () => window.clearInterval(id);
  }, [fast]);

  function fireReaction() {
    const text = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
    const onLeftSide = active === 0;
    const id = ++rid.current;
    const reaction = { id, text, x: onLeftSide ? 8 + Math.random() * 30 : 60 + Math.random() * 30, y: 16 + Math.random() * 32, rot: Math.random() * 16 - 8 };
    setReactions((rs) => [...rs, reaction]);
    window.setTimeout(() => setReactions((rs) => rs.filter((x) => x.id !== id)), 1500);
  }

  const meActive = phase === "turn" && active === 0;
  const rivalActive = phase === "turn" && active === 1;
  const warn = phase === "turn" && left <= 10;
  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <div className="stage" style={{ overflow: "hidden", background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr" }} className="battle-cams">
        <CameraHalf mc={me} you side="l" active={meActive} dim={rivalActive} mic={mic} cam={cam} localStream={localStream} mediaError={mediaError} />
        <CameraHalf mc={rival} side="r" active={rivalActive} dim={meActive} mic cam steel />
      </div>

      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: "linear-gradient(180deg, transparent, var(--line-2) 18%, var(--line-2) 82%, transparent)", transform: "translateX(-0.5px)", zIndex: 5 }} className="battle-seam" />
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", zIndex: 6, pointerEvents: "none" }}>
        <div className="gothic glow-text" style={{ fontSize: "clamp(40px,5vw,74px)", color: "var(--bone)" }}>
          VS
        </div>
      </div>

      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 20, background: "linear-gradient(180deg, rgba(0,0,0,0.82), rgba(0,0,0,0.32) 70%, transparent)", padding: "12px clamp(14px,2.5vw,26px) 30px" }}>
        <div className="row between center" style={{ gap: 14 }}>
          <div className="row center gap-14" style={{ minWidth: 0 }}>
            <Logo size={17} tag={false} />
            <div style={{ width: 1, height: 20, background: "var(--line-2)" }} />
            <div className="row center gap-8 battle-meta" style={{ minWidth: 0, overflow: "hidden" }}>
              <span className="tape flat" style={{ flex: "0 0 auto", fontSize: 10, padding: "4px 10px" }}>
                {mode.name}
              </span>
              <span className="badge mono" style={{ flex: "0 0 auto" }}>
                <Icon name="head" size={11} /> {beat.name}
              </span>
              <span className="badge mono" style={{ flex: "0 0 auto" }}>
                {beat.bpm} BPM
              </span>
              {battleId && (
                <span className="badge mono" style={{ flex: "0 0 auto" }}>
                  SALA {battleId.slice(-6).toUpperCase()}
                </span>
              )}
            </div>
          </div>
          <div className="row center gap-10" style={{ flex: "0 0 auto" }}>
            <div className="col" style={{ alignItems: "center" }}>
              <span className="readout" style={{ fontSize: 17, fontWeight: 700 }}>
                {mm}:{ss}
              </span>
              <span className="mono" style={{ fontSize: 8, letterSpacing: ".16em", color: "var(--text-mute)" }}>
                EN BATALLA
              </span>
            </div>
            <span className="badge badge-green" style={{ flex: "0 0 auto" }}>
              <Icon name="signal" size={11} /> Estable
            </span>
            <button className={"btn btn-sm " + (fast ? "btn-primary" : "btn-ghost")} onClick={() => setFast((f) => !f)} title="Velocidad demo">
              <Icon name={fast ? "bolt" : "clock"} size={12} /> {fast ? "Demo" : "Real"}
            </button>
            <button className={"btn btn-sm " + (aiOpen ? "btn-bone" : "btn-ghost")} onClick={() => setAiOpen((o) => !o)}>
              <Icon name="brain" size={12} /> Jurado IA
            </button>
            <button className="iconbtn" style={{ width: 38, height: 38 }} onClick={openRules} title="Reglas">
              <Icon name="rules" size={15} />
            </button>
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", top: 64, left: "50%", transform: "translateX(-50%)", zIndex: 21, textAlign: "center", pointerEvents: "none" }}>
        <div className="col center anim-fade" key={meActive ? "me" : rivalActive ? "rv" : "ch"} style={{ gap: 4 }}>
          <div className="readout glow-text" style={{ fontSize: "clamp(34px,4vw,54px)", fontWeight: 700, color: warn ? "var(--yellow)" : "var(--bone)", lineHeight: 1 }}>
            {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
          </div>
          <div className="tape" style={{ fontSize: 11, padding: "4px 14px", background: meActive ? "var(--accent)" : "var(--bone)", color: meActive ? "var(--bone)" : "#15110b" }}>
            {meActive ? "TU TURNO" : rivalActive ? "TURNO DEL RIVAL" : "CAMBIO"} · RONDA {turn}/{TOTAL_TURNS}
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none", overflow: "hidden" }}>
        {reactions.map((r) => (
          <div key={r.id} style={{ position: "absolute", left: r.x + "%", top: r.y + "%", transform: `rotate(${r.rot}deg)`, animation: "reactPop 1.5s cubic-bezier(.2,.8,.2,1) forwards" }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontStyle: "italic", textTransform: "uppercase", fontSize: "clamp(40px,6vw,86px)", color: "var(--accent-ink)", WebkitTextStroke: "1.5px rgba(0,0,0,0.55)", textShadow: "0 4px 14px rgba(0,0,0,0.7)" }}>
              {r.text}
            </div>
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 22, background: "linear-gradient(0deg, rgba(0,0,0,0.9), rgba(0,0,0,0.45) 55%, transparent)", padding: "clamp(40px,7vh,90px) clamp(14px,2.5vw,26px) 16px" }}>
        <div style={{ textAlign: "center", minHeight: 58, marginBottom: 22, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 5 }}>
          {lastCap && <div style={{ fontSize: "clamp(13px,1.5vw,17px)", color: "var(--text-dim)", fontStyle: "italic", opacity: 0.7 }} className="wrap-anywhere">{lastCap}</div>}
          <div className="row center gap-10" style={{ justifyContent: "center", maxWidth: 820 }}>
            <span className="badge mono" style={{ flex: "0 0 auto", borderColor: active === 0 ? "var(--accent)" : "var(--steel)", color: active === 0 ? "var(--accent-ink)" : "var(--steel)" }}>
              {active === 0 ? me.handle : rival.handle}
            </span>
            <div style={{ fontSize: "clamp(15px,1.8vw,21px)", color: "var(--text)", fontWeight: 500, lineHeight: 1.3 }} className="wrap-anywhere">
              {caption || <span className="dim" style={{ fontStyle: "italic", fontWeight: 400, fontSize: 15 }}>escuchando…</span>}
              <span style={{ opacity: 0.6 }}>{caption ? "▌" : ""}</span>
            </div>
          </div>
        </div>

        <div className="row between center" style={{ gap: 16, flexWrap: "wrap" }}>
          <div className="row center gap-10" style={{ flex: "0 0 auto" }}>
            <button className={"iconbtn " + (mic ? "" : "off")} onClick={() => setMic((m) => !m)} title="Micrófono">
              <Icon name={mic ? "mic" : "micoff"} size={17} />
            </button>
            <button className={"iconbtn " + (cam ? "" : "off")} onClick={() => setCam((c) => !c)} title="Cámara">
              <Icon name={cam ? "cam" : "camoff"} size={17} />
            </button>
            <button className="iconbtn danger" onClick={() => openReport(rival.handle)} title="Reportar">
              <Icon name="flag" size={16} />
            </button>
          </div>

          {wordMode ? (
            <div className="col center" style={{ flex: "1 1 auto", gap: 4 }}>
              <div className="mono" style={{ fontSize: 9, letterSpacing: ".2em", color: "var(--text-mute)" }}>
                METÉ ESTA PALABRA
              </div>
              <div key={curWord} className="anim-pop" style={{ fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".01em", fontSize: "clamp(34px,4.6vw,60px)", color: "var(--accent-ink)", textShadow: "0 3px 16px rgba(0,0,0,0.6)" }}>
                {curWord.toUpperCase()}
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--text-dim)" }}>
                próxima en {String(Math.max(0, nextIn)).padStart(2, "0")}s
              </div>
            </div>
          ) : (
            <div style={{ flex: "1 1 auto" }} />
          )}

          <div className="row center gap-12" style={{ flex: "0 0 auto" }}>
            <div className="col" style={{ alignItems: "flex-end", gap: 4 }}>
              <div className="row center gap-8">
                <span className="anton" style={{ fontSize: 14 }}>
                  {beat.name}
                </span>
                <Eq bars={4} height={14} />
              </div>
              <div style={{ width: 120, height: 3, background: "rgba(232,225,210,0.1)" }}>
                <div style={{ width: beatPos + "%", height: "100%", background: "var(--accent)", transition: "width .3s linear" }} />
              </div>
            </div>
            <button className="btn btn-sm" style={{ borderColor: "rgba(196,48,43,0.5)", color: "var(--accent-ink)" }} onClick={onLeave}>
              <Icon name="exit" size={14} /> Abandonar
            </button>
          </div>
        </div>
      </div>

      <AIDrawer open={aiOpen} onClose={() => setAiOpen(false)} metrics={metrics} aiMsg={aiMsg} me={me} rival={rival} />

      {phase === "change" && (
        <div style={{ position: "absolute", inset: 0, zIndex: 50, display: "grid", placeItems: "center", background: "rgba(0,0,0,0.5)" }}>
          <div className="col center anim-pop" style={{ textAlign: "center" }}>
            <div className="tape red" style={{ fontSize: 13, marginBottom: 16 }}>
              CAMBIO DE TURNO
            </div>
            <div key={changeN} className="gothic glow-text anim-pop" style={{ fontSize: "clamp(80px,13vw,170px)", color: "var(--bone)" }}>
              {changeN > 0 ? changeN : "¡YA!"}
            </div>
            <Eq bars={9} height={26} />
          </div>
        </div>
      )}
    </div>
  );
}

function LocalVideo({ stream }: { stream: MediaStream }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.srcObject = stream;
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: "scaleX(-1)",
        filter: "contrast(1.05) saturate(.75) brightness(.72)"
      }}
    />
  );
}

function CameraHalf({
  mc,
  active,
  dim,
  you,
  mic,
  cam,
  steel,
  side,
  localStream,
  mediaError
}: {
  mc: Rapper;
  active: boolean;
  dim: boolean;
  you?: boolean;
  mic: boolean;
  cam: boolean;
  steel?: boolean;
  side: "l" | "r";
  localStream?: MediaStream | null;
  mediaError?: string | null;
}) {
  const ring = steel ? "var(--steel)" : "var(--accent)";
  const showLocalVideo = you && cam && localStream;
  return (
    <div className={"media " + (dim ? "dim-frame" : "")} style={{ position: "relative", borderRadius: 0, overflow: "hidden", transition: "filter .4s", background: "#0A0908" }}>
      {showLocalVideo ? (
        <>
          <LocalVideo stream={showLocalVideo} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(75% 70% at 50% 30%, transparent, rgba(0,0,0,0.42)), linear-gradient(180deg, rgba(0,0,0,.20), rgba(0,0,0,.45))" }} />
        </>
      ) : cam ? (
        <CamPlaceholder tag={you && mediaError ? mediaError : "CAM · " + mc.handle} style={{ borderRadius: 0 }} />
      ) : (
        <div className="col center" style={{ position: "absolute", inset: 0, justifyContent: "center", color: "var(--text-mute)", gap: 8 }}>
          <Icon name="camoff" size={28} />
          <span className="mono" style={{ fontSize: 11 }}>CÁMARA APAGADA</span>
        </div>
      )}
      {active && <div className="active-frame" style={{ position: "absolute", inset: 0, borderColor: ring }} />}
      <div className="row center gap-10" style={{ position: "absolute", top: 118, zIndex: 4, left: side === "r" ? "auto" : 16, right: side === "r" ? 16 : "auto", flexDirection: side === "r" ? "row-reverse" : "row" }}>
        <Avatar initials={mc.initials} size={38} ring={active} color={ring} />
        <div style={{ textAlign: side === "r" ? "right" : "left" }}>
          <div className="anton" style={{ fontSize: 20, lineHeight: 1 }}>
            {mc.handle} {you && <span className="mono" style={{ fontSize: 10, color: "var(--accent-ink)" }}>(vos)</span>}
          </div>
          <div className="row center gap-6" style={{ marginTop: 4, justifyContent: side === "r" ? "flex-end" : "flex-start" }}>
            <RankPill rank={mc.rank} small />
            <span className="mono" style={{ fontSize: 10, color: "var(--text-dim)" }}>
              {mc.elo} ELO
            </span>
          </div>
        </div>
      </div>
      <div className="row center gap-10" style={{ position: "absolute", top: 170, zIndex: 4, left: side === "r" ? "auto" : 16, right: side === "r" ? 16 : "auto", flexDirection: side === "r" ? "row-reverse" : "row" }}>
        <span className="badge" style={active ? { color: ring, borderColor: ring } : {}}>
          {active ? "● Rapeando" : dim ? "Esperando" : "En sala"}
        </span>
        {!mic && (
          <span className="badge" style={{ color: "var(--accent-ink)", borderColor: "var(--accent)" }}>
            <Icon name="micoff" size={11} /> Mute
          </span>
        )}
        <Eq bars={6} paused={!active} height={18} color={active ? ring : undefined} />
      </div>
    </div>
  );
}

function AIDrawer({ open, onClose, metrics, aiMsg, me, rival }: { open: boolean; onClose: () => void; metrics: Metric[]; aiMsg: string; me: Rapper; rival: Rapper }) {
  return (
    <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "min(330px, 86vw)", zIndex: 40, transform: open ? "translateX(0)" : "translateX(105%)", transition: "transform .35s cubic-bezier(.3,.8,.3,1)", background: "rgba(12,11,10,0.94)", borderLeft: "1px solid var(--line-2)", backdropFilter: "blur(8px)", display: "flex", flexDirection: "column" }}>
      <div className="row between center" style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)", flex: "0 0 auto" }}>
        <div className="row center gap-10">
          <Icon name="brain" size={17} style={{ color: "var(--bone)" }} />
          <div className="anton" style={{ fontSize: 18 }}>Jurado IA</div>
        </div>
        <button className="iconbtn" style={{ width: 34, height: 34 }} onClick={onClose}>
          <Icon name="x" size={15} />
        </button>
      </div>
      <div style={{ padding: "10px 18px", borderBottom: "1px solid var(--line)", flex: "0 0 auto" }}>
        <div className="row center gap-8">
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)", animation: "floaty 1.4s ease-in-out infinite" }} />
          <span className="mono" style={{ fontSize: 11, color: "var(--text-dim)" }}>
            {aiMsg}
          </span>
        </div>
      </div>
      <div className="app-scroll" style={{ flex: 1, padding: "14px 18px", minHeight: 0 }}>
        <div className="row between" style={{ marginBottom: 12 }}>
          <span className="mono" style={{ fontSize: 10, color: "var(--accent-ink)" }}>● {me.handle}</span>
          <span className="mono" style={{ fontSize: 10, color: "var(--steel)" }}>{rival.handle} ●</span>
        </div>
        <div className="col gap-11" style={{ gap: 11 }}>
          {metrics.map((m) => (
            <div key={m.id}>
              <div className="row between" style={{ fontSize: 11.5, marginBottom: 5 }}>
                <span className="readout" style={{ color: "var(--accent-ink)" }}>{Math.round(m.a)}</span>
                <span className="dim" style={{ fontSize: 11 }}>{m.label}</span>
                <span className="readout" style={{ color: "var(--steel)" }}>{Math.round(m.b)}</span>
              </div>
              <div className="row" style={{ gap: 4 }}>
                <div style={{ flex: 1, height: 4, background: "rgba(232,225,210,0.07)", display: "flex", justifyContent: "flex-end", overflow: "hidden" }}>
                  <div style={{ width: m.a + "%", height: "100%", background: "var(--accent)", transition: "width .5s" }} />
                </div>
                <div style={{ flex: 1, height: 4, background: "rgba(232,225,210,0.07)", overflow: "hidden" }}>
                  <div style={{ width: m.b + "%", height: "100%", background: "var(--steel)", transition: "width .5s" }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="badge badge-yellow" style={{ marginTop: 16, width: "100%", justifyContent: "center", padding: 8 }}>
          <Icon name="lock" size={11} /> Ganador oculto hasta el final
        </div>
      </div>
    </div>
  );
}
