import type { DudaAlPie, ServiceCamaras } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Dudas from "./Dudas";
import css from "./termicas.module.css";
import { color } from "./trazos";

const NEGRA = "text-[31px] sm:text-[23px] lg:text-[17px]";

/* ---------- lo que ve la cámara: las tres fases de frente ---------- */

const [ANCHO, ALTO] = [420, 330];
const EN_X = [95, 210, 325];

/** Una barra con su conexión, a la temperatura `q` (0 fría, 1 caliente). */
function Fase({ id, x, q }: { id: string; x: number; q: number }) {
  return (
    <>
      <linearGradient id={id}>
        <stop offset="0" stopColor={color(q - 0.14)} />
        <stop offset=".3" stopColor={color(q + 0.06)} />
        <stop offset="1" stopColor={color(q - 0.2)} />
      </linearGradient>
      <rect x={x - 21} y="0" width="42" height={ALTO} fill={`url(#${id})`} />
      <rect x={x - 38} y="112" width="76" height="92" rx="5" fill={`url(#${id})`} stroke={color(q - 0.25)} strokeWidth="3" />
      {[134, 182].map((y) => (
        <circle key={y} cx={x} cy={y} r="11" fill={color(q + 0.03)} stroke={color(q - 0.22)} strokeWidth="3" />
      ))}
    </>
  );
}

function Fases({ nombres }: { nombres: string[] }) {
  const m = 14;
  const l = 34;
  return (
    <svg viewBox={`0 0 ${ANCHO} ${ALTO + 44}`} className="h-auto w-full" aria-hidden="true">
      <clipPath id="fc-corte">
        <rect width={ANCHO} height={ALTO} />
      </clipPath>
      <g clipPath="url(#fc-corte)">
        <rect width={ANCHO} height={ALTO} fill={color(0.08)} />
        <rect y="30" width={ANCHO} height="26" fill={color(0.17)} />
        <rect y="262" width={ANCHO} height="26" fill={color(0.17)} />
        <g className={css.enFloja}>
          {EN_X.map((x, i) => (
            <Fase key={x} id={`fcf${i}`} x={x} q={i === 1 ? 0.66 : 0.4} />
          ))}
          {/* el calor nace en la conexión y corre por la barra; entre barras sigue frío */}
          <linearGradient id="fc-barra" x1="0" x2="0" y1="0" y2="1">
            {[0.56, 0.7, 0.86, 0.95, 0.86, 0.7, 0.56].map((q, i) => (
              <stop key={i} offset={[0, 0.2, 0.36, 0.46, 0.6, 0.78, 1][i]} stopColor={color(q)} />
            ))}
          </linearGradient>
          <radialGradient id="fc-centro">
            <stop offset="0" stopColor={color(1)} />
            <stop offset="1" stopColor={color(0.92)} stopOpacity="0" />
          </radialGradient>
          <clipPath id="fc-metal">
            <rect x={EN_X[1] - 21} width="42" height={ALTO} />
            <rect x={EN_X[1] - 38} y="112" width="76" height="92" rx="5" />
          </clipPath>
          <g clipPath="url(#fc-metal)">
            <rect x={EN_X[1] - 38} width="76" height={ALTO} fill="url(#fc-barra)" opacity=".9" />
            <ellipse cx={EN_X[1]} cy="154" rx="36" ry="62" fill="url(#fc-centro)" />
            {[134, 182].map((y) => (
              <circle key={y} cx={EN_X[1]} cy={y} r="11" fill="none" stroke={color(0.72)} strokeWidth="2.6" />
            ))}
          </g>
        </g>
        <g className={css.enTarde}>
          {EN_X.map((x, i) => (
            <Fase key={x} id={`fct${i}`} x={x} q={0.56} />
          ))}
        </g>
      </g>
      <path d={`M${m} ${m + l}V${m}H${m + l}M${ANCHO - m - l} ${m}H${ANCHO - m}V${m + l}M${ANCHO - m} ${ALTO - m - l}V${ALTO - m}H${ANCHO - m - l}M${m + l} ${ALTO - m}H${m}V${ALTO - m - l}`} fill="none" stroke="#fff" strokeWidth="6" />
      {nombres.map((n, i) => (
        <text key={n} x={EN_X[i]} y={ALTO + 30} textAnchor="middle" fontWeight="700" fill="var(--primary)" className="text-[22px] sm:text-[24px]">
          {n}
        </text>
      ))}
    </svg>
  );
}

