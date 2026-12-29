import type { ReactNode } from "react";
import { GRIS, color, gris, tablas, type Escala } from "./paleta";

/** Lo que hace la cámara: ponerle color a las temperaturas, y su pantalla. */

interface CalorProps {
  id: string;
  escala: Escala;
  /** De 0 a 1. */
  carga?: number;
  /** Desenfoque, en medidas del dibujo. */
  suave?: number;
  children: ReactNode;
}

/**
 * Pinta lo de adentro con los colores de la escala. Se vuelve a calcular con
 * cada cambio y el dibujo no se toca: por eso las temperaturas no se mueven.
 */
export function Calor({ id, escala, carga = 1, suave = 1.1, children }: CalorProps) {
  const t = tablas(escala, carga);
  return (
    <>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={suave} />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={t[0]} />
          <feFuncG type="table" tableValues={t[1]} />
          <feFuncB type="table" tableValues={t[2]} />
        </feComponentTransfer>
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </>
  );
}

/** Fondo del cuadro, a una temperatura pareja. */
export const Fondo = ({ T, x = 0, y = 0, w, h }: { T: number; x?: number; y?: number; w: number; h: number }) => <rect x={x} y={y} width={w} height={h} fill={gris(T)} />;

/** Paradas de la barra de color, de izquierda a derecha. */
const PARADAS = Array.from({ length: 21 }, (_, k) => k / 20);

/** La barra de color de un termograma, acostada: es el corte entre apartados. */
export function Barra({ id, className = "" }: { id: string; className?: string }) {
  const e = { piso: GRIS.de, tope: GRIS.a };
  return (
    <svg viewBox="0 0 10 10" preserveAspectRatio="none" className={`block ${className}`} aria-hidden="true">
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        {PARADAS.map((q) => <stop key={q} offset={q} stopColor={color(e.piso + q * (e.tope - e.piso), e)} />)}
      </linearGradient>
      <rect width="10" height="10" fill={`url(#${id})`} />
    </svg>
  );
}

interface VisorProps {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Largo de cada esquina. */
  largo?: number;
  ancho?: number;
}

/** Las cuatro esquinas de la pantalla de una cámara. Sin marca. */
export function Visor({ x, y, w, h, largo = 26, ancho = 4 }: VisorProps) {
  const d = `M${x} ${y + largo}V${y}H${x + largo}M${x + w - largo} ${y}H${x + w}V${y + largo}M${x + w} ${y + h - largo}V${y + h}H${x + w - largo}M${x + largo} ${y + h}H${x}V${y + h - largo}`;
  return (
    <g fill="none">
      <rect x={x} y={y} width={w} height={h} stroke="var(--primary)" strokeWidth="1.6" />
      {[["var(--primary)", ancho + 3.2], ["#fff", ancho]].map(([tinta, a]) => (
        <path key={tinta} d={d} stroke={tinta as string} strokeWidth={a as number} />
      ))}
    </g>
  );
}

const NARANJA = "#fc9f01";

interface AnilloProps {
  en: [number, number];
  r: number;
  /** "este" va en naranja y cerrado; "gemelo", en blanco y a rayas. */
  cual: "este" | "gemelo";
  /** Alarga el anillo hacia abajo. */
  ry?: number;
  /** Cuántas veces más gruesa va la línea, para los dibujos chicos. */
  grueso?: number;
}

/** La marca de toda la página: qué pieza se mira y contra cuál se compara. */
export function Anillo({ en: [x, y], r, ry = r, cual, grueso = 1 }: AnilloProps) {
  const este = cual === "este";
  const orilla = { cx: Math.round(x), cy: Math.round(y), rx: r, ry, fill: "none" };
  return (
    <g>
      <ellipse {...orilla} stroke="#002338" strokeWidth={8.4 * grueso} />
      <ellipse {...orilla} stroke={este ? NARANJA : "#fff"} strokeWidth={4.6 * grueso} strokeDasharray={este ? undefined : "10 5"} />
    </g>
  );
}
