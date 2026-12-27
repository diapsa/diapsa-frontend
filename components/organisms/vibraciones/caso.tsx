import type { CSSProperties } from "react";
import type { P3 } from "../refaccion/impulsor";
import { AZUL, HIERRO, vista, type Ojo } from "../balanceo/solidos";
import { Bloque, Raya, Tubo, type Capa } from "../termicas/trazos";
import { Motor } from "../sensores/cuerpos";
import { TrazoSello } from "../sensores/sellos";
import { Acelerometro, Flecha3D, NARANJA, Ruido, Tibio, conector, r1, sombra } from "./piezas";
import { Bandas, Base, CARA, DetalleReductor, GiroPolea, MotorConPoleas, PISO, Polea, RE, RM, RODAMIENTO, Reductor, XE, XM } from "./transmision";
import css from "./vibraciones.module.css";

/**
 * El caso que abre y cierra la página: un motor y su reductor unidos con poleas
 * y bandas, y el motor nuevo ya en su tarima. De frente, el desfase de las
 * poleas casi no se nota; desde arriba, en el desenlace, salta a la vista. Es
 * la misma máquina, con las mismas medidas. Ilustración: el desfase va
 * exagerado y no hay ninguna medida.
 */

/** Lo que se corre hacia atrás la polea del reductor. */
const DESFASE = -0.3;

const FRENTE: Ojo = { giro: 60, elevacion: 14, escala: 98, cx: 440, cy: 212 };
export const CUADRO_CASO = "0 0 640 400";
/** Solo la máquina, para el síntoma. */
const CUADRO_SINTOMA = "206 62 434 288";
const REF = "vb-caso";

/** Va una sola vez en la página, antes de los dibujos del caso. */
export function SurtidoCaso() {
  const o = FRENTE;
  const c: Capa = { id: "vbk" };
  const corrida: Ojo = { ...o };
  const l = vista(o);
  const [a, b] = [l.xy([0, 0, 0]), l.xy([0, 0, DESFASE])];
  const corre = `translate(${r1(b[0] - a[0])} ${r1(b[1] - a[1])})`;
  return (
    <svg width="0" height="0" style={{ position: "absolute", width: 0, height: 0 }} aria-hidden="true">
      <defs>
        <g id={REF}>
          <Base o={o} c={c} />
          <Reductor o={o} c={c} />
          <DetalleReductor o={o} c={c} />
          <MotorConPoleas o={o} c={c} />
          <g transform={corre}>
            <Polea o={corrida} c={c} id="p" x={XE} r={RE} parte="atras" />
          </g>
          <Polea o={o} c={c} id="q" x={XM} r={RM} parte="atras" />
          <Bandas o={o} dz={DESFASE} />
          <g transform={corre}>
            <Polea o={corrida} c={c} id="p" x={XE} r={RE} parte="frente" />
          </g>
          <Polea o={o} c={c} id="q" x={XM} r={RM} parte="frente" />
        </g>
      </defs>
    </svg>
  );
}

/** Los barrenos girando sobre las dos poleas. */
function Giros({ o }: { o: Ojo }) {
  const l = vista(o);
  const [a, b] = [l.xy([0, 0, 0]), l.xy([0, 0, DESFASE])];
  return (
    <>
      <g transform={`translate(${r1(b[0] - a[0])} ${r1(b[1] - a[1])})`}>
        <GiroPolea o={o} x={XE} r={RE} dura={1.575} />
      </g>
      <GiroPolea o={o} x={XM} r={RM} dura={1} />
    </>
  );
}

/* ---------- el motor nuevo ---------- */

const NUEVO = { en: [-2.95, -0.3, -0.42] as P3, r: 0.5, largo: 1.6, piso: -0.9, flecha: 0.3 };

function Tarima({ o, c }: { o: Ojo; c: Capa }) {
  const l = vista(o);
  const [x0, x1, z0, z1] = [NUEVO.en[0] - 0.68, NUEVO.en[0] + 0.68, -2.1, -0.28];
  const pino = { sombra: [150, 104, 52] as [number, number, number], claro: [240, 212, 164] as [number, number, number] };
  return (
    <>
      {[x0 + 0.02, (x0 + x1) / 2 - 0.08, x1 - 0.18].reverse().map((x) => (
        <Bloque key={x} c={c} l={l} t={pino} x={[x, x + 0.16]} y={[PISO - 0.16, -1]} z={[z0, z1]} luz={-0.14} />
      ))}
      {[0, 1, 2, 3, 4].map((k) => {
        const z = z0 + (k * (z1 - z0 - 0.26)) / 4;
        return <Bloque key={k} c={c} l={l} t={pino} x={[x0, x1]} y={[-1, -0.9]} z={[z, z + 0.26]} />;
      })}
    </>
  );
}

