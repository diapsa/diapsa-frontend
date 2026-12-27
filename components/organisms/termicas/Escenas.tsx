import type { P3 } from "../refaccion/impulsor";
import { AZUL, HIERRO, vista } from "../balanceo/solidos";
import { Banda, Estacion } from "./banda";
import { CamaraFija, lente, type Montaje } from "./Camara";
import { CUADRO_CENTRO, CUADRO_TABLERO, CUADRO_TRANSFORMADOR, CentroDatos, Tablero, Transformador } from "./electricos";
import { CUADRO_ALMACEN, CUADRO_LINEA, Almacen, Linea } from "./material";
import { CUADRO_HORNO, CUADRO_MOTOR, FOCO_MOTOR, Horno, Motor } from "./mecanicos";
import { Bloque, Cono, Esquinas, OJO, PISO, color, contorno, marcoDe, type Capa, type Cuadro } from "./trazos";

/**
 * Los ocho equipos que se pueden elegir, cada uno con su cámara donde de
 * verdad iría. Se definen una vez en SurtidoTermicas y se toman con <use>: en
 * el botón (solo el equipo) y en grande (equipo, cámara y lo que alcanza a ver).
 */

export type ClaveEquipo = "tablero" | "transformador" | "centro" | "motor" | "horno" | "banda" | "almacen" | "linea";

/** Encuadre del dibujo grande y del botón. */
export const CUADRO = "0 0 824 596";
export const CUADRO_BOTON = "152 -8 640 580";

const l = vista(OJO);

interface Toma {
  en: P3;
  montaje: Montaje;
  k: Cuadro;
}

const poste: Montaje = { poste: PISO };
/** La banda va un poco al fondo del piso, para que las cámaras queden de este lado. */
const DB = 0.42;
/** Y va más grande que los demás equipos, que son más altos. */
const TB = 1.12;
const [ZB0, ZB1] = [-1.28, 1.6];
const [ox, oy] = l.xy([0, 0, 0]);
const [bx, by] = l.xy([DB, 0, 0]);
const OJO_BANDA = { ...OJO, escala: OJO.escala * TB, cx: OJO.cx + bx - ox, cy: OJO.cy + by - oy };

const ESTACIONES = [-0.7, -0.06, 0.58, 1.1];

function BandaCorta({ c }: { c: Capa }) {
  /* en acero las estaciones son iguales: se dibuja una y se repite */
  const g = vista(OJO_BANDA);
  const [x0, y0] = g.xy([0, 0, 0]);
  const iguales = !c.termica && (
    <>
      <defs>
        <g id="tc-estacion">
          <Estacion c={c} o={OJO_BANDA} />
        </g>
      </defs>
      {ESTACIONES.map((z) => {
        const [x, y] = g.xy([0, 0, z]);
        return <use key={z} href="#tc-estacion" transform={`translate(${(x - x0).toFixed(1)} ${(y - y0).toFixed(1)})`} />;
      })}
    </>
  );
  return <Banda c={c} o={OJO_BANDA} z={[ZB0, ZB1]} estaciones={ESTACIONES} patas={[-0.96, 1.16]} piso={PISO / TB} polea={1} rodillos={iguales || undefined} />;
}

/** Cuadro sobre la chumacera de una polea. */
const enPolea = (z: number): Cuadro => ({ c: [DB - TB, -0.24, z * TB], u: [0, 0, 0.54], v: [0, 0.58, 0] });

const EQUIPOS: Record<ClaveEquipo, { Equipo: (p: { c: Capa }) => React.ReactNode; tomas: Toma[]; foco: P3 }> = {
  tablero: { Equipo: Tablero, tomas: [{ en: [-2.05, 0.66, -1.5], montaje: poste, k: CUADRO_TABLERO }], foco: [0.12, 0.62, -0.37] },
  transformador: { Equipo: Transformador, tomas: [{ en: [-1.7, 1.42, -2.3], montaje: poste, k: CUADRO_TRANSFORMADOR }], foco: [0.34, 1.14, 0.24] },
  centro: { Equipo: CentroDatos, tomas: [{ en: [-1.85, 1.2, -1.75], montaje: poste, k: CUADRO_CENTRO }], foco: [0, 0.42, 1.01] },
  motor: { Equipo: Motor, tomas: [{ en: [-2.15, 0.5, -2.05], montaje: poste, k: CUADRO_MOTOR }], foco: FOCO_MOTOR },
  horno: { Equipo: Horno, tomas: [{ en: [-2.05, 0.3, -2.3], montaje: poste, k: CUADRO_HORNO }], foco: [0, -0.3, -0.06] },
  banda: {
    Equipo: BandaCorta,
    tomas: [
      { en: [-1.9, 0.42, -2.3], montaje: poste, k: enPolea(ZB0 + 0.04) },
      { en: [-1.95, -0.58, 0.08], montaje: poste, k: enPolea(ZB1 - 0.04) },
    ],
    foco: [DB - TB, -0.36, ZB1 * TB],
  },
  almacen: { Equipo: Almacen, tomas: [{ en: [-1.75, 1.35, -2.2], montaje: poste, k: CUADRO_ALMACEN }], foco: [-0.56, -0.62, 0.4] },
  linea: { Equipo: Linea, tomas: [{ en: [-1.9, 0.62, -1.7], montaje: poste, k: CUADRO_LINEA }], foco: [-0.03, 0.7, 0.4] },
};

