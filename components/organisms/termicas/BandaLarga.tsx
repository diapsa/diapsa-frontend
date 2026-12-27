import { vista, type Ojo } from "../balanceo/solidos";
import { Banda, Estacion, RODILLO } from "./banda";
import { CamaraFija, lente } from "./Camara";
import { Brasa, Cono, Esquinas, color, contorno, type Capa, type Cuadro } from "./trazos";

/**
 * Una banda larga con un rodillo dañado, vista por cámaras quietas en sus dos
 * extremos. Todo va una vez en SurtidoBandaLarga y se repite con <use>.
 *
 * Quien la usa solo mueve una variable de CSS en cualquier elemento de arriba:
 * `--k`, la estación del rodillo dañado, de 1 a `estaciones`. Lo demás
 * (qué se alcanza a ver y qué queda a oscuras) sale solo.
 */

export interface Tramo {
  /** Nombre para los identificadores. */
  id: string;
  estaciones: number;
  /** De una estación a la siguiente. */
  paso: number;
  /** Encuadre a lo ancho: cuánto antes de la primera polea y cuánto después de la última. */
  aire: [number, number];
  /** Qué tan lejos de su polea quedan las cámaras quietas. */
  lejos: [number, number];
  /** Tamaño del punto caliente y del aro de "nadie lo ve", en pantalla. */
  marca: number;
}

/** La de computadora y la de celular, más corta para que se distinga. */
export const LARGA: Tramo = { id: "larga", estaciones: 9, paso: 1.15, aire: [212, 146], lejos: [1.9, 1.5], marca: 17 };
export const CORTA: Tramo = { id: "corta", estaciones: 5, paso: 0.8, aire: [156, 132], lejos: [1.25, 1.35], marca: 26 };

export const OJO_LARGO: Ojo = { giro: 14, elevacion: 15, escala: 78, cx: 218, cy: 98 };
export const PISO_LARGO = -0.92;

export const vistaLarga = vista(OJO_LARGO);
const l = vistaLarga;

export const finDe = ({ estaciones, paso }: Tramo) => (estaciones + 1) * paso;

/** Cuánto se corre el dibujo en pantalla de una estación a la siguiente. */
export function corrimiento({ paso }: Tramo): [number, number] {
  const [[x0, y0], [x1, y1]] = [l.xy([0, 0, 0]), l.xy([0, 0, paso])];
  return [+(x1 - x0).toFixed(2), +(y1 - y0).toFixed(2)];
}

/** Lleva algo a la estación que diga la variable; con `menos` lo regresa. */
export function enEstacion(t: Tramo, variable: string, menos = false): React.CSSProperties {
  const [dx, dy] = corrimiento(t).map((v) => (menos ? -v : v));
  return { transform: `translate(calc(${variable} * ${dx}px), calc(${variable} * ${dy}px))` };
}

/** Estación donde está la falla si nadie la mueve: a medio tramo. */
export const falla = (t: Tramo) => `var(--k, ${Math.ceil(t.estaciones / 2)})`;

/** Encuadre del carril: a lo ancho, de una cámara a la otra; a lo alto, justo lo que ocupa el dibujo. */
export function cuadroDe(t: Tramo): string {
  const [x0] = l.xy([0, 0, 0]);
  const [x1, y1] = l.xy([0, 0, finDe(t)]);
  return `${Math.round(x0 - t.aire[0])} 44 ${Math.round(x1 - x0 + t.aire[0] + t.aire[1])} ${Math.round(y1 + 68)}`;
}

const estacionesDe = (t: Tramo) => Array.from({ length: t.estaciones }, (_, i) => i + 1);

function Rodillos({ t, termica }: { t: Tramo; termica?: boolean }) {
  const [dx, dy] = corrimiento(t);
  return estacionesDe(t).map((k) => <use key={k} href={termica ? "#bl-estacion-t" : "#bl-estacion"} transform={`translate(${(dx * k).toFixed(1)} ${(dy * k).toFixed(1)})`} />);
}

function Cuerpo({ t, termica }: { t: Tramo; termica?: boolean }) {
  const c: Capa = { id: `bl${t.id}`, termica };
  const patas = estacionesDe(t).filter((k) => k % 2).map((k) => k * t.paso - 0.25);
  return <Banda c={c} o={OJO_LARGO} z={[0, finDe(t)]} estaciones={[t.paso, t.estaciones * t.paso]} patas={patas} piso={PISO_LARGO} rodillos={<Rodillos t={t} termica={termica} />} />;
}