/** Con su etiqueta colgada y una eslinga que solo sale cuando lo levantan. */
function MotorNuevo({ o, c, fijo = false }: { o: Ojo; c: Capa; fijo?: boolean }) {
  const l = vista(o);
  const [x, y, z] = NUEVO.en;
  const oreja = l.xy([x, y + NUEVO.r + 0.1, z - 0.8]);
  const cuelga = l.xy([x - 0.42, y + 0.28, z - 0.18]);
  return (
    <g className={fijo ? undefined : css.nuevo}>
      {!fijo && <path className={css.eslinga} d={`M${r1(oreja[0])} ${r1(oreja[1])}V${r1(oreja[1] - 190)}`} stroke="#fff" strokeWidth="5" />}
      <Motor {...NUEVO} o={o} c={c} id="n" />
      <Tubo c={c} id="no" l={vista(o, [x, y + NUEVO.r + 0.07, z - 0.8])} t={HIERRO} r={0.1} de={-0.03} a={0.03} />
      <Raya c={c} d={l.linea([[x - 0.09, y + 0.05, z + 0.12], [x - 0.09, y + 0.05, z + 0.28]])} ancho={3} />
      <g transform={`translate(${r1(cuelga[0])} ${r1(cuelga[1])}) rotate(-7)`}>
        <path d="M0 0C-4 12 -10 16 -14 24" fill="none" stroke="#fff" strokeWidth="2.4" />
        <path d="M-68 20H36V68H-68L-83 44z" fill={NARANJA} stroke={AZUL} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="-66" cy="44" r="4" fill={AZUL} />
        <text x="-13" y="54" textAnchor="middle" fontSize="28.5" fontWeight="800" fill={AZUL}>Nuevo</text>
      </g>
    </g>
  );
}

/* ---------- apertura ---------- */

interface EscenaProps {
  titulo?: string;
  /** Color del piso: claro sobre marino, marino sobre blanco. */
  sobre?: "marino" | "blanco";
}

/**
 * El motor que ya iban a cambiar. Afuera, `data-elige="cambia"` levanta el
 * nuevo y `data-elige="mide"` baja el acelerómetro. Necesita SurtidoCaso.
 */
export function EscenaCaso({ titulo, sobre = "marino" }: EscenaProps) {
  const o = FRENTE;
  const l = vista(o);
  const suena = l.xy([RODAMIENTO[0], RODAMIENTO[1] + 0.12, RODAMIENTO[2]]);
  const cable = conector(o, RODAMIENTO, 1.15);
  const tinta = sobre === "marino" ? "#7fb0cd" : AZUL;
  return (
    <svg viewBox={CUADRO_CASO} className={`${css.reloj} block h-auto w-full`} role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {sombra(o, [0, PISO - 0.2, -0.7], 226, 70, tinta, 0.2)}
      {sombra(o, [NUEVO.en[0], PISO - 0.2, -1.15], 118, 44, tinta, 0.2)}
      <g className={css.tiembla}>
        <use href={`#${REF}`} />
        <Giros o={o} />
      </g>
      <g className={css.suena}>
        <Ruido en={suena} k={0.92} />
      </g>
      <g className={css.mide}>
        <path d={`M${r1(cable[0])} ${r1(cable[1])}C${r1(cable[0])} ${r1(cable[1] - 60)} ${r1(cable[0] - 60)} ${r1(cable[1] - 44)} ${r1(cable[0] - 84)} ${r1(cable[1] - 130)}`} fill="none" stroke={sobre === "marino" ? "#fff" : AZUL} strokeWidth="4" strokeLinecap="round" />
        <Acelerometro c={{ id: "vbka" }} id="s" o={o} en={RODAMIENTO} k={1.15} />
      </g>
      <Tarima o={o} c={{ id: "vbkt" }} />
      <MotorNuevo o={o} c={{ id: "vbkn" }} />
    </svg>
  );
}

/* ---------- por fuera ---------- */

/**
 * La máquina y su ruido. Se repite igual con el nombre de cada falla, porque
 * por fuera se ve igual. El calor no se pinta: en el caso lo encuentra la
 * termografía.
 */
export function Sintoma() {
  const [x, y] = vista(FRENTE).xy(RODAMIENTO);
  return (
    <svg viewBox={CUADRO_SINTOMA} className="block h-auto w-full" aria-hidden="true">
      {sombra(FRENTE, [0, PISO - 0.2, -0.7], 206, 66)}
      <use href={`#${REF}`} />
      <Ruido en={[x, y - 10]} k={1.15} />
    </svg>
  );
}

