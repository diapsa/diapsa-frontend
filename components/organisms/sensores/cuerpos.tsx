import type { P3, Tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, barrenos, rayas, vista, type Ojo } from "../balanceo/solidos";
import { Bloque, Raya, Tubo, apuntado, parado, type Capa } from "../termicas/trazos";
import css from "./sensores.module.css";

/**
 * Piezas que comparten los equipos: el motor, la chumacera y el sensor. Se
 * arman con los mismos sólidos de Alineación y Balanceo y de Cámaras Térmicas.
 *
 * Ejes: z a lo largo de la flecha (a la derecha), y hacia arriba, x al fondo.
 */

/** El naranja se reserva para el sensor: es lo único de ese color en el dibujo. */
export const SENSOR: Tono = { sombra: [196, 98, 0], claro: [255, 214, 128] };
export const APAGADO: Tono = { sombra: [92, 108, 120], claro: [226, 232, 237] };
const NARANJA = "#fc9f01";

/** Dónde se apoya un sensor y hacia dónde apunta. Sin `dir`, va parado. */
export interface Punto {
  en: P3;
  dir?: P3;
}

interface SensorProps extends Punto {
  c: Capa;
  id: string;
  o: Ojo;
  /** Tamaño; 1 mide lo mismo que 0.4 del dibujo. */
  k?: number;
  apagado?: boolean;
  /** Con la onda que sale hacia arriba. */
  onda?: boolean;
}

