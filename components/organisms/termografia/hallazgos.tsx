import type { ClaveHallazgoTermo } from "@/types/servicio";
import { FASES, medida, neta, type Escala } from "./paleta";
import type { Estado } from "./estados";
import { Anillo, Calor } from "./camara";
import Interruptor, { CONEXION } from "./interruptor";
import { CUERPO_MOTOR, MotoresParejos } from "./equipos";

/**
 * Los tres hallazgos del informe de ejemplo. Cada termograma trae su propia
 * escala: el más urgente se ve azul y el más rojo puede esperar. El Tablero 3
 * trae su conexión B floja, medida al 80 % de carga.
 */

interface Hallazgo {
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

export const DATOS_INFORME: Record<ClaveHallazgoTermo, Hallazgo> = {
  tablero3: hallazgo(m80.floja, m80.sana, m80.dif, { piso: 20, tope: 150 }),
  tablero1: hallazgo(TABLERO_1[1], TABLERO_1[2], TABLERO_1[1] - TABLERO_1[2], { piso: 20, tope: 95 }),
  /** En un motor la tabla de conexiones no aplica: se compara con el de junto y con su historial. */
  motor2: hallazgo(MOTORES_2[1], MOTORES_2[0], MOTORES_2[1] - MOTORES_2[0], { piso: 20, tope: 80 }, "bien"),
};

interface TermogramaProps {
  cual: ClaveHallazgoTermo;
  id: string;
  /** Marca a los dos que se comparan. */
  marcas?: boolean;
}

/** La imagen de cada hallazgo, como sale en la hoja. Lo que se ve lo dice quien la usa. */
export default function TermogramaInforme({ cual, id, marcas }: TermogramaProps) {
  const motor = cual === "motor2";
  const p = { id: `${id}c`, calor: true };
  const [este, gemelo] = motor ? [CUERPO_MOTOR[1], CUERPO_MOTOR[0]] : [CONEXION[1], CONEXION[2]];
  const r = motor ? 46 : 50;
  return (
    <svg viewBox={motor ? "4 74 544 340" : "84 108 456 285"} className="block h-auto w-full" aria-hidden="true">
      <Calor id={`${id}f`} escala={DATOS_INFORME[cual].escala} carga={cual === "tablero3" ? CARGA_INFORME / 100 : 1} suave={1.3}>
        {motor ? <MotoresParejos p={p} temps={MOTORES_2} /> : <Interruptor p={p} temps={cual === "tablero1" ? TABLERO_1 : FASES} />}
      </Calor>
      {marcas && (
        <>
          <Anillo en={gemelo} r={r} cual="gemelo" />
          <Anillo en={este} r={r} cual="este" />
        </>
      )}
    </svg>
  );
}