/** Las bandas, una sola vez. */
export function SurtidoBandaLarga({ tramos = [LARGA, CORTA] }: { tramos?: Tramo[] }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <g id="bl-estacion">
          <Estacion c={{ id: "bl" }} o={OJO_LARGO} />
        </g>
        <g id="bl-estacion-t">
          <Estacion c={{ id: "bl", termica: true }} o={OJO_LARGO} />
        </g>
        <g id="bl-falla">
          <Estacion c={{ id: "blf", termica: true }} o={OJO_LARGO} extremo={1} />
        </g>
        {tramos.map((t) => (
          <g key={t.id}>
            <g id={`bl-${t.id}`}>
              <Cuerpo t={t} />
            </g>
            <g id={`bl-${t.id}-t`}>
              <rect width="1400" height="340" fill={color(0.1)} />
              <Cuerpo t={t} termica />
            </g>
          </g>
        ))}
      </defs>
    </svg>
  );
}

/** Lo que ve una cámara en cualquier parte de la banda: la banda en térmico y el rodillo dañado. */
export const EnTermico = ({ t, id }: { t: Tramo; id: string }) => (
  <>
    <use href={`#bl-${t.id}-t`} />
    <g style={enEstacion(t, falla(t))}>
      <use href="#bl-falla" />
      <Brasa c={{ id: `bl${t.id}`, termica: true }} id={id} en={l.xy(RODILLO[1])} rx={t.marca} />
    </g>
  </>
);

/** El rodillo está caliente pero ninguna cámara lo alcanza: aro punteado, sin color. */
function SinVer({ t }: { t: Tramo }) {
  const [[ax, ay], [bx, by]] = RODILLO.map((p) => l.xy(p));
  const k = falla(t);
  return (
    <g style={enEstacion(t, k)}>
      <ellipse
        cx={(ax + bx) / 2}
        cy={(ay + by) / 2 + 2}
        rx={18 + t.marca}
        ry={15 + t.marca}
        fill="none"
        stroke="#fff"
        strokeWidth={t.marca / 6}
        strokeDasharray={`${t.marca * 0.42} ${t.marca * 0.35}`}
        style={{ opacity: `clamp(0, calc((${k} - 1) * (${t.estaciones} - ${k})), 1)` }}
      />
    </g>
  );
}

/** La banda con cámaras quietas: una en cada extremo, donde están las poleas y las transferencias. */
export function BandaConQuietas({ tramo: t, className, apagada = 1 }: { tramo: Tramo; className?: string; apagada?: number }) {
  const fin = finDe(t);
  const medio = t.paso / 2;
  const u: [number, number, number] = [0, 0, medio + 0.42];
  const tomas: { en: [number, number, number]; k: Cuadro }[] = [
    { en: [-1.7, 0.6, -t.lejos[0]], k: { c: [-0.9, 0, medio - 0.06], u, v: [0, 0.56, 0] } },
    { en: [-1.5, 0.74, fin + t.lejos[1]], k: { c: [-0.9, 0, fin - medio + 0.06], u, v: [0, 0.56, 0] } },
  ];
  const corte = `bl-${t.id}-corte`;
  return (
    <svg viewBox={cuadroDe(t)} className={className ?? "h-auto w-full"} aria-hidden="true">
      <use href={`#bl-${t.id}`} opacity={apagada} />
      <SinVer t={t} />
      {tomas.map(({ en, k }, i) => (
        <Cono key={i} id={`bl${t.id}q${i}`} l={l} desde={lente(en, k.c)} k={k} />
      ))}
      <clipPath id={corte}>
        {tomas.map(({ k }, i) => (
          <path key={i} d={contorno(l, k)} />
        ))}
      </clipPath>
      <g clipPath={`url(#${corte})`}>
        <EnTermico t={t} id="q" />
      </g>
      {tomas.map(({ en, k }, i) => (
        <g key={i}>
          <Esquinas l={l} k={k} largo={0.22} ancho={3.4} />
          <CamaraFija o={OJO_LARGO} id={`bl${t.id}m${i}`} en={en} a={k.c} montaje={{ poste: PISO_LARGO }} />
        </g>
      ))}
    </svg>
  );
}