/* ---------- la gráfica ---------- */

const [X0, X1, Y0] = [14, 520, 300];
const enY = (t: number) => +(Y0 - (t - 44) * 5.1).toFixed(1);
const puntos = (ts: number[]) => ts.map((t, i) => `${(X0 + ((X1 - X0) * i) / (ts.length - 1)).toFixed(1)} ${enY(t)}`);
const linea = (ts: number[]) => `M${puntos(ts).join("L")}`;

/** Las otras dos fases, siempre alrededor de 50. */
const VECINAS = [
  [50, 49.4, 50.2, 49.6, 50.4, 50, 49.5, 50.3, 49.8, 50.4, 49.9, 50.2, 50],
  [51.4, 51, 51.8, 51.2, 51.6, 51.9, 51.1, 51.5, 52, 51.3, 51.8, 51.4, 51.6],
];
/** La tarde: las tres suben y bajan juntas. Sin cifras, solo la forma. */
const tarde = (base: number) => Array.from({ length: 25 }, (_, i) => base + 23 * Math.exp(-(((i - 12.5) / 5.2) ** 2)) + 0.5 * Math.sin(i * 1.9 + base));
/** Franja de lo normal alrededor de una línea. */
const franja = (ts: number[], m: number) => `M${[...puntos(ts.map((t) => t + m)), ...puntos(ts.map((t) => t - m)).reverse()].join("L")}Z`;

const TEXTO = { fill: "var(--primary)", fontWeight: 700, className: NEGRA } as const;

function Grafica({ falla }: { falla: ServiceCamaras["falla"] }) {
  const [a, b, c] = falla.fases;
  const t = tarde(51);
  /* donde la línea sale de la franja de lo normal */
  const k = falla.serie.findIndex((v) => v > 56);
  const sale: [number, number] = [X0 + ((X1 - X0) * k) / (falla.serie.length - 1), enY(falla.serie[k])];
  const trazo = { fill: "none", strokeWidth: 3.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <svg viewBox="0 34 690 310" className="h-auto w-full" aria-hidden="true">
      <path d={`M${X0} ${Y0 + 6}H${X1}`} stroke="var(--primary)" strokeWidth="1.6" />
      <g className={css.enFloja}>
        <path d={franja(VECINAS[0].map(() => 50.8), 4.4)} fill="#d6e6f2" />
        <text x={X0 + 6} y={enY(57.4)} {...TEXTO} fill="#3f6580">
          {falla.normal}
        </text>
        <path d={linea(VECINAS[0])} stroke="var(--primary)" {...trazo} />
        <path d={linea(VECINAS[1])} stroke="#5d86a0" {...trazo} />
        <path d={linea(falla.serie)} stroke="var(--secondary)" {...trazo} strokeWidth="5.5" />
        <circle cx={sale[0]} cy={sale[1]} r="8" fill="#fff" stroke="var(--primary)" strokeWidth="3.5" />
        <text x={sale[0] - 16} y={sale[1] - 32} textAnchor="end" {...TEXTO}>
          {falla.separa}
        </text>
        <circle cx={X1} cy={enY(91)} r="10" fill="var(--secondary)" stroke="var(--primary)" strokeWidth="3" />
        <text x={X1 + 20} y={enY(91) + 2} {...TEXTO}>
          {b}
        </text>
        <text x={X1 + 20} y={enY(91) + 38} fill="var(--primary)" fontWeight="800" className="text-[40px] sm:text-[33px]">
          91 °C
        </text>
        <text x={X1 + 14} y={enY(50.8) - 11} {...TEXTO}>
          {a.split(" ")[1]} y {c.split(" ")[1]}
        </text>
        <text x={X1 + 14} y={enY(50.8) + 21} {...TEXTO}>
          50 °C
        </text>
        <text x={X0} y={Y0 + 32} {...TEXTO} fontWeight={600}>
          {falla.ejes.floja[0]}
        </text>
        <text x={X1} y={Y0 + 32} textAnchor="end" {...TEXTO} fontWeight={600}>
          {falla.ejes.floja[1]}
        </text>
      </g>
      <g className={css.enTarde}>
        <path d={franja(t, 5.6)} fill="#d6e6f2" />
        <text x={(X0 + X1) / 2} y={enY(82)} textAnchor="middle" {...TEXTO} fill="#3f6580">
          {falla.normal}
        </text>
        <path d={linea(tarde(49))} stroke="var(--primary)" {...trazo} />
        <path d={linea(tarde(53))} stroke="#5d86a0" {...trazo} />
        <path d={linea(t)} stroke="var(--secondary)" {...trazo} strokeWidth="5.5" />
        <text x={X1 + 14} y={enY(51) - 11} {...TEXTO}>
          {a.split(" ")[0]}s
        </text>
        <text x={X1 + 14} y={enY(51) + 21} {...TEXTO}>
          {a.split(" ")[1]}, {b.split(" ")[1]} y {c.split(" ")[1]}
        </text>
        {falla.ejes.tarde.map((e, i) => (
          <text key={e} x={X0 + ((X1 - X0) * i) / 2} y={Y0 + 32} textAnchor={(["start", "middle", "end"] as const)[i]} {...TEXTO} fontWeight={600}>
            {e}
          </text>
        ))}
      </g>
    </svg>
  );
}

