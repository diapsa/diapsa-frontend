import { tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO } from "../balanceo/solidos";
import { Abrazadera, CAPAS, Cable, Piedras, Reparto, Sello, Varilla, suave, type EstadoVarilla, type XY } from "./suelo";
import css from "./tierras.module.css";

/**
 * Dos registros iguales por fuera y su corte bajo tierra, vistos de frente. El
 * brocal, la tapa, la conexión y la cabeza del electrodo salen de la misma pieza
 * en los dos: la única diferencia está enterrada. Aquí van también el registro
 * corregido y el que se mide por caída de potencial.
 *
 * Cada registro se dibuja con su centro en x = 0 y el ras del suelo en y = 0.
 */

const [BOCA, POZO, V0, V1] = [62, 84, 6, 272];
const YC = 32;
const linea = { stroke: AZUL, strokeWidth: 1.3, strokeLinejoin: "round" } as const;

/* ---------- piezas ---------- */

/** El brocal de concreto, como se ve desde afuera. */
function Brocal() {
  return (
    <>
      <path d="M-86 -86H86L98 -24H-98z" fill={tono(HIERRO, 0.8)} {...linea} />
      <path d="M-98 -24H98V0H-98z" fill={tono(ACERO, 0.55)} {...linea} />
      <path d="M-97 -23H97" stroke="#fff" strokeWidth="1.8" opacity=".8" />
      <path d="M-80 -8l9 -5 7 4M58 -9l8 3 11 -6" fill="none" stroke={AZUL} strokeWidth="1" opacity=".35" />
      <ellipse cy="-54" rx={BOCA} ry="23" fill="#0a2536" {...linea} />
    </>
  );
}

function Tapa() {
  return (
    <>
      <path d="M-70 -60V-51A70 26 0 0 0 70 -51V-60z" fill={tono(MARINO, 0.24)} {...linea} />
      <ellipse cy="-60" rx="70" ry="26" fill={tono(MARINO, 0.72)} {...linea} />
      <ellipse cy="-60.6" rx="58" ry="20.5" fill="none" stroke={AZUL} strokeWidth="1.2" opacity=".5" />
      <path d="M-15 -57V-66Q-15 -70 -11 -70H11Q15 -70 15 -66V-57" fill="none" stroke={AZUL} strokeWidth="6.5" strokeLinecap="round" />
      <path d="M-15 -57V-66Q-15 -70 -11 -70H11Q15 -70 15 -66V-57" fill="none" stroke={tono(HIERRO, 0.85)} strokeWidth="3.4" strokeLinecap="round" />
    </>
  );
}

/** El corte: pozo, electrodo y conexión. `id` separa los degradados. */
function Corte({ id, estado }: { id: string; estado: EstadoVarilla }) {
  const pozo = `M${-BOCA} -54V${POZO}A${BOCA} 15 0 0 0 ${BOCA} ${POZO}V-54A${BOCA} 23 0 0 0 ${-BOCA} -54z`;
  return (
    <>
      <path d={`M-98 0H98V${POZO + 24}H-98z`} fill={tono(ACERO, 0.42)} {...linea} />
      <path d={[-90, -82, -74, 76, 84, 92].map((x) => `M${x} ${POZO + 14}L${x + 3} 6`).join("")} stroke={AZUL} strokeWidth="1" opacity=".3" />
      <linearGradient id={`${id}p`}>
        <stop offset="0" stopColor="#0a2536" />
        <stop offset=".5" stopColor="#46708b" />
        <stop offset="1" stopColor="#0f3147" />
      </linearGradient>
      <path d={pozo} fill={`url(#${id}p)`} {...linea} />
      <path d={`M${-BOCA} -6A${BOCA} 18 0 0 0 ${BOCA} -6M${-BOCA} 40A${BOCA} 16 0 0 0 ${BOCA} 40`} fill="none" stroke={AZUL} strokeWidth="1" opacity=".45" />
      <ellipse cy={POZO} rx={BOCA} ry="15" fill={CAPAS[0]} stroke={AZUL} strokeWidth="1" />
      <Varilla id={id} x={0} y0={V0} y1={V1} w={8} estado={estado} dano={0.44} />
    </>
  );
}

const CABLE = suave([[-196, 50], [-104, 50], [-40, YC], [-6, YC]]);

/* ---------- terreno a todo lo ancho ---------- */

/** A qué profundidad empieza cada capa. */
const HONDURAS = [0, 132, 250];

