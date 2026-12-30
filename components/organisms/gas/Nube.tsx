import type { CSSProperties } from "react";
import { MANCHAS, escala, r1 } from "./formas";
import { PLANO, type Acomodo, type Fuga } from "./medidas";
import css from "./gas.module.css";

/** El gas de una fuga, como lo enseña la cámara. Con `viva` se mueve dos vueltas y se queda formado. */
export default function Nube({ fuga, acomodo, viva }: { fuga: Fuga; acomodo: Acomodo; viva?: boolean }) {
  const [x, y] = PLANO[acomodo].fugas[fuga].sale;
  const manchas = MANCHAS[fuga];
  return (
    <g transform={`translate(${x} ${y}) scale(${escala(acomodo, fuga).join(" ")})`} fill="url(#fg-gas)" filter={`url(#fg-humo${fuga === "valvula" ? "-fino" : ""})`}>
      {manchas.map((m, i) => (
        <g key={i} className={viva ? css.sopla : undefined} style={{ "--dx": `${r1(-m.x * 0.4)}px`, "--dy": `${r1(-m.y * 0.4)}px`, "--i": i / manchas.length } as CSSProperties}>
          <ellipse rx={m.rx} ry={m.ry} opacity={m.o} transform={`translate(${m.x} ${m.y}) rotate(${m.giro})`} />
        </g>
      ))}
    </g>
  );
}
