import { FASES, REPARADAS, medida, neta, aCarga, type Escala } from "./paleta";
import type { Estado } from "./estados";
import { Anillo, Calor } from "./camara";
import Interruptor, { CONEXION } from "./interruptor";
import { CUERPO_MOTOR, MotoresParejos } from "./equipos";

/**
 * Los tres hallazgos del informe de ejemplo. Cada termograma trae su propia
 * escala: el más urgente se ve azul y el más rojo puede esperar. El Tablero 3
 * es el mismo tablero de la página, al 80 % de carga.
 */

export const HALLAZGOS = ["tablero3", "tablero1", "motor2"] as const;
export type ClaveHallazgo = (typeof HALLAZGOS)[number];

export interface Hallazgo {
  este: number;
  gemelo: number;
  dif: number;
  /** Los extremos de la escala con la que se guardó su imagen. */
  escala: Escala;
  estado: Estado;
}

const CARGA_INFORME = 80;
const m80 = medida(CARGA_INFORME);
const TABLERO_1: [number, number, number] = [45, 58, 45];
const MOTORES_2: [number, number] = [71, 71];

const hallazgo = (este: number, gemelo: number, dif: number, escala: Escala, estado?: Estado): Hallazgo => ({ este, gemelo, dif, escala, estado: estado ?? neta(dif) ?? "bien" });

export const DATOS_INFORME: Record<ClaveHallazgo, Hallazgo> = {
  tablero3: hallazgo(m80.floja, m80.sana, m80.dif, { piso: 20, tope: 150 }),
  tablero1: hallazgo(TABLERO_1[1], TABLERO_1[2], TABLERO_1[1] - TABLERO_1[2], { piso: 20, tope: 95 }),
  /** En un motor la tabla de conexiones no aplica: se compara con el de junto y con su historial. */
  motor2: hallazgo(MOTORES_2[1], MOTORES_2[0], MOTORES_2[1] - MOTORES_2[0], { piso: 20, tope: 80 }, "bien"),
};

const reparada = aCarga(REPARADAS[1], CARGA_INFORME);
/** El Tablero 3 en la segunda visita, con la misma carga. */
export const YA_REPARADO: Hallazgo = hallazgo(reparada, m80.sana, Math.round((reparada - m80.sana) * 10) / 10, { piso: 20, tope: 150 }, "bien");

interface TermogramaProps {
  cual: ClaveHallazgo;
  id: string;
  /** La foto que va junto al termograma: el mismo dibujo, en acero. */
  foto?: boolean;
  reparado?: boolean;
  /** Marca a los dos que se comparan. */
  marcas?: boolean;
  titulo?: string;
}

/** La imagen de cada hallazgo, como sale en la hoja. */
export default function TermogramaInforme({ cual, id, foto, reparado, marcas = !foto, titulo }: TermogramaProps) {
  const motor = cual === "motor2";
  const { escala } = DATOS_INFORME[cual];
  const p = { id: `${id}c`, calor: !foto };
  const [este, gemelo] = motor ? [CUERPO_MOTOR[1], CUERPO_MOTOR[0]] : [CONEXION[1], CONEXION[2]];
  const pieza = motor ? <MotoresParejos p={p} temps={MOTORES_2} /> : <Interruptor p={p} temps={cual === "tablero1" ? TABLERO_1 : reparado ? REPARADAS : FASES} />;
  return (
    <svg viewBox={motor ? "34 84 500 312" : "84 108 456 285"} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {foto ? pieza : <Calor id={`${id}f`} escala={escala} carga={cual === "tablero3" ? CARGA_INFORME / 100 : 1} suave={1.3}>{pieza}</Calor>}
      {marcas && (
        <>
          <Anillo en={gemelo} r={motor ? 46 : 50} cual="gemelo" />
          <Anillo en={este} r={motor ? 46 : 50} cual="este" />
        </>
      )}
    </svg>
  );
}
