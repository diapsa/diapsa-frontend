import { tono, type P3, type Tono } from "../refaccion/impulsor";
import { AZUL, HIERRO, vista, type Ojo } from "../balanceo/solidos";
import { Caras, type Capa } from "../termicas/trazos";
import { Sensor } from "./cuerpos";
import { sensoresDe } from "./equipos";
import css from "./sensores.module.css";

/** Los dibujos de la oferta: la caja con un solo sensor y las dos puertas. */

const NARANJA = "#fc9f01";
const CARTON: Tono = { sombra: [132, 84, 34], claro: [242, 208, 156] };

/* ---------- la caja ---------- */

const ojo: Ojo = { giro: 32, elevacion: 30, escala: 120, cx: 262, cy: 292 };
/** Por dónde sale el hilo naranja, del borde izquierdo y en partes del ancho: ahí sigue la página. */
export const HILO_CAJA = 0.06;

/**
 * La caja abierta con un solo sensor adentro. Con `hilo`, del sensor sale la
 * línea naranja que baja por la izquierda y une las cuatro respuestas.
 */
export function CajaAbierta({ hilo = true, titulo }: { hilo?: boolean; titulo?: string }) {
  const c: Capa = { id: "svca" };
  const l = vista(ojo);
  const [X, Y, Z] = [0.95, 0.98, 1.15];
  const YF = 0.62;
  const cara = (p: P3[], luz: number) => <path d={l.linea(p, true)} fill={tono(CARTON, luz)} stroke={AZUL} strokeWidth="1.5" strokeLinejoin="round" />;
  const [sx, sy] = l.xy([0, YF + 0.8, 0]);
  const x0 = 520 * HILO_CAJA;
  const rot = `matrix(${Math.cos((ojo.giro * Math.PI) / 180).toFixed(3)} ${(Math.sin((ojo.giro * Math.PI) / 180) * 0.5).toFixed(3)} 0 .866 `;
  return (
    <svg viewBox="0 0 520 470" className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <ellipse cx={ojo.cx} cy={ojo.cy + 34} rx="236" ry="104" fill="#000" opacity=".22" />
      {/* solapas de atrás y paredes por dentro */}
      {cara([[-X, Y, -Z], [X, Y, -Z], [X, Y + 0.3, -Z - 0.44], [-X, Y + 0.3, -Z - 0.44]], 0.82)}
      {cara([[X, Y, -Z], [X, Y, Z], [X + 0.4, Y + 0.34, Z], [X + 0.4, Y + 0.34, -Z]], 0.74)}
      {cara([[X, 0, -Z], [X, 0, Z], [X, Y, Z], [X, Y, -Z]], 0.36)}
      {cara([[-X, 0, -Z], [X, 0, -Z], [X, Y, -Z], [-X, Y, -Z]], 0.24)}
      {/* espuma con el hueco del sensor */}
      <path d={l.linea([[-X, YF, -Z], [-X, YF, Z], [X, YF, Z], [X, YF, -Z]], true)} fill={tono(HIERRO, 0.2)} stroke={AZUL} strokeWidth="1.2" />
      <path d={l.linea(Array.from({ length: 28 }, (_, k) => [0.36 * Math.cos((k * Math.PI) / 14), YF, 0.36 * Math.sin((k * Math.PI) / 14)] as P3), true)} fill={AZUL} opacity=".75" />
      <Sensor c={c} id="u" o={ojo} en={[0, YF - 0.04, 0]} k={1.7} />
      {/* paredes de enfrente, cinta y etiqueta */}
      <Caras c={c} l={l} t={CARTON} grueso={1.5} caras={[[[-X, 0, -Z], [-X, 0, Z], [-X, Y, Z], [-X, Y, -Z]]]} luz={0.02} />
      <Caras c={c} l={l} t={CARTON} grueso={1.5} caras={[[[-X, 0, Z], [X, 0, Z], [X, Y, Z], [-X, Y, Z]]]} luz={-0.06} />
      {cara([[-X, Y, -Z], [-X, Y, Z], [-X - 0.5, Y - 0.2, Z], [-X - 0.5, Y - 0.2, -Z]], 0.94)}
      {cara([[-X, Y, Z], [X, Y, Z], [X, Y - 0.16, Z + 0.46], [-X, Y - 0.16, Z + 0.46]], 0.66)}
      <g transform={`${rot}${Math.round(l.xy([-X, 0.3, -0.1])[0])} ${Math.round(l.xy([-X, 0.3, -0.1])[1])})`}>
        <rect x="-84" y="-34" width="168" height="58" rx="3" fill="#fff" stroke={AZUL} strokeWidth="1.5" />
        <text y="8" textAnchor="middle" fontSize="37" fontWeight="800" fill={AZUL}>1 sensor</text>
      </g>
      {hilo && (
        <path
          className={css.corre}
          pathLength={1}
          d={`M${sx} ${sy}C${sx - 6} ${sy - 74} ${sx - 120} ${sy - 86} ${sx - 178} ${sy - 30}S${x0} ${sy + 60} ${x0} ${sy + 160}V470`}
          fill="none"
          stroke={NARANJA}
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/* ---------- las dos puertas ---------- */

export type ClavePuerta = "no-tengo" | "ya-tengo";

/**
 * Puerta entreabierta. Detrás está el mismo motor: sin sensores, con el lugar
 * marcado, o con los que ya tiene. `data-encendida="no"` afuera los apaga.
 * Necesita SurtidoEquipos en la página; `id` no se repite en ella.
 */
export function Puerta({ cual, id }: { cual: ClavePuerta; id: string }) {
  const { o, puntos } = sensoresDe("motor");
  const c: Capa = { id };
  const [x0, x1, y0, y1] = [112, 410, 26, 356];
  const lugares = puntos.map((p) => vista(o).xy([p.en[0], p.en[1] + 0.16, p.en[2]]));
  return (
    <svg viewBox="0 0 440 386" className="block h-auto w-full" aria-hidden="true">
      <clipPath id={`${id}v`}>
        <path d={`M${x0} ${y0 - 8}H${x1}V${y1}H${x0}z`} />
      </clipPath>
      <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c3dbe9" />
        <stop offset=".72" stopColor="#eef6fb" />
      </linearGradient>
      <path d={`M${x0} ${y0}H${x1}V${y1}H${x0}z`} fill={`url(#${id}g)`} />
      <path d={`M${x0} ${y1 - 92}H${x1}V${y1}H${x0}z`} fill="#a9c6d7" />
      <g clipPath={`url(#${id}v)`}>
        <g transform={`translate(${x0 - 12} 92) scale(.56)`}>
          <use href="#sv-equipo-motor" />
          {cual === "no-tengo" ? (
            lugares.map(([x, y]) => (
              <g key={x}>
                <circle cx={x} cy={y} r="31" fill="#fff" fillOpacity=".75" stroke={AZUL} strokeWidth="5" strokeDasharray="11 8" />
                <path d={`M${x - 11} ${y}h22M${x} ${y - 11}v22`} stroke={AZUL} strokeWidth="6" strokeLinecap="round" />
              </g>
            ))
          ) : (
            <>
              <g className={css.duerme}>{puntos.map((p, i) => <Sensor key={i} c={c} id={`d${i}`} o={o} {...p} k={1.35} apagado />)}</g>
              <g className={css.despierta}>{puntos.map((p, i) => <Sensor key={i} c={c} id={`e${i}`} o={o} {...p} k={1.35} onda />)}</g>
            </>
          )}
        </g>
      </g>
      {/* marco, umbral y hoja abierta hacia quien mira */}
      <path d={`M${x0 - 14} ${y1}V${y0 - 14}H${x1 + 14}V${y1}H${x1}V${y0}H${x0}V${y1}z`} fill={AZUL} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      <path d={`M${x0 - 14} ${y1}H${x1 + 14}`} stroke={AZUL} strokeWidth="6" />
      <path d={`M${x0} ${y0}L26 4V382L${x0} ${y1}z`} fill="#fff" stroke={AZUL} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M${x0} ${y0}l6 2V${y1 - 2}l-6 2z`} fill="#6d93a9" />
      <path d="M96 54L42 41V176L96 176zM96 200L42 203V344L96 332z" fill="#e2ecf3" stroke={AZUL} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M36 184v22" stroke={AZUL} strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
