import { FASES, PISO_ESCALA, aCarga } from "./paleta";
import { Anillo, Calor, Une } from "./camara";
import Interruptor, { CONEXION, Contorno, CUADRO_INTERRUPTOR } from "./interruptor";

/** El tablero de la demostración: el mismo dibujo para la escala, la carga y el gemelo. */

interface TableroProps {
  /** Prefijo para que nada se repita en la página. */
  id: string;
  /** Hasta dónde llega la escala, en °C. Empieza siempre en 20. */
  tope: number;
  /** Carga, en por ciento. */
  carga: number;
  sinColor?: boolean;
  /** Escribe la temperatura de cada fase. */
  numeros?: boolean;
  /** Marca la fase B y a su gemela, la C. */
  marcas?: boolean;
  temps?: [number, number, number];
  titulo?: string;
  /** Pone A, B y C. En las miniaturas no se leen. */
  letras?: boolean;
  /** Dibuja la orilla de las piezas, para reconocer el tablero aunque todo esté del mismo color. */
  contorno?: boolean;
}

export default function Tablero({ id, tope, carga, sinColor, numeros, marcas, temps = FASES, titulo, letras = true, contorno }: TableroProps) {
  const [, b, c] = CONEXION;
  return (
    <svg viewBox={CUADRO_INTERRUPTOR} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <Calor id={`${id}f`} escala={{ piso: PISO_ESCALA, tope }} carga={carga / 100} sinColor={sinColor}>
        <Interruptor p={{ id: `${id}c`, calor: true }} temps={temps} />
      </Calor>
      {contorno && <Contorno />}
      {marcas && (
        <>
          <Une de={b} a={c} r={52} />
          <Anillo en={c} r={52} cual="gemelo" />
          <Anillo en={b} r={52} cual="este" />
        </>
      )}
      {letras && CONEXION.map(([x, y], i) => {
        const t = aCarga(temps[i], carga);
        return (
          <g key={i} transform={`translate(${Math.round(x)} ${Math.round(y)})`} textAnchor="middle" fontWeight="800">
            <rect x="-19" y="70" width="38" height="38" fill="#002338" />
            <text y="99" className="text-[24px] max-sm:text-[30px]" fill="#fff">{"ABC"[i]}</text>
            {numeros && (
              <>
                <rect x="-58" y="108" width="116" height="40" fill="#fff" stroke="#002338" strokeWidth="2" />
                <text y="137" className="text-[24px] max-sm:text-[30px] max-sm:tracking-[-.04em]" fill="#002338">{t.toFixed(1)} °C</text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