export const CLAVES = Object.keys(EQUIPOS) as ClaveEquipo[];

/** Todo lo que se dibuja, una sola vez. No se ve: de aquí lo toman botones y escenas. */
export function SurtidoTermicas({ claves = CLAVES }: { claves?: ClaveEquipo[] }) {
  const piso: Capa = { id: "tcp" };
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <g id="tc-piso">
          <ellipse cx={l.xy([-0.4, PISO, 0])[0]} cy={l.xy([-0.4, PISO, 0])[1] + 30} rx="396" ry="92" fill={AZUL} opacity=".07" />
          <Bloque c={piso} l={l} t={HIERRO} x={[-2.35, 1.5]} y={[PISO - 0.16, PISO]} z={[-2.6, 2.5]} />
        </g>
        {claves.map((k) => {
          const { Equipo, tomas } = EQUIPOS[k];
          return (
            <g key={k}>
              <g id={`tc-${k}`}>
                <Equipo c={{ id: `t${k}` }} />
              </g>
              <g id={`tc-${k}-camara`}>
                {tomas.map((t, i) => (
                  <CamaraFija key={i} o={OJO} id={`t${k}k${i}`} en={t.en} a={t.k.c} montaje={t.montaje} />
                ))}
              </g>
              <clipPath id={`tc-${k}-corte`}>
                {tomas.map((t, i) => (
                  <path key={i} d={contorno(l, t.k)} />
                ))}
              </clipPath>
              <g id={`tc-${k}-cono`}>
                {tomas.map((t, i) => (
                  <Cono key={i} id={`t${k}c${i}`} l={l} desde={lente(t.en, t.k.c)} k={t.k} />
                ))}
              </g>
              <g id={`tc-${k}-ve`}>
                <g clipPath={`url(#tc-${k}-corte)`}>
                  <rect width="824" height="596" fill={color(0.1)} />
                  <Equipo c={{ id: `t${k}`, termica: true, marcos: tomas.map((t) => marcoDe(l, t.k)) }} />
                </g>
                {tomas.map((t, i) => (
                  <Esquinas key={i} l={l} k={t.k} />
                ))}
              </g>
            </g>
          );
        })}
      </defs>
    </svg>
  );
}

/** El dibujo grande ya armado, quieto. Quien lo anime puede usar las mismas partes por separado. */
export function Escena({ equipo, className, children }: { equipo: ClaveEquipo; className?: string; children?: React.ReactNode }) {
  return (
    <svg viewBox={CUADRO} className={className ?? "h-auto w-full"} aria-hidden="true">
      <use href="#tc-piso" />
      <use href={`#tc-${equipo}`} />
      <use href={`#tc-${equipo}-cono`} />
      <use href={`#tc-${equipo}-ve`} />
      <use href={`#tc-${equipo}-camara`} />
      {children}
    </svg>
  );
}

/** Letra que se lee igual en celular y en computadora: dos tamaños del mismo rótulo. */
const TALLAS = [
  { letra: 37, clase: "sm:hidden" },
  { letra: 21, clase: "hidden sm:inline" },
];

/** Rótulos del dibujo: la cámara junto a su poste y, pegado al cuadro, lo que encontró. */
export function Etiquetas({ equipo, camara, hallazgo }: { equipo: ClaveEquipo; camara: string; hallazgo: string }) {
  const { tomas, foco } = EQUIPOS[equipo];
  const { en } = tomas[0];
  const { k } = tomas[tomas.length - 1];
  const [fx, fy] = l.xy(foco);
  const pie = l.xy([k.c[0] - k.v[0], k.c[1] - k.v[1], k.c[2] - k.v[2]]);
  const [cx, cy] = l.xy([en[0], PISO + 0.42, en[2]]);
  const [x, y] = [Math.round((fx + pie[0]) / 2), Math.round(pie[1] + 22)];
  return (
    <>
      <path d={`M${fx.toFixed(1)} ${fy.toFixed(1)}L${x} ${y}`} stroke={AZUL} strokeWidth="6" strokeLinecap="round" />
      <path d={`M${fx.toFixed(1)} ${fy.toFixed(1)}L${x} ${y}`} stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={fx} cy={fy} r="5.5" fill="#fff" stroke={AZUL} strokeWidth="2.4" />
      {TALLAS.map(({ letra, clase }) => {
        const ancho = Math.round(hallazgo.length * letra * 0.55 + letra * 1.1);
        /* si los dos rótulos quedan a la misma altura, el del hallazgo se hace a un lado */
        const libre = cy > y - letra * 0.3 && cy - letra < y + letra * 1.62 ? cx + 16 + camara.length * letra * 0.55 + 12 : 0;
        const x0 = Math.min(Math.max(x - ancho / 2, libre), 820 - ancho);
        return (
          <g key={letra} className={clase} fontSize={letra} fontWeight="700">
            <rect x={x0} y={y} width={ancho} height={letra * 1.62} rx="3" fill={AZUL} />
            <text x={x0 + ancho / 2} y={y + letra * 1.15} textAnchor="middle" fill="#fff">
              {hallazgo}
            </text>
            <text x={cx + 16} y={cy} fill={AZUL} stroke="#eaf2f9" strokeWidth="8" strokeLinejoin="round" paintOrder="stroke">
              {camara}
            </text>
          </g>
        );
      })}
    </>
  );
}
