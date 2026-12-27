import { ACERO, AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { Bloque, Tubo, parado, type Capa } from "../termicas/trazos";
import { suave } from "./suelo";

const OJO: Ojo = { giro: 30, elevacion: 17, escala: 74, cx: 150, cy: 196 };
const l = vista(OJO);
const c: Capa = { id: "tfe" };
/** Círculo a la altura `y`. Empieza atrás, para que la mitad de enfrente quede de corrido. */
const aro = (r: number, y: number) => Array.from({ length: 49 }, (_, k): [number, number, number] => [r * Math.cos((k * Math.PI) / 24), y, r * Math.sin((k * Math.PI) / 24)]);

/**
 * Electricidad estática: se vacía un producto en un tambo y salta la chispa
 * entre la boquilla y la orilla.
 */
export function DibujoEstatica({ className }: { className?: string }) {
  const boca = l.xy([0, 1.72, 0.2]);
  const orilla = l.xy([0, 1.24, 0.62]);
  const piso = parado(OJO, [0, 0, 0]);
  const caida = l.xy([0, 0.98, 0.2]);
  const [bx, by] = boca;
  const [ox, oy] = orilla;
  const rayo = `M${bx + 9} ${by + 2}L${(bx + ox) / 2 + 13} ${(by + oy) / 2 - 7}L${(bx + ox) / 2 + 3} ${(by + oy) / 2 + 3}L${ox} ${oy}`;
  return (
    <svg viewBox="14 0 276 236" className={className ?? "h-auto w-full"} aria-hidden="true">
      <Bloque c={c} l={l} t={HIERRO} x={[-0.95, 0.95]} y={[-0.14, 0]} z={[-0.95, 0.95]} luz={0.1} />
      <Tubo c={c} id="t" l={piso} t={ACERO} r={0.64} de={0} a={1.2} cara={0.3} />
      {[0.4, 0.8].map((y) => (
        <path key={y} d={l.linea(aro(0.64, y).filter((p) => l.xy(p)[1] > l.xy([0, y, 0])[1]))} fill="none" stroke={AZUL} strokeWidth="3.4" opacity=".55" />
      ))}
      <path d={l.linea(aro(0.55, 1.2), true)} fill="#0a2536" stroke={AZUL} />
      <path d={`M${bx - 5} ${by}V${caida[1]}M${bx + 1} ${by}V${caida[1] + 3}`} stroke="#7fb2cf" strokeWidth="5" strokeLinecap="round" />
      <path d={suave([[bx - 2, by - 8], [bx - 2, by - 46], [bx + 96, by - 46]], 26)} fill="none" stroke={AZUL} strokeWidth="21" />
      <path d={suave([[bx - 2, by - 8], [bx - 2, by - 46], [bx + 98, by - 46]], 26)} fill="none" stroke="#5c8dab" strokeWidth="17" />
      <path d={suave([[bx - 6, by - 8], [bx - 6, by - 50], [bx + 98, by - 50]], 28)} fill="none" stroke="#a9cbe0" strokeWidth="4" />
      <Tubo c={c} id="b" l={parado(OJO, [0, 1.72, 0.18])} t={MARINO} r={0.16} de={0} a={0.16} />
      <path d={rayo} fill="none" stroke={AZUL} strokeWidth="8.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d={rayo} fill="none" stroke="#ffe05c" strokeWidth="4.4" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
