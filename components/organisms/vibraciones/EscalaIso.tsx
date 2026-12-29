import type { CSSProperties } from "react";
import { LIMITES, zonaDe, type Zona } from "./espectros";
import css from "./vibraciones.module.css";

const TOPE = 9;
const PALABRA: Record<Zona, string> = { A: "Como nueva", B: "Puede operar", C: "Programar corrección", D: "Puede dañarse" };
const COLOR: Record<Zona, string> = { A: "#15803d", B: "#55791c", C: "#fc9f01", D: "#c81e1e" };

/**
 * La escala de la ISO 10816-3 con la marca en su lugar. Dice la zona con letra,
 * palabra y posición, no solo con color.
 */
export default function EscalaIso({ valor: v }: { valor: number }) {
  const z = zonaDe(v);
  const cortes = [0, ...LIMITES, TOPE];
  return (
    <div>
      <p className={css.escalaTexto}>
        <strong>{v.toFixed(1)}</strong> mm/s <span>Zona {z}. {PALABRA[z]}</span>
      </p>
      <div className={css.regla} aria-hidden="true">
        {(["A", "B", "C", "D"] as Zona[]).map((k, i) => (
          <span key={k} data-si={k === z || undefined} style={{ flexGrow: cortes[i + 1] - cortes[i], "--tono": COLOR[k] } as CSSProperties}>{k}</span>
        ))}
        <i style={{ left: `${Math.min(98, Math.round((v / TOPE) * 1000) / 10)}%` }} />
      </div>
    </div>
  );
}
