import type { ReactNode } from "react";
import { tono, type Lienzo, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, NARANJA } from "../balanceo/solidos";

/**
 * Trazos comunes de los dibujos de Tierras Físicas: el electrodo en sus tres
 * estados, su abrazadera, el conductor, la corriente que se reparte en el
 * terreno y los sellos. En todas las vistas lo vertical queda vertical en
 * pantalla, así que el electrodo se dibuja igual de frente o en perspectiva.
 */

export type XY = [number, number];

/** Terreno: tres capas, de la más clara a la más honda. */
export const CAPAS = ["#1c587c", "#10405e", "#082c44"] as const;
export const PIEDRA = "#3b7598";
export const CUMPLE = "#15803d";
export const NO_CUMPLE = "#c81e1e";
/** Conductor al que ya no le llega corriente. */
export const MUERTO = "#9db4c3";

export const red = (v: number) => Math.round(v * 10) / 10;
export const trazo = (pts: XY[], cerrar = false) => (pts.length ? `M${pts.map(([x, y]) => `${red(x)} ${red(y)}`).join("L")}${cerrar ? "z" : ""}` : "");

/** Ruido que siempre sale igual: el servidor y el navegador dibujan lo mismo. */
export const azar = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Línea quebrada con las esquinas redondeadas, como dobla un cable. */
export function suave(pts: XY[], r = 12): string {
  let d = `M${red(pts[0][0])} ${red(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, p, b] = [pts[i - 1], pts[i], pts[i + 1]];
    const hacia = (q: XY): XY => {
      const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const k = Math.min(r, n / 2) / n;
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    };
    const [e, s] = [hacia(a), hacia(b)];
    d += `L${red(e[0])} ${red(e[1])}Q${red(p[0])} ${red(p[1])} ${red(s[0])} ${red(s[1])}`;
  }
  const f = pts[pts.length - 1];
  return `${d}L${red(f[0])} ${red(f[1])}`;
}

/* ---------- conductor ---------- */

/**
 * Cable con volumen. Con `muerto`, el tramo al que ya no llega corriente: gris
 * y punteado. Los tres trazos miden 1 de largo, para poder dibujarlo de punta a
 * punta con stroke-dashoffset desde afuera (clase `corre` de tierras.module.css).
 */
export function Cable({ d, ancho = 6.5, muerto = false, color }: { d: string; ancho?: number; muerto?: boolean; color?: string }) {
  if (muerto)
    return (
      <g fill="none" strokeLinejoin="round">
        <path d={d} stroke="#001a2a" strokeWidth={ancho + 3.4} strokeLinecap="round" />
        <path d={d} stroke="#55707f" strokeWidth={ancho} strokeLinecap="round" />
        <path d={d} stroke={MUERTO} strokeWidth={ancho * 0.62} strokeDasharray="9 9" />
      </g>
    );
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} pathLength="1" stroke="#001a2a" strokeWidth={ancho + 3.4} />
      <path d={d} pathLength="1" stroke={color ?? NARANJA} strokeWidth={ancho} />
      <path d={d} pathLength="1" stroke="#fff" strokeWidth={ancho * 0.24} opacity=".6" />
    </g>
  );
}

/** Punta de un cable roto: los hilos trozados. `hacia` en grados, 0 a la derecha. */
export function Hilos({ en: [x, y], hacia, color = NARANJA }: { en: XY; hacia: number; color?: string }) {
  const d = [7, 10.5, 8, 11.5, 6.5, 9].map((n, k) => `M-3 ${red(k * 1.1 - 2.75)}L${n} ${red((k * 1.1 - 2.75) * 1.35)}`).join("");
  return (
    <g transform={`translate(${red(x)} ${red(y)}) rotate(${hacia})`} fill="none">
      <path d={d} stroke="#001a2a" strokeWidth="2.1" strokeLinecap="round" />
      <path d={d} stroke={color} strokeWidth=".95" strokeLinecap="round" />
    </g>
  );
}

/* ---------- electrodo ---------- */

export type EstadoVarilla = "sano" | "corroido" | "quebrado";

interface VarillaProps {
  /** Prefijo de sus degradados. */
  id: string;
  x: number;
  y0: number;
  y1: number;
  /** Medio ancho. */
  w?: number;
  estado?: EstadoVarilla;
  /** Dónde empieza el daño, de 0 (arriba) a 1 (punta). */
  dano?: number;
}

const DIENTES: XY[] = [[-1, 0], [-0.55, 5], [-0.2, -3], [0.25, 4], [0.6, -4], [1, 1]];

/** El electrodo: la varilla enterrada. Entera, comida por la corrosión o quebrada. */
export function Varilla({ id, x, y0, y1, w = 7, estado = "sano", dano }: VarillaProps) {
  const borde = { stroke: AZUL, strokeWidth: 1.2, strokeLinejoin: "round" } as const;
  const cuerpo = `url(#${id}v)`;
  const degradado = (
    <linearGradient id={`${id}v`} gradientUnits="userSpaceOnUse" x1={red(x - w)} y1="0" x2={red(x + w)} y2="0">
      <stop offset="0" stopColor={tono(ACERO, 0.5)} />
      <stop offset=".28" stopColor="#f3f9fd" />
      <stop offset=".62" stopColor={tono(ACERO, 0.55)} />
      <stop offset="1" stopColor={tono(ACERO, 0.06)} />
    </linearGradient>
  );
  const punta = (a: number, b: number) => `M${red(x - w)} ${red(a)}V${red(b - w * 2.4)}L${red(x)} ${red(b)}L${red(x + w)} ${red(b - w * 2.4)}V${red(a)}z`;
  const cabeza = <ellipse cx={red(x)} cy={red(y0)} rx={red(w)} ry={red(w * 0.34)} fill={tono(ACERO, 0.95)} {...borde} />;

  if (estado === "sano")
    return (
      <>
        {degradado}
        <path d={punta(y0, y1)} fill={cuerpo} {...borde} />
        {cabeza}
      </>
    );

  if (estado === "quebrado") {
    const q = y0 + (y1 - y0) * (dano ?? 0.66);
    const corte = DIENTES.map(([dx, dy]) => [x + dx * w, q + dy] as XY);
    const abajo = DIENTES.map(([dx, dy]) => [x + dx * w, q + dy + 2] as XY);
    return (
      <>
        {degradado}
        <path d={`M${red(x - w)} ${red(y0)}${trazo(corte).replace("M", "L")}V${red(y0)}z`} fill={cuerpo} {...borde} />
        {cabeza}
        {/* el pedazo de abajo quedó suelto, chueco y sin tocar al de arriba */}
        <g transform={`translate(${red(w * 1.1)} ${red(w * 2.3)}) rotate(4 ${red(x)} ${red(q)})`}>
          <path d={`${trazo(abajo)}V${red(y1 - w * 2.8)}L${red(x)} ${red(y1 - w * 1.4)}L${red(x - w)} ${red(y1 - w * 2.8)}z`} fill={cuerpo} {...borde} />
          <path d={trazo([...abajo, ...[...abajo].reverse().map(([a, b]) => [a, b + 5 + 3 * azar(a)] as XY)], true)} fill="#7b4426" opacity=".85" />
        </g>
        <path d={trazo([...corte, ...[...corte].reverse().map(([a, b]) => [a, b - 5 - 3 * azar(a)] as XY)], true)} fill="#7b4426" opacity=".85" />
      </>
    );
  }

  /* corroído: a media altura se adelgaza, se pica y suelta costra */
  const yd = y0 + (y1 - y0) * (dano ?? 0.4);
  const n = Math.round((y1 - yd) / (w * 0.7));
  const canto = (lado: 1 | -1) =>
    Array.from({ length: n + 1 }, (_, k): XY => {
      const t = k / n;
      const flaco = 1 - 0.16 * Math.min(1, t * 4) - 0.24 * t;
      const mordida = 0.5 * azar(k * 3 + (lado > 0 ? 50 : 0)) ** 1.6 * Math.min(1, t * 6);
      return [x + lado * w * Math.max(0.2, flaco - mordida), yd + (y1 - yd - w * 1.5) * t];
    });
  const [izq, der] = [canto(-1), canto(1)];
  /** Costra pegada a un canto: entra hacia el metal y deja ver lo que queda. */
  const costra = (c: XY[], lado: 1 | -1) => trazo([...c.slice(1), ...c.slice(1).reverse().map(([a, b], k) => [a - lado * w * (0.12 + 0.5 * azar(k * 5 + lado)), b] as XY)], true);
  return (
    <>
      {degradado}
      <path d={`M${red(x - w)} ${red(y0)}${trazo([...izq, [x, y1 - w * 0.6], ...[...der].reverse()]).replace("M", "L")}L${red(x + w)} ${red(y0)}z`} fill={cuerpo} {...borde} />
      <path d={costra(izq, -1) + costra(der, 1)} fill="#8a4c28" />
      {cabeza}
      {/* picaduras, y la costra que se desprende */}
      <path d={Array.from({ length: 11 }, (_, k) => `M${red(x + w * 0.9 * (azar(k + 4) - 0.5))} ${red(yd + (y1 - yd) * (0.03 + 0.082 * k))}h.01`).join("")} stroke="#4a2814" strokeWidth={red(w * 0.36)} strokeLinecap="round" />
      <path
        d={Array.from({ length: Math.round(n * 0.62) }, (_, k) => {
          const t = (k + 0.6) / Math.round(n * 0.62);
          const lado = azar(k + 9) > 0.5 ? 1 : -1;
          const [cx, cy] = [x + lado * w * (1.05 + 0.5 * azar(k + 30)), yd + (y1 - yd - w * 2) * t];
          const r = w * (0.16 + 0.2 * azar(k + 70));
          return trazo([0, 1, 2, 3, 4].map((j) => [cx + r * Math.cos(j * 1.26 + k) * (0.8 + 0.5 * azar(k * 5 + j)), cy + r * 1.2 * Math.sin(j * 1.26 + k)] as XY), true);
        }).join("")}
        fill="#a86237"
      />
    </>
  );
}

/** Abrazadera que une el conductor con el electrodo. Floja: se abre y el cable se sale. */
export function Abrazadera({ x, y, w = 7, floja = false }: { x: number; y: number; w?: number; floja?: boolean }) {
  const linea = { stroke: AZUL, strokeWidth: 1.2, strokeLinejoin: "round" } as const;
  const [a, h] = [w * 1.62, w * 1.05];
  return (
    <g transform={`translate(${red(x)} ${red(y)})${floja ? " rotate(-13)" : ""}`}>
      <rect x={red(-a)} y={red(-h)} width={red(a * 2)} height={red(h * 2)} rx="2" fill={tono(MARINO, 0.5)} {...linea} />
      <rect x={red(-a)} y={red(-h)} width={red(a * 2)} height={red(h * 0.7)} rx="2" fill={tono(MARINO, 0.85)} />
      <path d={`M${red(a)} ${red(-h * 0.45)}h${red(w * (floja ? 2 : 1))}v${red(h * 0.9)}h${red(-w * (floja ? 2 : 1))}z`} fill={tono(HIERRO, 0.6)} {...linea} />
      <rect x={red(a + w * (floja ? 1.7 : 0.75))} y={red(-h * 0.8)} width={red(w * 0.62)} height={red(h * 1.6)} rx="1" fill={tono(HIERRO, 0.9)} {...linea} />
    </g>
  );
}

/* ---------- corriente en el terreno ---------- */

/** La corriente que se reparte alrededor del electrodo: capas de puntos que se abren. */
export function Reparto({ x, y0, y1, paso = 17, capas = 3 }: { x: number; y0: number; y1: number; paso?: number; capas?: number }) {
  return (
    <g fill="none" stroke={NARANJA} strokeLinecap="round">
      {Array.from({ length: capas }, (_, k) => {
        const r = paso * (k + 1);
        return <path key={k} d={`M${red(x - r)} ${red(y0 + r * 0.55)}V${red(y1)}A${red(r)} ${red(r)} 0 0 0 ${red(x + r)} ${red(y1)}V${red(y0 + r * 0.55)}`} strokeWidth={red(4.6 - k * 0.7)} strokeDasharray={`.1 ${red(9 + k * 1.5)}`} opacity={red(1 - k * 0.22)} />;
      })}
    </g>
  );
}

/* ---------- terreno ---------- */

/** Piedras y raicillas en un rectángulo de pantalla; `y` corrige la inclinación. */
export function Piedras({ x: [x0, x1], y: [y0, y1], n, semilla = 0, baja = () => 0, libre = () => true }: { x: XY; y: XY; n: number; semilla?: number; baja?: (x: number) => number; libre?: (x: number, y: number) => boolean }) {
  const piedras = Array.from({ length: n }, (_, k): string => {
    const x = x0 + (x1 - x0) * ((k + azar(k + semilla)) / n);
    const y = y0 + (y1 - y0) * azar(k * 7 + semilla + 3);
    if (!libre(x, y)) return "";
    const r = 4 + 8 * azar(k * 3 + semilla + 1);
    const lados = 6;
    return trazo(
      Array.from({ length: lados }, (_, j) => {
        const g = (j / lados) * 2 * Math.PI + k;
        const q = r * (0.75 + 0.4 * azar(k * 11 + j + semilla));
        return [x + q * 1.35 * Math.cos(g), y + baja(x) + q * 0.72 * Math.sin(g)] as XY;
      }),
      true,
    );
  }).join("");
  return <path d={piedras} fill={PIEDRA} opacity=".5" stroke="#0a2f47" strokeWidth="1" strokeLinejoin="round" />;
}

/** Frontera ondulada entre dos capas del terreno. */
export const onda = (t: number, k: number) => 0.09 * Math.sin(t * 1.9 + k * 2.1) + 0.05 * Math.sin(t * 4.3 + k);

/* ---------- sellos ---------- */

/** Cumple: círculo verde con palomita. No cumple: rombo rojo con equis. Se distinguen sin color. */
export function Sello({ x, y, cumple, r = 17 }: { x: number; y: number; cumple: boolean; r?: number }) {
  const k = r / 17;
  return (
    <g transform={`translate(${red(x)} ${red(y)})${k === 1 ? "" : ` scale(${red(k * 10) / 10})`}`} strokeLinecap="round" strokeLinejoin="round">
      {cumple ? <circle r="16" fill={CUMPLE} stroke="#fff" strokeWidth="3" /> : <path d="M0 -20.5L20.5 0L0 20.5L-20.5 0z" fill={NO_CUMPLE} stroke="#fff" strokeWidth="3" />}
      <path d={cumple ? "M-7 .6L-2 5.6L7.4 -5" : "M-5.6 -5.6L5.6 5.6M5.6 -5.6L-5.6 5.6"} fill="none" stroke="#fff" strokeWidth="3.8" />
    </g>
  );
}

/** Rótulo sobre placa marina, en dos tamaños para que se lea igual en celular y en computadora. */
export function Placa({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <>
      {[31, 19].map((letra, i) => {
        const ancho = Math.round(children.length * letra * 0.56 + letra * 1.1);
        const x0 = red(Math.max(4, x - ancho / 2));
        return (
          <g key={letra} className={i ? "hidden lg:inline" : "lg:hidden"} fontSize={letra} fontWeight="700">
            <rect x={x0} y={y} width={ancho} height={red(letra * 1.6)} rx="3" fill={AZUL} />
            <text x={red(x0 + ancho / 2)} y={red(y + letra * 1.14)} textAnchor="middle" fill="#fff">
              {children}
            </text>
          </g>
        );
      })}
    </>
  );
}

/** Rótulo suelto sobre el terreno. */
export function Rotulo({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <>
      {[31, 18.5].map((letra, i) => (
        <text key={i} className={i ? "hidden lg:inline" : "lg:hidden"} x={red(x)} y={red(y)} fontSize={letra} fontWeight="700" fill="#fff" stroke={CAPAS[1]} strokeWidth="6" strokeLinejoin="round" paintOrder="stroke">
          {children}
        </text>
      ))}
    </>
  );
}

export const linea3 = (l: Lienzo, pts: P3[], r?: number) => suave(pts.map((p) => l.xy(p)), r);
