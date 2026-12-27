import type { CSSProperties } from "react";
import { LIMITES, nivel, zonaDe, type ClaveEspectro, type Direccion, type Zona } from "./espectros";
import css from "./vibraciones.module.css";

/**
 * Lo que se lee junto al espectro: cuánto vibra en cada dirección y en qué zona
 * de la norma cae. Los números salen de espectros.ts, nadie los escribe.
 */

const TOPE = 8;
const NOMBRES: Record<Direccion, { nombre: string; tecnico: string }> = {
  radial: { nombre: "De lado", tecnico: "radial" },
  axial: { nombre: "A lo largo", tecnico: "axial" },
};
const PALABRA: Record<Zona, string> = { A: "Como nueva", B: "Puede operar", C: "Programar corrección", D: "Puede dañarse" };

/** El movimiento respecto a la flecha: a través o a lo largo. */
const IconoDireccion = ({ cual, className }: { cual: Direccion; className?: string }) => (
  <svg viewBox="0 0 40 40" className={className} width="36" height="36" aria-hidden="true">
    <path d="M2 20H38" stroke="currentColor" strokeWidth="3" strokeDasharray="5 3.5" opacity=".6" />
    <rect x="12" y="13" width="16" height="14" rx="2.5" fill="currentColor" />
    <path d={cual === "radial" ? "M20 1L26 8H14zM20 39L26 32H14z" : "M1 20L8 14V26zM39 20L32 14V26z"} fill="#fc9f01" stroke="currentColor" strokeWidth="1" />
  </svg>
);

interface DireccionesProps {
  falla: ClaveEspectro;
  activa?: Direccion;
  /** Si llega, cada barra es un botón que cambia la gráfica. */
  onElige?: (d: Direccion) => void;
}

export function Direcciones({ falla, activa, onElige }: DireccionesProps) {
  return (
    <div className={css.direcciones} role={onElige ? "group" : undefined} aria-label={onElige ? "Dirección de la medición" : undefined}>
      {(Object.keys(NOMBRES) as Direccion[]).map((d) => {
        const v = nivel(falla, d);
        const dentro = (
          <>
            <IconoDireccion cual={d} />
            <span className={css.direccionTexto}>
              <span>
                <strong>{NOMBRES[d].nombre}</strong> ({NOMBRES[d].tecnico})
              </span>
              <span className={css.barra}>
                <span style={{ width: `${Math.round((v / TOPE) * 100)}%` }} />
              </span>
            </span>
            <span className={css.valor}>{v.toFixed(1)}</span>
          </>
        );
        return onElige ? (
          <button key={d} type="button" aria-pressed={activa === d} onClick={() => onElige(d)} className={css.direccion}>
            {dentro}
          </button>
        ) : (
          <div key={d} data-activa={activa === d || undefined} className={css.direccion}>
            {dentro}
          </div>
        );
      })}
    </div>
  );
}

/** La zona en un renglón: letra, palabra y su color. */
export const ZonaIso = ({ valor }: { valor: number }) => {
  const z = zonaDe(valor);
  return (
    <span className={css.zona}>
      <b style={{ background: COLOR[z], color: z === "C" ? "#002e46" : "#fff" }}>{z}</b> {PALABRA[z]}
    </span>
  );
};

const COLOR: Record<Zona, string> = { A: "#15803d", B: "#55791c", C: "#fc9f01", D: "#c81e1e" };

/**
 * La escala de la ISO 10816-3 con la marca en su lugar. Dice la zona con letra,
 * palabra y posición, no solo con color. En bombas y reductores no se pinta.
 */
export function EscalaIso({ valor: v }: { valor: number }) {
  const z = zonaDe(v);
  const cortes = [0, ...LIMITES, TOPE + 1];
  const tope = cortes[4];
  return (
    <div className={css.escala}>
      <p className={css.escalaTexto}>
        <strong>{v.toFixed(1)}</strong> mm/s <span>Zona {z}. {PALABRA[z]}</span>
      </p>
      <div className={css.regla} aria-hidden="true">
        {(["A", "B", "C", "D"] as Zona[]).map((k, i) => (
          <span key={k} data-si={k === z || undefined} style={{ flexGrow: cortes[i + 1] - cortes[i], "--tono": COLOR[k] } as CSSProperties}>{k}</span>
        ))}
        <i style={{ left: `${Math.min(98, Math.round((v / tope) * 1000) / 10)}%` }} />
      </div>
    </div>
  );
}
