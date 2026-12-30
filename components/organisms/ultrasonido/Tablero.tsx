import { memo } from "react";
import { Candado } from "../arco/piezas";
import { ACERO, AZUL, Arcos, CLARA, Detector, GOMA, L, LAMINA, Metal, NARANJA, OSCURO, PINTADO, SOMBRA, Tubo, fina, r1 } from "./piezas";
import css from "./ultrasonido.module.css";

/**
 * Tablero de media tensión, cerrado. Se escucha desde lejos: el detector corre
 * de este lado de la línea del piso y nunca la cruza. En la libranza el orden
 * es fijo: se bloquea lo que lo alimenta, se pone a tierra y hasta entonces se
 * abre la puerta. No va a escala y no dice a qué distancia pararse.
 */

export const ANCHO = 720;
export const ALTO = 444;
export const aPantalla = (x: number) => 360 + (x - 50) * 3.6;
export const deAncho = (px: number) => (px - 360) / 3.6 + 50;

const W = 116;
const [X0, Y0, PISO] = [360 - W * 1.5, 14, 252];
const FONDO = "#f7fafc";
const LINEA = 286;
const BOCA = 300;
/** El detector va más cerca del lector que el tablero, y cabe con su mano. */
const K = 0.84;

const Rejilla = ({ x, y, w, n = 4 }: { x: number; y: number; w: number; n?: number }) => (
  <>
    <rect x={x - 5} y={y - 5} width={w + 10} height={n * 7 + 5} rx="2" fill="#bfd0dc" {...fina} />
    {Array.from({ length: n }, (_, i) => (
      <path key={i} d={`M${x} ${y + 1 + i * 7}H${x + w}`} stroke={OSCURO} strokeWidth="3.4" strokeLinecap="round" />
    ))}
  </>
);

const Aviso = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) scale(1.35)`}>
    <path d="M0 -9L10 8H-10Z" fill="#ffd23f" stroke={AZUL} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M1.6 -4L-2.4 2H.6L-1 6L3.4 .4H.4Z" fill={AZUL} />
  </g>
);

/** Hoja de la puerta grande, con su rejilla, mirilla y manija. Origen: arriba a la izquierda. */
const Hoja = () => (
  <>
    <rect width="100" height="164" fill={CLARA} {...L} />
    <path d="M4.5 160V4.5H96" fill="none" stroke="#fff" strokeWidth="3" />
    <path d="M95.5 5V159.5H5" fill="none" stroke={SOMBRA} strokeWidth="3" />
    <Rejilla x={24} y={16} w={52} />
    <rect x="30" y="54" width="40" height="26" rx="3" fill="#8fb4c8" {...L} strokeWidth="2.1" />
    <path d="M35 74L50 59M43 76L60 59" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
    <Aviso x={50} y={101} />
    <path d="M85 74V100" stroke={AZUL} strokeWidth="8" strokeLinecap="round" />
    <path d="M85 74V100" stroke={SOMBRA} strokeWidth="3.6" strokeLinecap="round" />
    <Rejilla x={24} y={129} w={52} n={3} />
  </>
);

const Cuerpo = memo(function Cuerpo({ id }: { id: string }) {
  return (
    <>
      <path d={`M0 ${PISO}H${ANCHO}V${ALTO}H0Z`} fill="#c9dae6" />
      <path d={`M0 ${PISO}H${ANCHO}`} stroke={AZUL} strokeWidth="2" opacity=".35" />
      {/* charola de cables, del interruptor al tablero */}
      <Tubo d={`M84 90V62Q84 42 104 42H${X0 + 4}`} w={11} />
      {/* el interruptor que lo alimenta */}
      <path d={`M128 84l9 7V${PISO}h-9Z`} fill={SOMBRA} {...L} />
      <rect x="40" y="84" width="88" height={PISO - 84} fill={`url(#${id}-lamina)`} {...L} />
      <rect x="48" y="93" width="72" height="142" fill={CLARA} {...fina} />
      <Aviso x={84} y={111} />
      <rect x="58" y="129" width="52" height="58" rx="3" fill={GOMA} {...L} />
      <rect x="40" y={PISO - 10} width="88" height="10" fill={AZUL} />
      {/* el tablero: un mueble, tres celdas */}
      <path d={`M${X0 + W * 3} ${Y0}l11 9V${PISO}h-11Z`} fill={SOMBRA} {...L} />
      <rect x={X0} y={Y0} width={W * 3} height={PISO - Y0} fill={`url(#${id}-lamina)`} {...L} />
      {[0, 1, 2].map((i) => {
        const x = X0 + i * W;
        return (
          <g key={i}>
            {i > 0 && <path d={`M${x} ${Y0}V${PISO}`} {...L} />}
            {/* celda de control: medidor, luces y perilla */}
            <rect x={x + 8} y={Y0 + 9} width="100" height="46" fill={CLARA} {...fina} />
            <rect x={x + 17} y={Y0 + 18} width="30" height="26" rx="2" fill="#16384b" {...fina} />
            <path d={`M${x + 22} ${Y0 + 36}l6 -8 5 5 8 -9`} fill="none" stroke="#8fd0ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={x + 62} cy={Y0 + 26} r="4.6" fill="#c81e1e" {...fina} className={css.luz} />
            <circle cx={x + 62} cy={Y0 + 39} r="4.6" fill="#b9cad5" {...fina} />
            <circle cx={x + 86} cy={Y0 + 32} r="9" fill={GOMA} {...L} strokeWidth="2" />
            <path d={`M${x + 86} ${Y0 + 25}V${Y0 + 33}`} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
            {i !== 1 && (
              <g transform={`translate(${x + 8} ${Y0 + 64})`}>
                <Hoja />
              </g>
            )}
          </g>
        );
      })}
      <rect x={X0} y={PISO - 10} width={W * 3} height="10" fill={AZUL} />
      {/* de aquí no se pasa */}
      <path d={`M96 ${LINEA}H640`} stroke="#fff" strokeWidth="11" strokeLinecap="round" />
      <path d={`M96 ${LINEA}H640`} stroke={NARANJA} strokeWidth="6.4" strokeDasharray="20 13" strokeLinecap="butt" />
    </>
  );
});