/* ---------- desenlace, visto desde arriba ---------- */

const ARRIBA: Ojo = { giro: 72, elevacion: 52, escala: 100, cx: 426, cy: 214 };
export const CUADRO_ARRIBA = "0 0 640 440";

/**
 * La misma máquina desde arriba. `data-paso`, afuera, va de 1 a 4: el calor, la
 * desalineación, el rodamiento sano y ya alineada. Sin él se ve corregida, con
 * la huella de dónde estaba la polea y las marcas de las tres pruebas.
 */
export function EscenaCasoArriba({ titulo, sobre = "marino" }: EscenaProps) {
  const o = ARRIBA;
  const c: Capa = { id: "vbu" };
  const l = vista(o);
  const e = vista(o, [XE, 0, 0]);
  const [a, b] = [l.xy([0, 0, 0]), l.xy([0, 0, DESFASE - 0.06])];
  const mover = { "--corre": `${r1(b[0] - a[0])}px ${r1(b[1] - a[1])}px` } as CSSProperties;
  const huella = `translate(${r1(b[0] - a[0])} ${r1(b[1] - a[1])})`;
  const laser = l.linea([[XM + 0.1, 0.1, CARA + 0.1], [XE + RE + 0.35, 0.1, CARA + 0.1]]);
  const cara = l.xy([XE + RE * 0.72, 0.1, CARA + DESFASE - 0.06]);
  const plano = l.xy([XE + RE * 0.72, 0.1, CARA + 0.1]);
  const rod = l.xy([RODAMIENTO[0], RODAMIENTO[1] - 0.02, RODAMIENTO[2]]);
  const tinta = sobre === "marino" ? "#7fb0cd" : AZUL;
  const contorno = `${e.linea(e.circulo(RE, CARA, 44), true)}${e.linea(e.circulo(RE, 0, 44), true)}`;
  return (
    <svg viewBox={CUADRO_ARRIBA} className={`${css.reloj} block h-auto w-full`} role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {sombra(o, [0, PISO - 0.2, -0.7], 214, 172, tinta, 0.16)}
      {sombra(o, [NUEVO.en[0], PISO - 0.2, -1.1], 104, 112, tinta, 0.16)}
      <Base o={o} c={c} />
      <g className={css.tiemblaPaso}>
        <Reductor o={o} c={c} />
        <g className={css.corre} style={mover}>
          <Polea o={o} c={c} id="p" x={XE} r={RE} parte="atras" />
        </g>
        <MotorConPoleas o={o} c={c} />
        <g className={css.calor}>
          <Tibio id="vbucalor" en={rod} rx={58} ry={34} />
        </g>
        <Polea o={o} c={c} id="q" x={XM} r={RM} parte="atras" />
        <Bandas o={o} dz={DESFASE - 0.06} className={css.desviada} />
        <Bandas o={o} className={css.enLinea} />
        <g className={css.corre} style={mover}>
          <Polea o={o} c={c} id="p" x={XE} r={RE} parte="frente" />
        </g>
        <Polea o={o} c={c} id="q" x={XM} r={RM} parte="frente" />
      </g>
      {/* de dónde venía */}
      <path className={css.antes} d={contorno} transform={huella} fill="none" stroke={NARANJA} strokeWidth="2.6" strokeDasharray="7 6" />
      {/* la línea que deben seguir las dos poleas, y cuánto le falta */}
      <g className={css.laser}>
        <path d={laser} stroke={AZUL} strokeWidth="8" strokeLinecap="round" />
        <path d={laser} stroke={NARANJA} strokeWidth="4.4" strokeLinecap="round" />
        <g className={css.desviada}>
          <path d={`M${r1(cara[0])} ${r1(cara[1])}L${r1(plano[0])} ${r1(plano[1])}`} stroke="#fff" strokeWidth="9" strokeLinecap="round" />
          <path d={`M${r1(cara[0])} ${r1(cara[1])}L${r1(plano[0])} ${r1(plano[1])}`} stroke="#c81e1e" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
      <g className={css.axial}>
        <Flecha3D o={o} en={[XM - 0.95, 0.2, -1.1]} dir={[0, 0, 0.62]} ancho={14} />
      </g>
      <g className={css.sano} transform={`translate(${r1(rod[0])} ${r1(rod[1])}) scale(1.15)`}>
        <TrazoSello clase="bien" />
      </g>
      <Tarima o={o} c={{ id: "vbut" }} />
      <MotorNuevo o={o} c={{ id: "vbun" }} fijo />
    </svg>
  );
}

