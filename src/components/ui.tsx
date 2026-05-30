"use client";

import type { CSSProperties, ReactNode } from "react";
import { RANKS, type RankId } from "@/lib/mock-data";

const PATHS = {
  mic: '<path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10a7 7 0 0 1-14 0"/><path d="M12 17v4M8 21h8"/>',
  micoff: '<path d="M9 9v2a3 3 0 0 0 5.12 2.12M15 9.34V5a3 3 0 0 0-5.94-.6"/><path d="M19 10a7 7 0 0 1-1.4 4.2M5 10a7 7 0 0 0 10.5 6.05"/><path d="M12 17v4M8 21h8M2 2l20 20"/>',
  cam: '<rect x="2" y="6" width="14" height="12" rx="3"/><path d="M16 10l6-3v10l-6-3z"/>',
  camoff: '<path d="M16 16v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2M9.5 6H14a2 2 0 0 1 2 2v3.5l6-3v8"/><path d="M2 2l20 20"/>',
  flag: '<path d="M4 22V4M4 4h11l-1.5 3L15 10H4"/>',
  exit: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
  rules: '<path d="M4 4a2 2 0 0 1 2-2h12v18H6a2 2 0 0 0-2 2V4z"/><path d="M8 7h7M8 11h7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowup: '<path d="M7 17 17 7M9 7h8v8"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="M5 12l5 5L20 6"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 6.6 19l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 13.6H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8z"/>',
  signal: '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 20V4" stroke-linecap="round"/>',
  crown: '<path d="M3 18h18M4 18l-2-9 6 4 4-8 4 8 6-4-2 9z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V5z"/>',
  head: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="5" height="7" rx="2"/><rect x="17" y="13" width="5" height="7" rx="2"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  brain: '<path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 1 4 3 3 0 0 0 4 3 3 3 0 0 0 3-2V5a3 3 0 0 0-3-2zM15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-1 4 3 3 0 0 1-4 3 3 3 0 0 1-3-2"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
  dot: '<circle cx="12" cy="12" r="4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  vol: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a3 3 0 0 1 0 6M18.5 7a6 6 0 0 1 0 10"/>'
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 20,
  sw = 1.7,
  style,
  className
}: {
  name: IconName;
  size?: number;
  sw?: number;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      dangerouslySetInnerHTML={{ __html: PATHS[name] }}
    />
  );
}

export function rankInfo(id: RankId) {
  return RANKS[id] || { name: id, color: "#8A93A6" };
}

export function accentVar(accent: "accent" | "cyan" | "violet") {
  return { accent: "var(--accent)", cyan: "var(--cyan)", violet: "var(--violet)" }[accent];
}

export function Logo({ size = 26, onClick, tag = true }: { size?: number; onClick?: () => void; tag?: boolean }) {
  return (
    <div onClick={onClick} style={{ display: "flex", flexDirection: "column", cursor: onClick ? "pointer" : "default", lineHeight: 1 }}>
      <div className="gothic" style={{ fontSize: size, letterSpacing: ".02em" }}>
        Rap<span className="accent">Arena</span>
      </div>
      {tag && (
        <div className="mono" style={{ fontSize: size * 0.3, letterSpacing: ".34em", color: "var(--text-mute)", textTransform: "uppercase", marginTop: 3, marginLeft: 2 }}>
          AI Battle Judge
        </div>
      )}
    </div>
  );
}

export function Eq({ bars = 7, paused = false, color, height = 22 }: { bars?: number; paused?: boolean; color?: string; height?: number }) {
  return (
    <span className={"eq" + (paused ? " paused" : "")} style={{ height }}>
      {Array.from({ length: bars }).map((_, i) => (
        <i key={i} style={color ? { background: color, boxShadow: `0 0 8px ${color}` } : undefined} />
      ))}
    </span>
  );
}

export function DiffDots({ level = 2 }: { level?: 1 | 2 | 3 }) {
  return (
    <span style={{ display: "inline-flex", gap: 4 }}>
      {[1, 2, 3].map((i) => (
        <span key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: i <= level ? "var(--accent)" : "rgba(255,255,255,0.14)" }} />
      ))}
    </span>
  );
}

export function RankPill({ rank, small }: { rank: RankId; small?: boolean }) {
  const r = rankInfo(rank);
  return (
    <span className="rankpill" style={{ fontSize: small ? 10 : 11, color: r.color, borderColor: `color-mix(in srgb, ${r.color} 40%, transparent)` }}>
      <span className="gem" style={{ background: r.color }} />
      {r.name}
    </span>
  );
}

export function CamPlaceholder({ tag = "CÁMARA · SIN SEÑAL", children, style }: { tag?: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className="media-ph" style={style}>
      <div className="media-silhouette" />
      <div className="media-tag">{tag}</div>
      {children}
    </div>
  );
}

export function Avatar({
  initials,
  size = 44,
  color = "var(--accent)",
  ring = false
}: {
  initials: string;
  size?: number;
  color?: string;
  ring?: boolean;
}) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "linear-gradient(150deg, rgba(255,255,255,0.10), rgba(255,255,255,0.02))",
        border: "1px solid " + (ring ? color : "var(--line-2)"),
        boxShadow: ring ? `0 0 calc(16px*var(--glow)) ${color}` : "none",
        fontFamily: "var(--font-display)",
        fontSize: size * 0.4,
        color: "var(--text)",
        letterSpacing: ".02em"
      }}
    >
      {initials}
    </div>
  );
}

export function Stat({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="col" style={{ gap: 3 }}>
      <div className="readout" style={{ fontSize: 22, fontWeight: 700, color: color || "var(--text)" }}>
        {value}
      </div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--text-mute)" }}>
        {label}
      </div>
      {sub && <div style={{ fontSize: 11, color: "var(--text-dim)" }}>{sub}</div>}
    </div>
  );
}

export function SecHead({
  kicker,
  title,
  right,
  size = "clamp(34px, 5vw, 64px)"
}: {
  kicker?: string;
  title: ReactNode;
  right?: ReactNode;
  size?: string;
}) {
  return (
    <div className="row between" style={{ alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 34 }}>
      <div>
        {kicker && (
          <div style={{ marginBottom: 16 }}>
            <span className="tape">{kicker}</span>
          </div>
        )}
        <h2 className="display" style={{ fontSize: size, fontWeight: 500 }}>
          {title}
        </h2>
      </div>
      {right}
    </div>
  );
}

export function TimerRing({ value, total, size = 132, stroke = 8, warn = false, label }: { value: number; total: number; size?: number; stroke?: number; warn?: boolean; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / total));
  const col = warn ? "var(--yellow)" : "var(--accent)";
  const mm = String(Math.floor(value / 60)).padStart(2, "0");
  const ss = String(Math.floor(value % 60)).padStart(2, "0");

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg className="ring" width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={col}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset .95s linear, stroke .3s", filter: `drop-shadow(0 0 calc(8px*var(--glow)) ${col})` }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>
        <div>
          <div className="readout" style={{ fontSize: size * 0.27, fontWeight: 700, color: warn ? "var(--yellow)" : "var(--text)" }}>
            {mm}:{ss}
          </div>
          {label && (
            <div className="mono" style={{ fontSize: 9, letterSpacing: ".18em", color: "var(--text-mute)", textTransform: "uppercase", marginTop: 2 }}>
              {label}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