const FASES = [25, 50, 75];
/** Aislador de resina, con sus faldones. */
const Aislador = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-5 50H5L6.4 98H-6.4Z" fill="#8b4a2b" stroke={AZUL} strokeWidth="1.8" />
    {[57, 67, 77, 87].map((y) => (
      <path key={y} d={`M-6 ${y - 2.6}H6L9.6 ${y + 3}H-9.6Z`} fill="#b86a42" stroke={AZUL} strokeWidth="1.7" strokeLinejoin="round" />
    ))}
    <path d="M-2.6 54V94" stroke="#e8b08c" strokeWidth="1.8" strokeLinecap="round" />
  </g>
);

/** Lo que hay detrás de la puerta 2: barras, aisladores y terminales. Primero con polvo; luego, limpio. */
const Dentro = () => (
  <>
    <rect width="100" height="164" fill={OSCURO} {...L} />
    <path d="M3 161V3H97" fill="none" stroke="#0a1f2d" strokeWidth="6" />
    {/* tres barras, una por fase: nunca se tocan */}
    {FASES.map((x, i) => {
      const barra = `M96 ${13 + i * 12}H${x}V52`;
      return (
        <g key={x} fill="none" strokeLinejoin="round">
          <path d={barra} stroke="#5b2f12" strokeWidth="8" />
          <path d={barra} stroke="#c9793a" strokeWidth="5.2" />
          <path d={barra} stroke="#f0b487" strokeWidth="1.4" />
        </g>
      );
    })}
    {FASES.map((x) => (
      <g key={x}>
        <Aislador x={x} />
        {/* la terminal del cable */}
        <path d={`M${x - 4} 98H${x + 4}V108H${x - 4}Z`} fill="#c9793a" stroke={AZUL} strokeWidth="1.6" />
        <path d={`M${x - 4.4} 108H${x + 4.4}L${x + 7} 122L${x + 5} 163H${x - 5}L${x - 7} 122Z`} fill="#33505f" stroke="#06151f" strokeWidth="1.6" />
        <path d={`M${x - 2.4} 112V160`} stroke="#7d9aaa" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    ))}
    {/* el polvo */}
    <g className={css.polvo}>
      <path d="M3 3H97V161H3Z" fill="#b7a98f" opacity=".32" />
      {FASES.map((x) => (
        <path key={x} d={`M${x - 11} 60q5 -9 11 -7q8 -3 11 6q5 8 0 14q3 9 -3 15q-8 8 -16 1q-6 -7 -3 -14q-4 -8 0 -15Z`} fill="#cdbf9f" opacity=".8" />
      ))}
      <path d="M16 71l4 3M30 83l4 2M42 66l3 4M56 84l-4 3M68 70l5 2M80 86l-4 2M48 92l4 2M24 92l3 2" stroke="#8d7f61" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  </>
);

interface Props {
  id: string;
  x: number;
  nivel: number;
  alto: boolean;
  /** Ya se oyó la puerta 2. */
  oida: boolean;
  libranza: boolean;
  alt: string;
}

