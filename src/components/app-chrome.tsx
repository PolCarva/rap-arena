"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import type { GoToView, View } from "@/lib/view-state";
import type { Rapper } from "@/lib/mock-data";
import { Avatar, Icon, Logo } from "./ui";

export function AppHeader({ go, current, me }: { go: GoToView; current: View; me: Rapper }) {
  const items: { id: View; label: string }[] = [
    { id: "lobby", label: "Lobby" },
    { id: "ranking", label: "Ranking" }
  ];

  return (
    <div className="row between center" style={{ height: 68, padding: "0 clamp(18px,3vw,34px)", borderBottom: "1px solid var(--line)", background: "rgba(7,7,14,0.7)", backdropFilter: "blur(14px)", flex: "0 0 auto", zIndex: 30 }}>
      <div className="row center gap-32">
        <Logo size={22} tag={false} onClick={() => go("landing")} />
        <div className="row center gap-24 lobby-nav">
          {items.map((it) => (
            <a key={it.id} className={"navlink" + (current === it.id ? " active" : "")} onClick={() => go(it.id)}>
              {it.label}
            </a>
          ))}
        </div>
      </div>
      <div className="row center gap-14">
        <div className="row center gap-10" style={{ padding: "6px 6px 6px 14px", border: "1px solid var(--line)", borderRadius: 100 }}>
          <div className="col" style={{ alignItems: "flex-end", lineHeight: 1.15, whiteSpace: "nowrap" }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>{me.handle}</span>
            <span className="mono" style={{ fontSize: 10, color: "var(--accent-ink)" }}>
              {me.elo} ELO
            </span>
          </div>
          <Avatar initials={me.initials} size={36} />
        </div>
      </div>
    </div>
  );
}

function Modal({ children, onClose, width = 540, title, icon }: { children: ReactNode; onClose: () => void; width?: number; title: string; icon?: "rules" | "flag" | "check" }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, display: "grid", placeItems: "center", background: "rgba(4,4,10,0.7)", backdropFilter: "blur(6px)", padding: 20 }} onClick={onClose}>
      <div className="panel-solid anim-pop" style={{ width: `min(${width}px, 94vw)`, maxHeight: "88vh", overflow: "auto", border: "1px solid var(--line-2)" }} onClick={(e) => e.stopPropagation()}>
        <div className="row between center" style={{ padding: "18px 22px", borderBottom: "1px solid var(--line)", position: "sticky", top: 0, background: "var(--panel-2)", zIndex: 2 }}>
          <div className="row center gap-12">
            {icon && (
              <div className="iconbtn" style={{ width: 38, height: 38, cursor: "default" }}>
                <Icon name={icon} size={17} />
              </div>
            )}
            <div className="anton" style={{ fontSize: 20 }}>
              {title}
            </div>
          </div>
          <button className="iconbtn" style={{ width: 38, height: 38 }} onClick={onClose}>
            <Icon name="x" size={16} />
          </button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </div>
  );
}

const RULES = [
  ["No acoso", "Cero hostigamiento dentro o fuera del turno."],
  ["No amenazas reales", "El personaje queda en la barra, no en la vida real."],
  ["No discriminación", "Nada de odio por raza, género, orientación o religión."],
  ["No desnudez", "Mantené la cámara apta para competencia."],
  ["No datos personales", "No compartas teléfonos, direcciones ni info privada."],
  ["Respetá el formato", "Turnos, tiempos y consigna. El que rompe el formato pierde puntos."]
];

export function RulesModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal onClose={onClose} title="Reglas de la comunidad" icon="rules" width={560}>
      <div className="col gap-10">
        {RULES.map(([t, d], i) => (
          <div key={t} className="row gap-14" style={{ padding: "12px 0", borderBottom: i < RULES.length - 1 ? "1px solid var(--line)" : "none" }}>
            <span className="display accent" style={{ fontSize: 22, width: 30 }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{t}</div>
              <div className="dim" style={{ fontSize: 13, marginTop: 3 }}>
                {d}
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="btn btn-primary btn-block" style={{ marginTop: 18 }} onClick={onClose}>
        Entendido
      </button>
    </Modal>
  );
}

export function ReportModal({ onClose, target, onSubmit }: { onClose: () => void; target: string; onSubmit?: (reason: string) => Promise<void> | void }) {
  const [reason, setReason] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const reasons = ["Acoso o amenazas", "Discriminación / odio", "Desnudez o contenido sexual", "Datos personales", "Spam o trampa", "Otro"];

  if (sent) {
    return (
      <Modal onClose={onClose} title="Reporte enviado" icon="check" width={460}>
        <div className="col center" style={{ textAlign: "center", padding: "10px 0 4px" }}>
          <div className="iconbtn" style={{ width: 60, height: 60, cursor: "default", borderColor: "var(--green)", color: "var(--green)" }}>
            <Icon name="check" size={26} />
          </div>
          <div className="anton" style={{ fontSize: 22, marginTop: 16 }}>
            Gracias por avisar
          </div>
          <div className="dim" style={{ fontSize: 14, marginTop: 8 }}>
            Revisamos el caso de <b style={{ color: "var(--text)" }}>{target}</b> y aplicamos moderación si corresponde. El usuario quedó marcado como reportado.
          </div>
          <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} onClick={onClose}>
            Cerrar
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal onClose={onClose} title={"Reportar a " + target} icon="flag" width={480}>
      <div className="dim" style={{ fontSize: 13.5, marginBottom: 16 }}>
        Tu reporte es anónimo. Elegí el motivo:
      </div>
      <div className="col gap-8">
        {reasons.map((r) => (
          <button
            key={r}
            className="row between center"
            onClick={() => setReason(r)}
            style={{ textAlign: "left", padding: "14px 16px", borderRadius: "var(--r-sm)", border: "1px solid " + (reason === r ? "var(--accent)" : "var(--line)"), background: reason === r ? "color-mix(in srgb,var(--accent) 10%, transparent)" : "transparent", color: "var(--text)", cursor: "pointer", fontSize: 14, fontFamily: "var(--font-ui)" }}
          >
            {r}
            {reason === r && <Icon name="check" size={16} style={{ color: "var(--accent)" }} />}
          </button>
        ))}
      </div>
      <button
        className="btn btn-primary btn-block"
        style={{ marginTop: 18 }}
        disabled={!reason}
        onClick={async () => {
          if (!reason) return;
          await onSubmit?.(reason);
          setSent(true);
        }}
      >
        <Icon name="flag" size={15} /> Enviar reporte
      </button>
    </Modal>
  );
}