/** El terreno sigue de lado a lado de la pantalla: el dibujo se deja desbordar. */
export function Suelo({ y, hasta, difumina, id }: { y: number; hasta: number; difumina?: boolean; id: string }) {
  const xs = Array.from({ length: 51 }, (_, k) => -1600 + k * 80);
  const borde = (k: number): XY[] => xs.map((x) => [x, y + HONDURAS[k] + (k ? 11 * Math.sin(x / 74 + k * 2) + 6 * Math.sin(x / 31 + k) : 0)]);
  /** Solo las capas que alcanzan a verse. */
  const capas = HONDURAS.filter((q) => y + q < hasta).length;
  const cuerpo = (
    <>
      <linearGradient id={`${id}-ras`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2b6486" stopOpacity="0" />
        <stop offset="1" stopColor="#3f7c9f" />
      </linearGradient>
      <path d={`M-1600 ${y - 104}H2400V${y}H-1600z`} fill={`url(#${id}-ras)`} />
      {CAPAS.slice(0, capas).map((c, k) => (
        <path key={c} d={`${suave(borde(k), 40)}V${hasta}H-1600z`} fill={c} />
      ))}
      {[1, 2].slice(0, capas - 1).map((k) => (
        <path key={k} d={suave(borde(k), 40)} fill="none" stroke="#5b93b3" strokeWidth="1.4" opacity=".45" />
      ))}
      <Piedras x={[-1560, 2360]} y={[y + 34, Math.min(y + 300, hasta - 24)]} n={70} semilla={2} />
      <path d={`M-1600 ${y}H2400`} stroke="#a9cfe4" strokeWidth="2.4" />
    </>
  );
  if (!difumina) return cuerpo;
  return (
    <>
      <linearGradient id={`${id}-orilla`} gradientUnits="userSpaceOnUse" x1="-190" y1="0" x2="-10" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#fff" />
      </linearGradient>
      <mask id={`${id}-orilla-m`} maskUnits="userSpaceOnUse" x="-1600" y="0" width="4000" height={hasta}>
        <path d={`M-1600 0H2400V${hasta}H-1600z`} fill={`url(#${id}-orilla)`} />
      </mask>
      <g mask={`url(#${id}-orilla-m)`}>{cuerpo}</g>
    </>
  );
}

/* ---------- surtido ---------- */

/** Las piezas de los registros, una sola vez. Va antes de cualquiera de los dibujos de abajo. */
export function SurtidoRegistros() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <g id="tf-r-brocal">
          <Brocal />
        </g>
        <g id="tf-r-tapa">
          <Tapa />
        </g>
        <g id="tf-r-sano">
          <Corte id="tfrs" estado="sano" />
        </g>
        <g id="tf-r-corroido">
          <Corte id="tfrc" estado="corroido" />
        </g>
        {/* el cable llega de la red de la planta: por la izquierda se pierde en el terreno */}
        <linearGradient id="tf-llega" gradientUnits="userSpaceOnUse" x1="-196" y1="0" x2="-140" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id="tf-llega-m" maskUnits="userSpaceOnUse" x="-200" y="0" width="220" height="80">
          <path d="M-200 0H20V80H-200z" fill="url(#tf-llega)" />
        </mask>
        <g id="tf-r-cable">
          <g mask="url(#tf-llega-m)">
            <Cable d={CABLE} ancho={7.5} />
          </g>
        </g>
        <g id="tf-r-abrazadera">
          <Abrazadera x={0} y={YC} w={8} />
        </g>
        <g id="tf-r-reparto">
          <Reparto x={0} y0={132} y1={V1 - 14} paso={16} />
        </g>
        <g id="tf-r-atorada">
          <Reparto x={0} y0={106} y1={140} paso={17} capas={1} />
        </g>
      </defs>
    </svg>
  );
}

/* ---------- ¿cuál es el malo? ---------- */

const SUELO = 200;
const CENTROS = { a: 196, b: 454 } as const;
/** Dónde se lee cada valor: junto a su electrodo, hacia la orilla. */
const LECTURAS = { a: 80 - CENTROS.a, b: 570 - CENTROS.b } as const;

export interface LecturaRegistro {
  /** "Registro A" */
  nombre: string;
  /** "1.70 Ω" */
  valor: string;
  /** "Cumple" o "No cumple" */
  estado: string;
}

/**
 * Los dos registros. Quien lo contenga manda con `data-a` y `data-b`: con "no",
 * ese registro está tapado y su terreno cerrado; con cualquier otra cosa, o sin
 * el atributo, está abierto y medido (así se ve sin JavaScript).
 *
 * El terreno se desborda a los lados: el contenedor debe recortar.
 */
