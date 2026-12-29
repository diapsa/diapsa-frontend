import { ALTA, PISTA_EXTERNA, TOPE_ALTA, curva, curvaAlta, espectroDe, nombrePico, type ClaveEspectro, type ClaveFalla } from "./espectros";
import css from "./vibraciones.module.css";

/**
 * El espectro: la huella de cada falla. Una línea punteada por cada múltiplo del
 * giro; el pico cae sobre una línea si la falla sigue el giro, y entre dos si no. La
 * escala vertical es siempre la misma, para comparar sin engaños. Delante va la
 * misma máquina, sana. A la derecha, o abajo en celular y solo si dice algo, la
 * alta frecuencia va aparte y en su unidad.
 *
 * Se dibuja en dos medidas porque el texto no se puede encoger.
 */

const AZUL = "#002e46";
const TENUE = "#46606f";
const NARANJA = "#fc9f01";
const TINTAS = {
  falla: { relleno: NARANJA, linea: "#a65600" },
  sana: { relleno: "#a9cfe8", linea: "#3b7ca8" },
} as const;

/** Tope de la escala, en mm/s. */
const TOPE = 6.6;

type Forma = "ancha" | "alta";
type Area = [number, number, number, number];

interface Medidas {
  ancho: number;
  alto: number;
  /** Izquierda, arriba, derecha y abajo de cada panel. */
  area: Area;
  agudos: Area;
  letra: number;
}

const MEDIDAS: Record<Forma, Medidas> = {
  ancha: { ancho: 780, alto: 440, area: [36, 42, 566, 382], agudos: [622, 42, 772, 382], letra: 17.6 },
  alta: { ancho: 350, alto: 382, area: [26, 35, 346, 222], agudos: [38, 302, 346, 358], letra: 16.2 },
};

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Trazo que sigue la curva desde el piso; el relleno la cierra. */
function trazos(pts: [number, number][], X: (x: number) => number, Y: (y: number) => number) {
  const linea = `M${pts.map(([x, y]) => `${r1(X(x))} ${r1(Y(y))}`).join("L")}`;
  return { linea, area: `${linea}V${r1(Y(0))}H${r1(X(pts[0][0]))}z` };
}

/** Qué es cada color. */
export function Leyenda({ dice }: { dice: [string, string] }) {
  return (
    <p className="flex flex-wrap gap-x-5 gap-y-1 text-base font-semibold leading-tight">
      {[TINTAS.falla, TINTAS.sana].map((t, i) => (
        <span key={t.linea} className="flex items-center gap-2">
          <i className="h-3.5 w-3.5 border-2" style={{ background: t.relleno, borderColor: t.linea }} aria-hidden="true" />
          {dice[i]}
        </span>
      ))}
    </p>
  );
}

interface Props {
  falla: ClaveFalla | "informe";
  forma?: Forma;
  /** Qué se ve, para lector de pantalla. */
  titulo: string;
}

