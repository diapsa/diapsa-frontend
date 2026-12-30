import type { RenglonEtiqueta } from "@/types/servicio";
import css from "./arco.module.css";
import { AZUL, COBRE, GRIS, NARANJA, r1 } from "./piezas";

/**
 * El piso frente al tablero, visto desde arriba y a escala. Todo se dibuja en
 * centímetros: x es la distancia al frente del tablero, y es hacia los lados.
 * En celular el mismo dibujo va girado: el tablero arriba y la persona llega
 * desde abajo.
 */

const MEDIO = 30;
const LINEAS = [
  { id: "arco", d: 130 },
  { id: "limitada", d: 100 },
  { id: "restringida", d: 30 },
] as const;
/** La distancia de trabajo: ahí se calcula la energía. */
const TRABAJO = 46;
/** Medio cuerpo, de la espalda al pecho. */
const CUERPO = 12;

/** Dónde queda el centro de la persona. El pecho va 12 cm más cerca. */
const LUGAR: Record<RenglonEtiqueta, [x: number, y: number]> = {
  energia: [TRABAJO + CUERPO, 0],
  ropa: [158, 0],
  arco: [153, 0],
  limitada: [120, -14],
  restringida: [TRABAJO + CUERPO, 0],
};

/** La orilla de todo lo que está a `d` del tablero. */
const orilla = (d: number) => `M0 ${-MEDIO - d}A${d} ${d} 0 0 1 ${d} ${-MEDIO}V${MEDIO}A${d} ${d} 0 0 1 0 ${MEDIO + d}`;

