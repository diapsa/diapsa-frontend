import type { ReactNode } from "react";
import { GRIS, color, grisDe, gris, tablas, type Escala } from "./paleta";

/** Lo que hace la cámara: ponerle color a las temperaturas, y su pantalla. */

interface CalorProps {
  id: string;
  escala: Escala;
  /** De 0 a 1. */
  carga?: number;
  /** Quita el color y deja las temperaturas en gris. */
  sinColor?: boolean;
  /** Desenfoque, en medidas del dibujo. */
  suave?: number;
  children: ReactNode;
}

/**
 * Pinta lo de adentro con los colores de la escala. Se vuelve a calcular con
 * cada cambio y el dibujo no se toca: por eso las temperaturas no se mueven.
 */
export function Calor({ id, escala, carga = 1, sinColor, suave = 1.1, children }: CalorProps) {
  const t = tablas(escala, carga, sinColor);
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

/** Paradas de la barra de color, de abajo hacia arriba. */
const PARADAS = Array.from({ length: 21 }, (_, k) => k / 20);

interface BarraProps {
  id: string;
  /** Acostada, para el corte entre apartados o para celular. */
  acostada?: boolean;
  sinColor?: boolean;
  className?: string;
}

/** La barra de color sola, como la que trae cada termograma. Los números van en HTML, al lado. */
export function Barra({ id, acostada, sinColor, className = "" }: BarraProps) {
  const e = { piso: GRIS.de, tope: GRIS.a };
  return (
    <svg viewBox="0 0 10 10" preserveAspectRatio="none" className={`block ${className}`} aria-hidden="true">
      <linearGradient id={id} x1="0" y1={acostada ? 0 : 1} x2={acostada ? 1 : 0} y2="0">
        {PARADAS.map((q) => <stop key={q} offset={q} stopColor={sinColor ? `rgb(${grisDe(q).map(Math.round).join(" ")})` : color(e.piso + q * (e.tope - e.piso), e)} />)}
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
  /** Lo que dice su letrero. */
  nombre?: string;
  /** De qué lado del anillo va el letrero. */
  lado?: "arriba" | "abajo" | "derecha" | "izquierda";
  /** Tamaño de la letra, en medidas del dibujo: en computadora y en celular. */
  letras?: [number, number];
  /** Alarga el anillo hacia abajo. */
  ry?: number;
}

/** La marca de toda la página: qué pieza se mira y contra cuál se compara. */
export function Anillo({ en: [x, y], r, ry = r, cual, nombre, lado = "arriba", letras = [19, 29] }: AnilloProps) {
  const este = cual === "este";
  [x, y] = [Math.round(x), Math.round(y)];
  const letrero = (letra: number) => {
    const [w, h] = [(nombre ?? "").length * letra * 0.56 + letra * 1.1, letra * 1.55];
    const [cx, cy] = { arriba: [x, y - ry - h / 2 - 5], abajo: [x, y + ry + h / 2 + 5], derecha: [x + r + w / 2 + 5, y], izquierda: [x - r - w / 2 - 5, y] }[lado].map((v) => Math.round(v));
    return (
      <>
        <rect x={Math.round(cx - w / 2)} y={Math.round(cy - h / 2)} width={Math.round(w)} height={Math.round(h)} fill={este ? NARANJA : "#fff"} stroke="#002338" strokeWidth="1.6" />
        <text x={cx} y={Math.round(cy + letra * 0.35)} textAnchor="middle" fontSize={letra} fontWeight="800" fill="#002338">
          {nombre}
        </text>
      </>
    );
  };
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={ry} fill="none" stroke="#002338" strokeWidth="8.4" />
      <ellipse cx={x} cy={y} rx={r} ry={ry} fill="none" stroke={este ? NARANJA : "#fff"} strokeWidth="4.6" strokeDasharray={este ? undefined : "10 5"} />
      {nombre && (
        <>
          <g className="max-sm:hidden">{letrero(letras[0])}</g>
          <g className="sm:hidden">{letrero(letras[1])}</g>
        </>
      )}
    </g>
  );
}

/** La línea que une a los dos: aquí se compara. */
export function Une({ de: [x0, y0], a: [x1, y1], r, r2 = r }: { de: [number, number]; a: [number, number]; r: number; r2?: number }) {
  const n = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [ux, uy] = [(x1 - x0) / n, (y1 - y0) / n];
  const d = `M${(x0 + ux * (r + 4)).toFixed(1)} ${(y0 + uy * (r + 4)).toFixed(1)}L${(x1 - ux * (r2 + 4)).toFixed(1)} ${(y1 - uy * (r2 + 4)).toFixed(1)}`;
  return (
    <g fill="none">
      <path d={d} stroke="#002338" strokeWidth="8" />
      <path d={d} stroke={NARANJA} strokeWidth="4" />
    </g>
  );
}