export default function Espectro({ falla, forma = "ancha", titulo }: Props) {
  const M = MEDIDAS[forma];
  const datos = espectroDe(falla);
  const { hasta, picos } = datos;
  const [x0, y0, x1, y1] = M.area;
  const chica = forma === "alta";
  const L = M.letra;
  /* en celular, la alta frecuencia solo sale cuando es la que distingue */
  const enPista = falla === "rodamiento" || falla === "informe";
  const conAlta = !chica || enPista || falla === "cavitacion";
  const altoTotal = conAlta ? M.alto : y1 + L * 2.9;

  const X = (x: number) => x0 + (x / hasta) * (x1 - x0);
  const Y = (v: number) => y1 - (Math.min(v, TOPE) / TOPE) * (y1 - y0);

  const [a0, b0, a1, b1] = M.agudos;
  const XA = (x: number) => a0 + ((x - ALTA[0]) / (ALTA[1] - ALTA[0])) * (a1 - a0);
  const YA = (v: number) => b1 - (v / TOPE_ALTA) * (b1 - b0);

  const una = (cual: ClaveEspectro, clase: keyof typeof TINTAS) => {
    const v = trazos(curva(cual, hasta), X, Y);
    const a = trazos(curvaAlta(cual), XA, YA);
    const { relleno, linea } = TINTAS[clase];
    return (
      <g className={clase === "falla" ? css.sube : undefined} fill={relleno} strokeLinejoin="round">
        <path d={v.area} />
        <path d={v.linea} fill="none" stroke={linea} strokeWidth={chica ? 1.5 : 2} />
        {conAlta && <path d={a.area} />}
        {conAlta && <path d={a.linea} fill="none" stroke={linea} strokeWidth={chica ? 1.1 : 1.4} />}
      </g>
    );
  };

  const texto = { fontSize: L, fontWeight: 700, fill: AZUL } as const;
  const halo = { stroke: "#fff", strokeWidth: 5, strokeLinejoin: "round", paintOrder: "stroke" } as const;
  const rayas = Array.from({ length: hasta }, (_, k) => k + 1);
  /* en celular, 1X, 2X, 3X y luego de dos en dos */
  const conNombre = rayas.filter((k) => !chica || hasta <= 6 || k <= 2 || k % 2 === 0);
  const nombrados = picos.filter(([x, v]) => datos.nombra.includes(x) && v > 0.55 && !(chica && x === 0.5));

  return (
    <svg viewBox={`0 0 ${M.ancho} ${r1(altoTotal)}`} className="block h-auto w-full" role="img" aria-label={titulo}>
      {/* lo que hay que mirar, en naranja claro */}
      {enPista && <rect x={r1(X(3))} y={y0} width={r1(X(4) - X(3))} height={y1 - y0} fill="#ffe9c2" />}
      {falla === "cavitacion" && <rect x={a0} y={b0} width={a1 - a0} height={b1 - b0} fill="#ffe9c2" />}

      {/* escala: 2, 4 y 6 mm/s, y una línea punteada por cada múltiplo del giro */}
      <path d={[2, 4, 6].map((v) => `M${x0} ${r1(Y(v))}H${x1}`).join("")} stroke="#dbe5ec" strokeWidth="1" />
      <path d={rayas.map((k) => `M${r1(X(k))} ${y0}V${y1}`).join("")} stroke="#8fa9b9" strokeWidth={chica ? 0.9 : 1.2} strokeDasharray={chica ? "3 3" : "4 4"} />

      {/* la sana va delante: es más baja, y así siempre se ve dentro del pico de la falla */}
      {una(falla, "falla")}
      {una(datos.sana, "sana")}

      {/* ejes */}
      <path d={`M${x0} ${y0 - 4}V${y1}H${x1}${conAlta ? `M${a0} ${b0 - 4}V${b1}H${a1}` : ""}`} fill="none" stroke={AZUL} strokeWidth="1.8" />
      <g fontSize={L} fill={TENUE} textAnchor="end">
        {[2, 4, 6].map((v) => (
          <text key={v} x={x0 - 6} y={r1(Y(v) + L * 0.35)}>{v}</text>
        ))}
        {conAlta && <text x={a0 - 5} y={r1(YA(0.2) + L * 0.35)}>0.2</text>}
        {!chica && <text x={a0 - 5} y={r1(YA(0.4) + L * 0.35)}>0.4</text>}
      </g>
      <g fontSize={L} fill={TENUE}>
        <text x="2" y={y0 - L * 0.95}>mm/s</text>
        {conAlta && (
          <text x={a0} y={r1(b0 - L * (chica ? 0.7 : 0.95))}>
            <tspan fontWeight="700" fill={AZUL}>Alta frecuencia</tspan>
            {chica && " (g), de 2 a 5 kHz"}
          </text>
        )}
        {!chica && <text x={a0 - 26} y={b0 - L * 0.95} textAnchor="middle">g</text>}
      </g>
      <g fontSize={L} fontWeight="700" fill={AZUL} textAnchor="middle">
        {conNombre.map((k) => (
          <text key={k} x={r1(X(k) - (k === hasta ? L * (chica ? 0.7 : 0.35) : 0))} y={y1 + L * 1.2}>{k === 1 || hasta <= 6 ? `${k}X` : k}</text>
        ))}
      </g>
      <g fontSize={L} fill={TENUE} textAnchor="middle">
        {/* cómo se lee el eje, dicho en el eje */}
        <text x={(x0 + x1) / 2} y={r1(y1 + L * 2.5)}>
          <tspan fontWeight="800" fill={AZUL}>1X:</tspan> una vez por vuelta. <tspan fontWeight="800" fill={AZUL}>2X:</tspan> dos veces.
        </text>
        {!chica && <text x={(a0 + a1) / 2} y={r1(b1 + L * 2.5)}>2 a 5 kHz</text>}
      </g>

      {/* los picos que importan, por su nombre */}
      <g className={css.llega} textAnchor="middle" {...texto} {...halo} fontSize={L * 1.18} fontWeight="800">
        {nombrados.map(([x, v]) => (
          <text key={x} x={r1(Math.max(X(x), x0 + L * (chica ? 0.9 : 1.1)))} y={r1(Y(v) - L * 0.5)}>{nombrePico(x)}</text>
        ))}
      </g>
      {enPista && (
        <g className={css.llega} textAnchor="middle" {...texto} {...halo} stroke="#ffe9c2">
          <text x={r1(X(PISTA_EXTERNA + (chica ? 0.4 : 0)))} y={r1(y0 + L * 1.15)}>no cae en ninguna línea</text>
        </g>
      )}
      {falla === "desbalance" && (
        <text className={css.llega} x={r1(X(1) + L * 1.3)} y={r1(Y(5.55) + L * 0.3)} {...texto} {...halo}>una vez por vuelta</text>
      )}
      {falla === "holgura" && (
        <text className={css.llega} x={r1(X(6))} y={r1(Y(2.1))} {...texto} {...halo}>y siguen</text>
      )}
      {falla === "engranes" && (
        <text className={css.llega} x={r1(X(13))} y={r1(Y(2) - L * 1.9)} textAnchor="middle" {...texto} {...halo}>13 dientes</text>
      )}
      {falla === "cavitacion" && (
        <text className={css.llega} x={r1((x0 + x1) / 2)} y={r1(Y(3.4))} textAnchor="middle" {...texto} {...halo}>{chica ? "Aquí casi no se nota. Abajo, sí." : "Aquí casi no se nota. A la derecha, sí."}</text>
      )}
      {/* lo que también hace la máquina sana, por su nombre, para que nadie lo tome por falla */}
      {datos.normal && (() => {
        const [x, dice] = datos.normal;
        const medio = (dice.length + 5) * L * 0.27;
        const v = picos.find(([k]) => k === x)?.[1] ?? 0;
        return (
          <text className={css.llega} x={r1(Math.min(X(x), x1 - medio))} y={r1(Y(v) - L * 0.7)} textAnchor="middle" {...texto} {...halo}>
            {nombrePico(x)}, {dice}
          </text>
        );
      })()}
    </svg>
  );
}