/** Sensor inalámbrico genérico: base de acero, cuerpo, tapa y antena corta. */
export function Sensor({ c, id, o, en, dir, k = 1, apagado = false, onda = false }: SensorProps) {
  const l = dir ? apuntado(o, en, dir) : parado(o, en);
  const t = apagado ? APAGADO : SENSOR;
  const punta = l.xy([0, 0, 0.5 * k]);
  const pie = l.xy([0, 0, 0]);
  /* la onda sale por la punta, hacia donde apunte el sensor */
  const gira = dir ? Math.round((Math.atan2(punta[0] - pie[0], pie[1] - punta[1]) * 180) / Math.PI) : 0;
  return (
    <>
      <Tubo c={c} id={`${id}1`} l={l} t={HIERRO} r={0.105 * k} de={0} a={0.07 * k} />
      <Tubo c={c} id={`${id}2`} l={l} t={t} r={0.14 * k} de={0.07 * k} a={0.29 * k} grueso={1.4} />
      <Tubo c={c} id={`${id}3`} l={l} t={MARINO} r={0.14 * k} r2={0.1 * k} de={0.29 * k} a={0.35 * k} />
      <Tubo c={c} id={`${id}4`} l={l} t={MARINO} r={0.045 * k} de={0.35 * k} a={0.45 * k} />
      {onda && (
        <g transform={`translate(${Math.round(punta[0])} ${Math.round(punta[1])}) rotate(${gira})`}>
          <path className={css.onda} d="M-11 -7q11 -11 22 0M-20 -16q20 -20 40 0" fill="none" stroke={NARANJA} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}
    </>
  );
}

/* ---------- motor ---------- */

interface MotorProps {
  c: Capa;
  id: string;
  o: Ojo;
  /** Centro de la flecha, en la cara del lado del acople. */
  en: P3;
  r: number;
  largo: number;
  /** Altura donde apoyan las patas. */
  piso: number;
  /** Hacia dónde sale la flecha: 1 a la derecha, -1 a la izquierda. */
  lado?: 1 | -1;
  /** Lo que sale la flecha. */
  flecha?: number;
}

/** Los dos escudos: donde van los rodamientos, y por eso los sensores. */
const escudos = (r: number, largo: number): [[number, number], [number, number]] => {
  const w = 0.3 * r + 0.04;
  return [[0.05, 0.05 + w], [largo - 0.42 * r - w, largo - 0.42 * r]];
};

/** Encima de cada escudo: primero el del acople, luego el del ventilador. */
export function puntosMotor({ en, r, largo, lado = 1 }: Pick<MotorProps, "en" | "r" | "largo" | "lado">): [Punto, Punto] {
  return escudos(r, largo).map(([a, b]) => ({ en: [en[0], en[1] + r * 0.98, en[2] - (lado * (a + b)) / 2] as P3 })) as [Punto, Punto];
}

/** Arriba de la tapa del ventilador del motor: el lugar equivocado. */
export const tapaMotor = ({ en, r, largo, lado = 1 }: Pick<MotorProps, "en" | "r" | "largo" | "lado">): Punto => ({ en: [en[0], en[1] + r * 0.9, en[2] - lado * (largo - 0.2 * r)] });

/** Solo la tapa del ventilador, para moverla aparte. */
export function TapaMotor({ c, id, o, en, r, largo, lado = 1 }: MotorProps) {
  const e = vista(o, en);
  const [de, a] = [largo - 0.42 * r, largo].map((d) => -lado * d).sort((p, q) => p - q);
  return (
    <>
      <Tubo c={c} id={`${id}t`} l={e} t={MARINO} r={lado === 1 ? r * 0.86 : r * 0.93} r2={lado === 1 ? r * 0.93 : r * 0.86} de={de} a={a} />
      {lado === -1 && <Raya c={c} d={[0.3, 0.46, 0.62].map((q) => e.linea(e.circulo(r * q, a, 26), true)).join("")} ancho={2} luz={0.35} />}
    </>
  );
}

export function Motor(p: MotorProps) {
  const { c, id, o, en, r, largo, piso, lado = 1, flecha = 0.3 } = p;
  const e = vista(o, en);
  const g = vista(o);
  const [frente, atras] = escudos(r, largo);
  const tramo = ([a, b]: [number, number]): [number, number] => (lado === 1 ? [-b, -a] : [a, b]);
  const cuerpo = tramo([frente[1], atras[0]]);
  const patas = (en[2] + cuerpo[0] + 0.06);
  const lejos: [number, number] = tramo(lado === 1 ? atras : frente);
  const cerca: [number, number] = tramo(lado === 1 ? frente : atras);
  const Flecha = <Tubo c={c} id={`${id}f`} l={e} t={HIERRO} r={r * 0.19} de={lado === 1 ? 0 : -flecha} a={lado === 1 ? flecha : 0.05} />;
  return (
    <>
      <Bloque c={c} l={g} t={MARINO} x={[en[0] - r * 0.82, en[0] + r * 0.82]} y={[piso, en[1] - r * 0.6]} z={[patas, en[2] + cuerpo[1] - 0.06]} />
      {lado === 1 ? <TapaMotor {...p} /> : Flecha}
      <Tubo c={c} id={`${id}a`} l={e} t={ACERO} r={lado === 1 ? r * 0.98 : r * 0.9} r2={r * 0.98} de={lejos[0]} a={lejos[1]} cara={false} />
      <Tubo c={c} id={`${id}b`} l={e} t={MARINO} r={r} de={cuerpo[0]} a={cuerpo[1]} />
      <path d={rayas(e, 30, r, cuerpo[0] + 0.05, cuerpo[1] - 0.05)} stroke="#fff" strokeWidth="1.8" opacity=".3" />
      <Bloque c={c} l={g} t={ACERO} x={[en[0] - r - 0.2, en[0] - r * 0.86]} y={[en[1] - r * 0.1, en[1] + r * 0.42]} z={[en[2] + (cuerpo[0] + cuerpo[1]) / 2 - r * 0.36, en[2] + (cuerpo[0] + cuerpo[1]) / 2 + r * 0.36]} />
      <Tubo c={c} id={`${id}c`} l={e} t={ACERO} r={r * 0.98} r2={lado === 1 ? r * 0.9 : r * 0.98} de={cerca[0]} a={cerca[1]} />
      {lado === 1 && (
        <>
          <path d={barrenos(e, 6, r * 0.72, r * 0.055, cerca[1], 0.5)} fill={AZUL} opacity=".7" />
          <Tubo c={c} id={`${id}d`} l={e} t={HIERRO} r={r * 0.42} de={cerca[1]} a={cerca[1] + 0.07} />
          {Flecha}
        </>
      )}
      {lado === -1 && <TapaMotor {...p} />}
    </>
  );
}

/* ---------- chumacera ---------- */

/** Chumacera de piso sobre su pedestal, con la flecha en `en`. */
export function Chumacera({ c, id, o, en, piso, r = 0.3 }: { c: Capa; id: string; o: Ojo; en: P3; piso: number; r?: number }) {
  const g = vista(o);
  const [x, y, z] = en;
  return (
    <>
      <Bloque c={c} l={g} t={MARINO} x={[x - r * 1.35, x + r * 1.35]} y={[piso, y - r * 0.95]} z={[z - 0.24, z + 0.24]} />
      <Bloque c={c} l={g} t={ACERO} x={[x - r * 1.7, x + r * 1.7]} y={[y - r * 0.95, y - r * 0.55]} z={[z - 0.2, z + 0.2]} />
      <Tubo c={c} id={`${id}h`} l={vista(o, en)} t={ACERO} r={r} de={-0.2} a={0.2} />
      <Tubo c={c} id={`${id}s`} l={vista(o, en)} t={MARINO} r={r * 0.62} de={0.2} a={0.23} />
    </>
  );
}