const BORDE = { stroke: AZUL, strokeWidth: 0.8, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Persona vista desde arriba, mirando al tablero. */
function DesdeArriba({ gruesa, trabaja = false }: { gruesa: boolean; trabaja?: boolean }) {
  const tela = gruesa ? "#8fa3b0" : "#a9c9de";
  const lado = (s: 1 | -1) => (
    <g key={s} transform={`scale(1 ${s})`}>
      {/* brazo a un lado, o estirado hacia el tablero */}
      {[false, true].map((estira) => {
        const d = estira ? "M-1 19C-10 20 -17 16 -27 11" : "M1 21C-3 24 -6 23 -8 21";
        const [hx, hy, giro] = estira ? [-31.5, 8.8, 26] : [-10.5, 19.4, 30];
        return (
          <g key={String(estira)} className={css.pinta} opacity={estira === trabaja ? 1 : 0}>
            <path d={d} fill="none" stroke={AZUL} strokeWidth="10.8" strokeLinecap="round" />
            <path className={css.pinta} d={d} fill="none" stroke={tela} strokeWidth="9.2" strokeLinecap="round" />
            <g transform={`translate(${hx} ${hy}) rotate(${giro})`}>
              <rect x="1" y="-4.4" width="6" height="8.8" rx="1.4" fill="#f58a10" {...BORDE} />
              <path d="M2 -4.2C-3 -5.2 -8 -4.4 -8.6 -1.4C-9 2 -6 4.4 2 4.2Z" fill="#dcb880" {...BORDE} />
              <path d="M-8 -1.2H-3M-7.4 1.6H-3" stroke="#7d5a2e" strokeWidth=".6" />
            </g>
          </g>
        );
      })}
    </g>
  );
  return (
    <>
      <ellipse cx="1.5" cy="1.5" rx="14" ry="27" fill={AZUL} opacity=".16" />
      {lado(1)}
      {lado(-1)}
      <path className={css.pinta} d="M-7 -23C-12 -18 -12 -8 -12 0C-12 8 -12 18 -7 23C-3 26 5 26 8 22C12 14 12 -14 8 -22C5 -26 -3 -26 -7 -23Z" fill={tela} {...BORDE} />
      <path d="M7 -19C10 -10 10 10 7 19" fill="none" stroke={AZUL} strokeWidth=".6" opacity=".4" />
      {/* casco, visera y careta */}
      <path className={css.pinta} opacity={gruesa ? 1 : 0} d="M-9 -11C-19 -8 -19 8 -9 11L-5 9V-9Z" fill="#f3a42a" fillOpacity=".75" {...BORDE} />
      <path d="M-8 -9.6C-14.4 -6 -14.4 6 -8 9.6Z" fill="#e08a00" {...BORDE} />
      <ellipse cx="0" cy="0" rx="12.4" ry="10.6" fill={NARANJA} {...BORDE} />
      <path d="M-9 -3.2C-3 -4.4 4 -4.4 10 -3M-9 3.2C-3 4.4 4 4.4 10 3" fill="none" stroke="#a85c00" strokeWidth=".7" />
      <path d="M-7 -6.6C-3 -8.6 2 -8.8 5 -8" fill="none" stroke="#ffe6ba" strokeWidth="1.3" strokeLinecap="round" />
    </>
  );
}

function Tablero() {
  return (
    <>
      <path d={`M-22 ${-MEDIO}H0V${MEDIO}H-22Z`} fill="#d3dfe7" {...BORDE} />
      <path d={`M-17 ${-MEDIO + 4}H0V${MEDIO - 4}H-17Z`} fill="#17384c" />
      {[-15, 0, 15].map((y) => (
        <rect key={y} x="-14" y={y - 2} width="14" height="4" fill={COBRE} stroke="#5b2f12" strokeWidth=".6" />
      ))}
      {/* la puerta, abierta a un lado */}
      <path d={`M0 ${-MEDIO}L4.5 ${-MEDIO - 22}L1.5 ${-MEDIO - 22.6}L-3 ${-MEDIO}Z`} fill="#eef4f8" {...BORDE} />
    </>
  );
}

interface Props {
  ve: RenglonEtiqueta;
  alt: string;
  vista: string;
  /** Lo que se lee en el pecho cuando toca la ropa. */
  ropa: string;
  forma?: "ancha" | "alta";
  className?: string;
}

export default function Piso({ ve, alt, vista, ropa, forma = "ancha", className = "" }: Props) {
  const ancha = forma === "ancha";
  /* de centímetros al dibujo, y de regreso para los letreros */
  const [ox, oy, k, W, H] = ancha ? [78, 163, 3.15, 630, 296] : [170, 50, 1.96, 410, 398];
  const giro = ancha ? "" : " rotate(90)";
  const en = (x: number, y: number): [number, number] => (ancha ? [r1(ox + x * k), r1(oy + y * k)] : [r1(ox - y * k), r1(oy + x * k)]);
  const [px, py] = en(...LUGAR[ve]);
  const [ax, ay] = en(159, 15);
  const marca = ve === "energia";
  const gruesa = ve !== "arco";
  const persona = (x: number, y: number) => ({ transform: `translate(${x}px, ${y}px)` });
  const medida = [en(0, 38), en(TRABAJO, 38)];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`block bg-[#e8f1f8] ${className}`} role="img" aria-label={alt}>
      <g transform={`translate(${ox} ${oy})${giro} scale(${k})`}>
        {/* de afuera hacia adentro: cada línea tapa lo que le toca */}
        {LINEAS.map(({ id, d }, i) => (
          <g key={id}>
            <path className={css.pinta} d={`${orilla(d)}Z`} fill={(ve === id ? ["#ffd98a", "#b9d3e4", "#f3a878"] : ["#fcebc9", "#dce8f0", "#f5d8c2"])[i]} />
            <path d={orilla(d)} fill="none" stroke="#fff" strokeWidth={ve === id ? 4.2 : 0} />
            <path className={css.pinta} d={orilla(d)} fill="none" stroke={id === "arco" ? NARANJA : AZUL} strokeWidth={ve === id ? 2.8 : 1.3} strokeDasharray={id === "arco" ? undefined : "4.4 2.6"} opacity={ve === id ? 1 : 0.75} />
          </g>
        ))}
        <Tablero />
      </g>
      {/* de aquí se calcula la energía */}
      <g className={css.pinta} opacity={marca ? 1 : 0} aria-hidden="true">
        <path d={`M${medida[0]}L${medida[1]}`} stroke={AZUL} strokeWidth="3" />
        {[0, TRABAJO].map((d) => (
          <path key={d} d={`M${en(d, 33)}L${en(d, 43)}`} stroke={AZUL} strokeWidth="3" />
        ))}
        <g transform={`translate(${(medida[0][0] + medida[1][0]) / 2} ${(medida[0][1] + medida[1][1]) / 2})`}>
          <rect x="-37" y="-15" width="74" height="30" fill={AZUL} />
          <text y="7" textAnchor="middle" fontSize="20" fontWeight="800" letterSpacing="-.5" fill="#fff">{`${TRABAJO} cm`}</text>
        </g>
      </g>
      {/* quien acompaña solo sale en la limitada */}
      <g className={css.camina} opacity={ve === "limitada" ? 1 : 0} style={persona(ax, ay)}>
        <g transform={`${giro} scale(${k})`}>
          <DesdeArriba gruesa />
        </g>
      </g>
      <g className={css.camina} style={persona(px, py)}>
        <g transform={`${giro} scale(${k})`}>
          <DesdeArriba gruesa={gruesa} trabaja={ve === "restringida"} />
        </g>
        <g className={css.pinta} opacity={ve === "ropa" ? 1 : 0} aria-hidden="true">
          <circle r={r1(15 * k)} fill="none" stroke={NARANJA} strokeWidth="5" />
          <circle r={r1(8.4 * k)} fill="#fff" stroke={AZUL} strokeWidth="2.4" />
          <text y="11" textAnchor="middle" fontSize="32" fontWeight="800" fill={AZUL}>{ropa}</text>
        </g>
      </g>
      {/* cuánto mide cada línea */}
      <g aria-hidden="true" fontWeight="800" fontSize="19" letterSpacing="-.6" textAnchor="middle">
        {LINEAS.map(({ id, d }) => {
          const [x, y] = ancha ? [en(d, 0)[0], 17] : [W - 40, en(d, 0)[1]];
          const lejos = ve === id;
          return (
            <g key={id} transform={`translate(${x} ${y})`}>
              <rect className={css.pinta} x="-36" y="-15" width="72" height="30" fill={lejos ? NARANJA : "#fff"} stroke={AZUL} strokeWidth="2" />
              <text y="7" fill={AZUL}>{`${d} cm`}</text>
            </g>
          );
        })}
        <text x={ancha ? en(65, 0)[0] : W - 10} y={ancha ? 23 : H - 12} textAnchor={ancha ? "middle" : "end"} fontSize={ancha ? 15 : 18} fontWeight="600" letterSpacing="-.2" fill={GRIS}>{vista}</text>
      </g>
    </svg>
  );
}
