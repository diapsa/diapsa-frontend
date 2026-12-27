import { useId } from "react";
import { NARANJA, corriente, trazo, valor, type Banco } from "./calculos";

const VUELTA = 2 * Math.PI;
const [CICLOS, LARGO] = [16, 160];

type EstadoOnda = "limpia" | "sucia" | "rota" | "corregida";

/**
 * Frontera entre dos apartados: en vez de una recta, la onda de ese momento.
 * `arriba` y `abajo` son los colores de fondo de cada lado. Se calcula un ciclo
 * y se repite, encimado un poco para que no se note la unión.
 */
export default function Frontera({ onda, arriba, abajo, className = "h-6 lg:h-8" }: { onda: EstadoOnda; arriba: string; abajo: string; className?: string }) {
  const id = `en${useId().replace(/\W/g, "")}`;
  const banco: Record<Exclude<EstadoOnda, "limpia">, Banco> = { sucia: "sin", rota: "solo", corregida: "reactor" };
  const c = onda === "limpia" ? { a1: 1, atraso: 0, arm: [] } : corriente(banco[onda]);
  const d = trazo((x) => valor(c, x), { a: VUELTA * 1.025, x0: 0, x1: LARGO * 1.025, y: 28, alto: 15, n: onda === "limpia" ? 32 : 110 });
  return (
    <svg viewBox={`0 0 ${CICLOS * LARGO} 56`} preserveAspectRatio="xMidYMid slice" className={`block w-full ${className}`} style={{ background: arriba }} aria-hidden="true">
      <defs>
        <g id={id}>
          <path d={`${d}V57H0z`} fill={abajo} />
          <path d={d} fill="none" stroke={NARANJA} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        </g>
      </defs>
      {Array.from({ length: CICLOS }, (_, k) => <use key={k} href={`#${id}`} x={k * LARGO} />)}
    </svg>
  );
}
