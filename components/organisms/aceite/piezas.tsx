import { AZUL } from "../balanceo/solidos";
import css from "./aceite.module.css";

/** Lo que comparten el frasco y la jeringa. */

export const NARANJA = "var(--secondary)";
export const r1 = (n: number) => Math.round(n * 10) / 10;

/** Siempre reparte igual, y sin encimarse: se dibuja en el servidor. Cada punto trae además dos números de 0 a 1. */
export function esparce(cuantos: number, semilla: number, [x0, x1]: [number, number], [y0, y1]: [number, number]) {
  let s = semilla * 7919;
  const azar = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < 5; i++) azar();
  const puntos: [number, number, number, number][] = [];
  const cerca = Math.sqrt(((x1 - x0) * (y1 - y0)) / cuantos) * 0.62;
  for (let intento = 0; puntos.length < cuantos && intento < 4000; intento++) {
    const [x, y] = [r1(x0 + azar() * (x1 - x0)), r1(y0 + azar() * (y1 - y0))];
    const libre = cerca * (1 - intento / 4000);
    if (puntos.every(([a, b]) => Math.hypot(a - x, b - y) > libre)) puntos.push([x, y, azar(), azar()]);
  }
  return puntos;
}

/** La etiqueta que cuelga del cuello, con la decisión. En celular no se dibuja: ahí la respuesta grande va al lado y la dice. */
export function Etiqueta({ en: [x, y], de: [a, b], texto }: { en: [number, number]; de: [number, number]; texto: string }) {
  return (
    <g className="max-lg:hidden" aria-hidden="true">
      <g className={css.cuelga} style={{ transformOrigin: `${a}px ${b}px` }}>
        <path d={`M${a} ${b}C${a + 12} ${b + 2} ${x + 10} ${y + 2} ${x + 13} ${y + 22}M${a - 6} ${b + 2}C${a - 2} ${b + 18} ${x + 2} ${y + 16} ${x + 13} ${y + 22}`} fill="none" stroke={AZUL} strokeWidth="2.2" strokeLinecap="round" />
        <g transform={`translate(${x} ${y}) rotate(6)`}>
          <path d="M14 0H140V46H14L0 32V14Z" fill={NARANJA} stroke={AZUL} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="14" cy="23" r="4.6" fill="#fff" stroke={AZUL} strokeWidth="2.2" />
          <text x="80" y="30.5" textAnchor="middle" fontSize="21" fontWeight="800" letterSpacing="-.4" fill={AZUL}>
            {texto}
          </text>
        </g>
      </g>
    </g>
  );
}

/** El brillo de una hojuela de metal. */
export function Destello({ en: [x, y], k, className, tarde = false }: { en: [number, number]; k: number; className?: string; tarde?: boolean }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${k})`}>
      <path className={className} style={tarde ? { animationDelay: "2.9s" } : undefined} d="M0 -15C1.6 -4 4 -1.6 15 0C4 1.6 1.6 4 0 15C-1.6 4 -4 1.6 -15 0C-4 -1.6 -1.6 -4 0 -15Z" fill="#fff" stroke={AZUL} strokeWidth="1.2" />
    </g>
  );
}