export default function Tablero({ id, x, nivel, alto, oida, libranza, alt }: Props) {
  const cx = r1(aPantalla(x));
  const rejilla = Y0 + 64 + 30;
  return (
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="block h-auto w-full" role="img" aria-label={alt} data-libranza={libranza || undefined}>
      <defs>
        <Metal id={`${id}-lamina`} de={[LAMINA, CLARA, LAMINA, "#b4c6d2"]} />
        <Metal id={`${id}-acero`} de={ACERO} />
        <Metal id={`${id}-pintado`} de={PINTADO} />
      </defs>
      <g className={css.cerca}>
        <Cuerpo id={id} />

        {/* palanca del interruptor: arriba con energía, abajo sin ella */}
        <circle cx="84" cy="158" r="13" fill={SOMBRA} {...L} />
        <g className={css.manija} style={{ transformOrigin: "84px 158px" }}>
          <path d="M84 158V135" stroke={AZUL} strokeWidth="14" strokeLinecap="round" />
          <path d="M84 158V135" stroke="#c81e1e" strokeWidth="9" strokeLinecap="round" />
          <path d="M82 155V136" stroke="#ff8f86" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        {libranza && (
          <>
            <Candado en={[84, 171]} k={0.92} className={css.candado} />
            {/* las tres pinzas, a la barra de tierra */}
            <g className={css.tierra}>
              <g transform="translate(0 -27)">
                <path d="M150 292H232" stroke={AZUL} strokeWidth="11" strokeLinecap="round" />
                <path d="M150 292H232" stroke="#c9793a" strokeWidth="6.4" strokeLinecap="round" />
                {[0, 1, 2].map((i) => (
                  <g key={i}>
                    <path d={`M137 ${216 + i * 14}C${156 + i * 10} ${214 + i * 12} ${160 + i * 26} ${240 + i * 6} ${164 + i * 26} 287`} fill="none" stroke={AZUL} strokeWidth="7" strokeLinecap="round" />
                    <path d={`M137 ${216 + i * 14}C${156 + i * 10} ${214 + i * 12} ${160 + i * 26} ${240 + i * 6} ${164 + i * 26} 287`} fill="none" stroke="#2f9e54" strokeWidth="3.8" strokeLinecap="round" />
                    <path d={`M${158 + i * 26} 282H${170 + i * 26}V296H${158 + i * 26}Z`} fill={`url(#${id}-acero)`} {...fina} />
                    <rect x="128" y={210 + i * 14} width="13" height="11" rx="2" fill={`url(#${id}-acero)`} {...fina} />
                  </g>
                ))}
                <path d="M191 297V300M181 301H201M185 306H197" stroke={AZUL} strokeWidth="2.6" strokeLinecap="round" />
              </g>
            </g>
          </>
        )}

        {/* la puerta 2 */}
        <g transform={`translate(${X0 + W + 8} ${Y0 + 64})`}>
          {libranza ? (
            <>
              <Dentro />
              <g className={css.abre}>
                <path d="M0 0L-40 13V181L0 164Z" fill={CLARA} {...L} />
                <path d="M-6 9L-34 19V168L-6 155Z" fill="none" stroke={SOMBRA} strokeWidth="2.4" />
                <path d="M-33 84V106" stroke={AZUL} strokeWidth="5" strokeLinecap="round" />
              </g>
              {/* cerrada hasta que ya hay candado y puesta a tierra */}
              <g className={css.cerrada}>
                <Hoja />
              </g>
            </>
          ) : (
            <Hoja />
          )}
        </g>
      </g>

      {!libranza && (
        <>
          {/* hasta dónde alcanza a oír */}
          <path d={`M${cx - 17} ${BOCA + 2}L${cx - 38} ${rejilla}H${cx + 38}L${cx + 17} ${BOCA + 2}Z`} fill={alto ? NARANJA : FONDO} fillOpacity={alto ? 0.26 : 0.4} />
          <path d={`M${cx - 17} ${BOCA + 2}L${cx - 38} ${rejilla}M${cx + 17} ${BOCA + 2}L${cx + 38} ${rejilla}`} stroke={AZUL} strokeWidth="2.6" strokeDasharray="2 8" strokeLinecap="round" />
          <Arcos en={[aPantalla(50) - 24, rejilla]} cuantos={3} hacia={180} ve={oida} />
          <Arcos en={[aPantalla(50) + 24, rejilla]} cuantos={3} hacia={0} ve={oida} />
          <g transform={`translate(${cx} ${BOCA}) scale(${K})`}>
            <Detector id={`${id}-det`} punta="larga" nivel={nivel / 60} alto={alto} />
          </g>
        </>
      )}
    </svg>
  );
}