export function DibujoDosRegistros({ a, b, hastaAqui }: { a: LecturaRegistro; b: LecturaRegistro; hastaAqui: string[] }) {
  return (
    <svg viewBox={CUADRO_REGISTROS} className="h-auto w-full" style={{ overflow: "visible" }} aria-hidden="true">
      <Suelo id="tfa" y={SUELO} hasta={760} difumina />
      {/* hasta dónde alcanza la vista cuando se quita la tapa */}
      <g className={css.hastaVe} fontSize="26" fontWeight="700" textAnchor="middle" fill="#fff">
        <path d={`M70 ${SUELO + POZO + 24}H580`} stroke="#fff" strokeWidth="2.4" strokeDasharray="8 7" opacity=".8" />
        {hastaAqui.map((r, i) => (
          <text key={r} x={(CENTROS.a + CENTROS.b) / 2} y={SUELO + POZO + 54 + i * 28}>
            {r}
          </text>
        ))}
      </g>
      {([["a", a], ["b", b]] as const).map(([k, r]) => (
        <g key={k} className={k === "a" ? css.ladoA : css.ladoB} transform={`translate(${CENTROS[k]} ${SUELO})`}>
          <use href="#tf-r-brocal" />
          <g className={css.corte}>
            <use href={k === "a" ? "#tf-r-sano" : "#tf-r-corroido"} />
          </g>
          <g className={css.electrico}>
            <use href="#tf-r-cable" />
            <use href="#tf-r-abrazadera" />
          </g>
          <use href={k === "a" ? "#tf-r-reparto" : "#tf-r-atorada"} className={css.suelta} />
          <g className={css.tapa}>
            <use href="#tf-r-tapa" />
          </g>
          <text y="-112" textAnchor="middle" fontSize="26" fontWeight="700" fill="#fff">
            {r.nombre}
          </text>
          <g className={css.lectura} textAnchor="middle" fill="#fff">
            <Sello x={LECTURAS[k]} y={142} cumple={k === "a"} r={21} />
            <text x={LECTURAS[k]} y="210" fontSize="44" fontWeight="800" letterSpacing="-1">
              {r.valor}
            </text>
            <text x={LECTURAS[k]} y="242" fontSize="26" fontWeight="700">
              {r.estado}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

export const CUADRO_REGISTROS = "0 0 650 504";
/** Dónde quedan las tapas, en porcentaje del dibujo: para poner ahí los botones. */
export const TAPAS = {
  a: { left: ((CENTROS.a - 100) / 650) * 100, top: ((SUELO - 90) / 504) * 100, width: (200 / 650) * 100, height: (94 / 504) * 100 },
  b: { left: ((CENTROS.b - 100) / 650) * 100, top: ((SUELO - 90) / 504) * 100, width: (200 / 650) * 100, height: (94 / 504) * 100 },
};

/* ---------- corregido y vuelto a medir ---------- */

const NUEVOS = [-168, 168];

/**
 * El registro B, antes y después. Manda `data-estado`: "falla" (o sin atributo)
 * es antes; "bien", con dos electrodos más en paralelo, la tapa puesta y una
 * etiqueta con el valor nuevo.
 */
export function DibujoCorreccion({ valor }: { valor: string }) {
  return (
    <svg viewBox="0 40 560 400" className="h-auto w-full" aria-hidden="true">
      <Suelo id="tfm" y={150} hasta={760} />
      <g transform="translate(280 150)">
        <use href="#tf-r-brocal" />
        <use href="#tf-r-corroido" />
        <g className={css.soloBien}>
          <g className={css.corre}>
            <Cable d={suave([[-900, 50], [-104, 50], [-40, YC], [-6, YC]])} ancho={7.5} />
            <Cable d={suave([[6, YC], [40, YC], [104, 50], [NUEVOS[1], 50]])} ancho={7.5} />
          </g>
          {NUEVOS.map((x) => (
            <g key={x}>
              <g className={css.reparte}>
                <Reparto x={x} y0={92} y1={258} paso={17} />
              </g>
              <g className={css.clava}>
                <Varilla id={`tfc${x > 0 ? "d" : "i"}`} x={x} y0={34} y1={V1} w={8} />
                <Abrazadera x={x} y={50} w={8} />
              </g>
            </g>
          ))}
        </g>
        <g className={css.soloFalla}>
          <use href="#tf-r-cable" />
          <use href="#tf-r-atorada" />
        </g>
        <use href="#tf-r-abrazadera" />
        <g className={css.soloFalla}>
          <g transform="translate(118 18) rotate(15 0 -54)">
            <use href="#tf-r-tapa" />
          </g>
        </g>
        <g className={css.soloBien}>
          <g className={css.tapaVuelve}>
            <use href="#tf-r-tapa" />
          </g>
          <g className={css.reparte}>
            {/* etiqueta con su valor, sujeta al brocal */}
            <path d="M118 -12Q112 -34 82 -36" fill="none" stroke={AZUL} strokeWidth="2.2" />
            <g transform="translate(66 -14) rotate(3)">
              <path d="M-52 -19H46L58 -5V9L46 21H-52z" fill="#fff" {...linea} />
              <circle cx="46" cy="1" r="3.4" fill={AZUL} />
              <text x="-5" y="9.5" fontSize="25" fontWeight="800" textAnchor="middle" fill={AZUL}>
                {valor}
              </text>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
