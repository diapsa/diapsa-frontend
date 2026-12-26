import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, Caja, Cil, HIERRO, Hueco, MARINO, NARANJA, barrenos, rayas, vista, type Ojo } from "./solidos";
import { Rueda } from "./Piezas";
import type { ClaveCausa } from "@/types/servicio";
import css from "./balanceo.module.css";

/**
 * El mismo motor con las tres causas: mal alineado con su bomba, con la polea
 * del equipo fuera de plano y con un ventilador cargado de un lado. Cada
 * dibujo trae los dos estados; cuál se ve lo decide el interruptor de Causas
 * (clases `falla` y `bien` de balanceo.module.css). El defecto va exagerado.
 */

const LADO: Ojo = { giro: 25, elevacion: 15, escala: 58, cx: 212, cy: 150 };
const eje = { stroke: NARANJA, strokeWidth: 3, strokeDasharray: "10 5", strokeLinecap: "butt", fill: "none" } as const;
const halo = { ...eje, stroke: "#fff", strokeWidth: 6, strokeDasharray: undefined, opacity: 0.8 } as const;

/** Rayitas que dicen "esto vibra". */
const Temblor = ({ d }: { d: string }) => <path className={css.falla} d={d} fill="none" stroke={NARANJA} strokeWidth="3" strokeLinecap="round" />;

function Motor({ l, id, r, de, a }: { l: ReturnType<typeof vista>; id: string; r: number; de: number; a: number }) {
  return (
    <>
      <Cil id={`${id}a`} l={l} t={MARINO} r={r * 0.92} de={de - 0.24} a={de} cara={false} />
      <Cil id={`${id}b`} l={l} t={MARINO} r={r} de={de} a={a} cara={0.5} />
      <path d={rayas(l, 30, r, de + 0.08, a - 0.1)} stroke="#fff" strokeWidth="1.5" opacity=".3" />
      <Cil id={`${id}c`} l={l} t={MARINO} r={r * 0.62} r2={r * 0.4} de={a} a={a + 0.14} cara={0.62} />
    </>
  );
}

/* ---------- ejes ---------- */

function Ejes() {
  const l = vista(LADO);
  const linea = (de: number, a: number) => l.linea([[0, 0, de], [0, 0, a]]);
  return (
    <svg viewBox="8 28 404 244" className="h-auto w-full" aria-hidden="true">
      <Caja l={l} x={[-0.95, 0.95]} y={[-1.32, -1.1]} z={[-3.2, 3.1]} t={HIERRO} luces={[0.9, 0.55, 0.3]} />
      <g className={css.tiembla}>
        {/* bomba: soporte, voluta, descarga y brida de succión */}
        <g className={css.motorChueco}>
          <Caja l={l} x={[-0.62, 0.62]} y={[-1.1, -0.5]} z={[-2.4, -1.3]} t={MARINO} angosta={0.12} />
          <Motor l={l} id="mja" r={0.74} de={-2.75} a={-1.05} />
          <Cil id="mjb" l={l} t={HIERRO} r={0.13} de={-0.92} a={-0.34} />
          <Cil id="mjc" l={l} t={ACERO} r={0.36} de={-0.42} a={-0.05} cara={0.8} />
          <path d={barrenos(l, 6, 0.25, 0.04, -0.05)} fill={AZUL} />
        </g>
        <Cil id="mjd" l={l} t={ACERO} r={0.36} de={0.05} a={0.42} cara={0.8} />
        <Cil id="mje" l={l} t={HIERRO} r={0.13} de={0.42} a={0.8} />
        <Caja l={l} x={[-0.3, 0.3]} y={[-1.1, -0.25]} z={[0.92, 1.32]} t={ACERO} />
        <Cil id="mjf" l={l} t={ACERO} r={0.36} de={0.78} a={1.6} cara={false} />
        <Caja l={l} x={[-0.55, 0.55]} y={[-1.1, -0.6]} z={[1.68, 2.1]} t={ACERO} />
        <Caja l={l} x={[-0.24, 0.24]} y={[0.5, 1.12]} z={[1.68, 2.12]} t={ACERO} luces={[0.9, 0.66, 0.36]} />
        <Caja l={l} x={[-0.42, 0.42]} y={[1.12, 1.26]} z={[1.5, 2.3]} t={ACERO} luces={[0.96, 0.6, 0.3]} />
        <Cil id="mjg" l={l} t={ACERO} r={0.86} de={1.6} a={2.2} cara={0.74} />
        <Cil id="mjh" l={l} t={ACERO} r={0.32} de={2.2} a={2.52} cara={false} />
        <Cil id="mji" l={l} t={ACERO} r={0.46} de={2.52} a={2.66} cara={0.88} />
        <Hueco l={l} t={MARINO} r={0.24} z={2.66} hondo={0.4} fondo={0.1} />
      </g>
      <path d={linea(-1.6, 3.3)} {...halo} />
      <path d={linea(-1.6, 3.3)} {...eje} />
      <g className={css.motorChueco}>
        <path d={linea(-3.5, 2.7)} {...halo} />
        <path d={linea(-3.5, 2.7)} {...eje} />
      </g>
      <Temblor d="M196 84q-8 -9 0 -18t0 -18M212 86q-6 -7 0 -14t0 -14" />
    </svg>
  );
}