const OPCIONES = ["tarde", "floja"] as const;

/**
 * FallaOCalor
 * Por qué no avisa de más: si suben las tres fases es la tarde; si una se
 * separa de sus vecinas es la conexión. Botones de radio y CSS, sin JavaScript.
 * `enBanda` solo llega si se ofrece la cámara sobre riel.
 */
export default function FallaOCalor({ falla, enBanda }: { falla: ServiceCamaras["falla"]; enBanda?: DudaAlPie }) {
  return (
    <section id="falla-o-calor" className={`w-full scroll-mt-16 bg-white py-10 lg:py-14 ${css.compara}`} aria-labelledby="cam-falla">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="cam-falla" titulo={falla.titulo} resalte={falla.resalte} />
        <div className="mt-2 lg:flex lg:items-start lg:justify-between lg:gap-10">
          <p className="max-w-[44rem] text-lg leading-snug text-gray-700">{falla.texto}</p>
          <fieldset className="mt-4 lg:mt-1">
            <legend className="sr-only">Ver el ejemplo</legend>
            <div className="grid grid-cols-2 rounded-xs bg-primary p-1 text-base font-bold leading-tight text-white lg:inline-grid">
              {OPCIONES.map((o) => (
                <label
                  key={o}
                  className="flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-xs px-3 transition-colors hover:text-secondary has-checked:bg-secondary has-checked:text-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-secondary sm:px-5"
                >
                  <input type="radio" name="que-se-calienta" value={o} defaultChecked={o === "floja"} className="sr-only" />
                  {falla[o].boton}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-x-12 gap-y-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] max-lg:gap-x-8">
          <div className="max-md:order-2">
            <div role="img" aria-label="Las tres fases de un tablero como las ve la cámara" className="max-w-[23rem] md:max-w-none">
              <Fases nombres={falla.fases} />
            </div>
          </div>
          <div>
            <div className="grid">
              {OPCIONES.map((o) => (
                <div key={o} className={`flex flex-col gap-x-8 gap-y-2 [grid-area:1/1] sm:flex-row sm:items-start sm:justify-between ${o === "tarde" ? css.soloTarde : css.soloFloja}`}>
                  <p className="text-base leading-snug text-gray-700 lg:text-lg lg:leading-snug">
                    <strong className="block text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:text-[2rem]">{falla[o].titulo}</strong>
                    {falla[o].texto}
                  </p>
                  <p className={`self-start whitespace-nowrap px-4 py-2 text-lg font-extrabold leading-tight ${o === "tarde" ? "border-2 border-primary text-primary" : "border-2 border-secondary bg-secondary text-primary"}`}>{falla[o].aviso}</p>
                </div>
              ))}
            </div>
            <div role="img" aria-label="Temperatura de las tres fases. En una tarde de calor suben y bajan juntas. Con una conexión floja, la fase B se separa y llega a 91 °C mientras A y C siguen en 50" className="mt-4">
              <Grafica falla={falla} />
            </div>
          </div>
        </div>
        <p className="mt-3 text-sm leading-snug text-gray-600">{falla.rotulo}</p>
        <div className="mt-5">
          <Dudas dudas={enBanda ? [falla.pie[0], enBanda, ...falla.pie.slice(1)] : falla.pie} />
        </div>
      </div>
    </section>
  );
}