/* ---------- poleas ---------- */

function Poleas() {
  const OJO: Ojo = { giro: 54, elevacion: 19, escala: 68, cx: 214, cy: 143 };
  const [XM, XE] = [-1.28, 1.3];
  const [RM, RE] = [0.5, 0.82];
  const [Z0, Z1, Z2, Z3] = [0, 0.06, 0.34, 0.4];
  const m = vista(OJO, [XM, 0, 0]);
  const e = vista(OJO, [XE, 0, 0]);
  const l = vista(OJO);
  /* la polea del equipo, corrida hacia atrás */
  const corre = -0.52;
  const [ox, oy] = l.xy([0, 0, 0]);
  const [cx, cy] = l.xy([0, 0, corre]);
  const mover = { "--corre": `${(cx - ox).toFixed(1)}px ${(cy - oy).toFixed(1)}px` } as React.CSSProperties;
  const ramal = (lado: 1 | -1, dz: number) => {
    const d = XE - XM;
    const k = (RE - RM) / d;
    const n = Math.sqrt(1 - k * k);
    const punto = (x: number, r: number, z: number): P3 => [x - k * r, lado * n * r, z];
    const cinta = (z0: number, z1: number) => l.linea([punto(XM, RM, z0), punto(XE, RE, z0 + dz), punto(XE, RE, z1 + dz), punto(XM, RM, z1)], true);
    return [0, 1, 2].map((i) => cinta(Z1 + 0.012 + i * 0.09, Z1 + 0.078 + i * 0.09)).join("");
  };
  const bandas = (dz: number) => (
    <path d={ramal(-1, dz) + ramal(1, dz)} fill="#1b2b36" stroke="#5d7584" strokeWidth=".8" strokeLinejoin="round" />
  );
  const haz = l.linea([[XM + 0.1, 0.16, Z3 + 0.05], [XE + RE + 0.45, 0.16, Z3 + 0.05]]);
  const cara = l.xy([XE + 0.5, 0.16, Z3 + corre]);
  const plano = l.xy([XE + 0.5, 0.16, Z3 + 0.05]);
  return (
    <svg viewBox="8 28 404 244" className="h-auto w-full" aria-hidden="true">
      <path d={l.linea([[-1.98, -1.12, -2.3], [-1.98, -1.12, 1.05], [2.4, -1.12, 1.05], [2.4, -1.12, -2.3]], true)} fill={tono(HIERRO, 0.86)} stroke={AZUL} strokeWidth="1" />
      <path d={l.linea([[-1.98, -1.12, -2.3], [-1.98, -1.12, 1.05], [-1.98, -1.28, 1.05], [-1.98, -1.28, -2.3]], true)} fill={tono(HIERRO, 0.5)} stroke={AZUL} strokeWidth="1" />
      <path d={l.linea([[-1.98, -1.12, 1.05], [2.4, -1.12, 1.05], [2.4, -1.28, 1.05], [-1.98, -1.28, 1.05]], true)} fill={tono(HIERRO, 0.3)} stroke={AZUL} strokeWidth="1" />
      <g className={css.tiembla}>
        {/* equipo movido */}
        <g className={css.corrida} style={mover}>
          <Caja l={e} x={[-0.55, 0.55]} y={[-1.12, -0.28]} z={[-1.35, -0.42]} t={ACERO} angosta={0.1} luces={[0.9, 0.56, 0.42]} />
          <Cil id="mpa" l={e} t={ACERO} r={0.42} de={-1.45} a={-0.3} cara={0.72} />
          <Cil id="mpb" l={e} t={HIERRO} r={0.14} de={-0.3} a={Z0} />
          <Cil id="mpc" l={e} t={ACERO} r={RE} de={Z0} a={Z1} cara={false} />
          <Cil id="mpd" l={e} t={MARINO} r={RE - 0.03} de={Z1} a={Z2} cara={false} />
        </g>
        {/* motor */}
        <Caja l={m} x={[-0.5, 0.5]} y={[-1.12, -0.45]} z={[-1.5, -0.6]} t={MARINO} angosta={0.08} luces={[0.8, 0.5, 0.36]} />
        <Motor l={m} id="mpe" r={0.6} de={-1.7} a={-0.42} />
        <Cil id="mpf" l={m} t={HIERRO} r={0.12} de={-0.3} a={Z0} />
        <Cil id="mpg" l={m} t={ACERO} r={RM} de={Z0} a={Z1} cara={false} />
        <Cil id="mph" l={m} t={MARINO} r={RM - 0.03} de={Z1} a={Z2} cara={false} />
        <g className={css.falla}>{bandas(corre)}</g>
        <g className={css.bien}>{bandas(0)}</g>
        <g className={css.corrida} style={mover}>
          <Cil id="mpi" l={e} t={ACERO} r={RE} de={Z2} a={Z3} cara={0.86} />
          <Hueco l={e} t={ACERO} r={RE - 0.13} z={Z3} hondo={0.16} fondo={0.6} />
          <path d={barrenos(e, 5, 0.44, 0.12, Z3 - 0.16, 0.3)} fill={AZUL} opacity=".85" />
          <Cil id="mpj" l={e} t={HIERRO} r={0.23} de={Z3 - 0.16} a={Z3 + 0.04} cara={0.9} />
        </g>
        <Cil id="mpk" l={m} t={ACERO} r={RM} de={Z2} a={Z3} cara={0.86} />
        <Hueco l={m} t={ACERO} r={RM - 0.11} z={Z3} hondo={0.1} fondo={0.6} />
        <Cil id="mpl" l={m} t={HIERRO} r={0.18} de={Z3 - 0.1} a={Z3 + 0.04} cara={0.9} />
      </g>
      {/* láser apoyado en la cara de la polea del motor */}
      <path d={haz} {...halo} />
      <path d={haz} {...eje} strokeDasharray={undefined} />
      <Caja l={m} x={[-0.2, 0.16]} y={[0.04, 0.32]} z={[Z3, Z3 + 0.12]} t={MARINO} />
      <g className={css.falla}>
        <path d={`M${cara[0]} ${cara[1]}L${plano[0]} ${plano[1]}`} stroke="#fff" strokeWidth="7" />
        <path d={`M${cara[0]} ${cara[1]}L${plano[0]} ${plano[1]}`} stroke="#c2410c" strokeWidth="3.4" />
        <circle cx={cara[0]} cy={cara[1]} r="4.5" fill="#c2410c" stroke="#fff" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/* ---------- desbalance ---------- */

function Chumacera({ l, id, z }: { l: ReturnType<typeof vista>; id: string; z: number }) {
  return (
    <>
      <Caja l={l} x={[-0.46, 0.46]} y={[-1.3, -0.2]} z={[z - 0.2, z + 0.2]} t={ACERO} angosta={0.12} />
      <Cil id={id} l={l} t={ACERO} r={0.32} de={z - 0.22} a={z + 0.22} cara={0.82} />
    </>
  );
}

/**
 * Ventilador montado en su base, entre dos chumaceras. Con la falla trae
 * material pegado arriba; sin ella está limpio y con el peso de corrección en
 * el lado contrario. `listo` dibuja solo lo segundo.
 */
function Desbalance({ id, listo = false }: { id: string; listo?: boolean }) {
  const l = vista({ ...LADO, escala: 61, cx: 218, cy: 146 });
  const enAro = (g: number, z: number, r = 1.04) => l.xy([r * Math.cos((g * Math.PI) / 180), r * Math.sin((g * Math.PI) / 180), z]);
  const [ax, ay] = enAro(90, 0.1);
  const [bx, by] = enAro(262, 0.5, 0.92);
  return (
    <svg viewBox="8 28 404 244" className="h-auto w-full" aria-hidden="true">
      <Caja l={l} x={[-0.95, 0.95]} y={[-1.5, -1.3]} z={[-3.25, 2.05]} t={HIERRO} luces={[0.9, 0.55, 0.3]} />
      <g className={listo ? undefined : css.tiembla}>
        <Caja l={l} x={[-0.5, 0.5]} y={[-1.3, -0.4]} z={[-2.75, -2.05]} t={MARINO} angosta={0.1} />
        <Motor l={l} id={`${id}a`} r={0.6} de={-3} a={-1.85} />
        <Cil id={`${id}b`} l={l} t={HIERRO} r={0.12} de={-1.72} a={-1.6} />
        <Cil id={`${id}c`} l={l} t={ACERO} r={0.26} de={-1.66} a={-1.42} cara={0.8} />
        <Chumacera l={l} id={`${id}d`} z={-1.08} />
        <Cil id={`${id}e`} l={l} t={MARINO} r={0.13} de={-0.86} a={-0.4} />
        <Rueda l={l} id={`${id}w`} />
        {!listo && <path className={css.falla} d={`M${ax - 17} ${ay + 4}c-3 -9 5 -14 11 -12 3 -7 13 -7 16 -1 8 -2 13 5 10 11 -2 6 -9 5 -12 3 -4 5 -10 4 -12 1 -5 3 -11 3 -13 -2z`} fill={NARANJA} stroke={AZUL} strokeWidth="1.3" />}
        <g className={listo ? undefined : css.bien}>
          <rect x={bx - 8} y={by - 8} width="16" height="16" rx="3" fill={NARANJA} stroke={AZUL} strokeWidth="1.3" transform={`rotate(14 ${bx} ${by})`} />
        </g>
        <Cil id={`${id}f`} l={l} t={MARINO} r={0.13} de={0.3} a={1.1} />
        <Chumacera l={l} id={`${id}g`} z={1.32} />
        <Cil id={`${id}h`} l={l} t={MARINO} r={0.13} de={1.54} a={1.68} />
      </g>
      {!listo && <Temblor d="M118 62q-9 -9 0 -18t0 -18M102 66q-7 -7 0 -14t0 -14M300 96q9 -9 0 -18t0 -18M316 94q7 -7 0 -14t0 -14" />}
    </svg>
  );
}

export const MAQUINAS: Record<ClaveCausa, () => React.ReactNode> = { ejes: Ejes, poleas: Poleas, desbalance: () => <Desbalance id="md" /> };

/** El ventilador que se corrige sin desmontar: limpio, quieto y con su peso puesto. */
export const EnSuBase = () => <Desbalance id="mb" listo />;
