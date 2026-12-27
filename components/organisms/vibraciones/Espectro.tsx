import { ALTA, PISTA_EXTERNA, TOPE_ALTA, curva, curvaAlta, espectroDe, nombrePico, type ClaveEspectro, type ClaveFalla, type Direccion } from "./espectros";
import css from "./vibraciones.module.css";

/**
 * El espectro: la huella de cada falla. Una línea punteada por cada múltiplo del
 * giro; el pico cae sobre una línea si la falla sigue el giro, y entre dos si no. La
 * escala vertical es siempre la misma, para comparar sin engaños. A la derecha,
 * o abajo en celular y solo si dice algo, la alta frecuencia va aparte y en su
 * unidad. La sana es siempre la misma máquina.
 *
 * Se dibuja en dos medidas porque el texto no se puede encoger.
 */

const AZUL = "#002e46";
const TENUE = "#46606f";
const NARANJA = "#fc9f01";
const TINTAS = {
  falla: { relleno: NARANJA, linea: "#a65600" },
  sana: { relleno: "#a9cfe8", linea: "#3b7ca8" },
  parecida: { relleno: "#7d97a8", linea: AZUL },
} as const;

/** Tope de la escala, en mm/s. */
const TOPE = 6.6;

export type ModoEspectro = "falla" | "sana" | "parecida";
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
  alta: { ancho: 350, alto: 366, area: [24, 32, 346, 214], agudos: [34, 288, 346, 344], letra: 14.8 },
};

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Trazo que sigue la curva desde el piso; el relleno la cierra. */
function trazos(pts: [number, number][], X: (x: number) => number, Y: (y: number) => number) {
  const linea = `M${pts.map(([x, y]) => `${r1(X(x))} ${r1(Y(y))}`).join("L")}`;
  return { linea, area: `${linea}V${r1(Y(0))}H${r1(X(pts[0][0]))}z` };
}

export interface EspectroProps {
  falla: ClaveFalla | "informe";
  modo?: ModoEspectro;
  /** Sin ella, la dirección donde mejor se ve la falla. */
  direccion?: Direccion;
  forma?: Forma;
  /** Qué se ve, para lector de pantalla. Sin él, el dibujo es decorativo. */
  titulo?: string;
  /** Nombres para la comparación, arriba y abajo. */
  nombres?: [string, string];
}

export default function Espectro({ falla, modo = "falla", direccion, forma = "ancha", titulo, nombres }: EspectroProps) {
  const M = MEDIDAS[forma];
  const datos = espectroDe(falla);
  const dir = direccion ?? datos.dominante;
  const [x0, y0, x1, y1] = M.area;
  const { hasta, parecida } = datos;
  const espejo = modo === "parecida" && parecida !== undefined;
  const chica = forma === "alta";
  const L = M.letra;
  /* en celular, la alta frecuencia solo sale cuando es la que distingue */
  const conAlta = !chica || falla === "rodamiento" || falla === "cavitacion" || falla === "informe" || (espejo && parecida.en === "alta");
  const altoTotal = conAlta ? M.alto : y1 + L * 2.9;

  /* al comparar, la escala se parte a la mitad: arriba la falla, abajo la otra */
  const piso = espejo ? (y0 + y1) / 2 : y1;
  const alto = piso - y0;
  const X = (x: number) => x0 + (x / hasta) * (x1 - x0);
  const Y = (v: number) => piso - (Math.min(v, TOPE) / TOPE) * alto;
  const Yb = (v: number) => piso + (Math.min(v, TOPE) / TOPE) * alto;

  const [a0, b0, a1, b1] = M.agudos;
  const pisoAlta = espejo ? (b0 + b1) / 2 : b1;
  const XA = (x: number) => a0 + ((x - ALTA[0]) / (ALTA[1] - ALTA[0])) * (a1 - a0);
  const YA = (v: number) => pisoAlta - (v / TOPE_ALTA) * (pisoAlta - b0);
  const YAb = (v: number) => pisoAlta + (v / TOPE_ALTA) * (pisoAlta - b0);

  const una = (cual: ClaveEspectro, clase: keyof typeof TINTAS, abajo = false, atras = false) => {
    const v = trazos(curva(cual, dir, hasta), X, abajo ? Yb : Y);
    const a = trazos(curvaAlta(cual), XA, abajo ? YAb : YA);
    const { relleno, linea } = TINTAS[clase];
    return (
      <g key={`${cual}${dir}${clase}`} className={atras ? undefined : abajo ? css.baja : css.sube} fill={relleno} strokeLinejoin="round">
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
  const picos = datos[dir];
  const nombrados = modo === "sana" ? [] : picos.filter(([x, v]) => datos.nombra.includes(x) && v > 0.55 && !(chica && x === 0.5));
  const conFalla = modo === "falla";
  const enPista = falla === "rodamiento" || falla === "informe";
  /* lo que también hace la máquina sana, por su nombre, para que nadie lo tome por falla */
  const deSiempre = !espejo && datos.normal && (modo === "sana" || falla === "cavitacion") ? datos.normal : undefined;
  /* el rodamiento cae entre dos líneas: se marca el hueco */
  const hueco = conFalla && enPista;
  const [d0, d1] = espejo && Array.isArray(parecida.en) ? parecida.en : [0, 0];
  const gordo = (hasta / 200) * 5;
  const difiere = espejo ? (parecida.en === "alta" ? "alta" : ([X(d0) - (d0 === d1 ? (gordo / hasta) * (x1 - x0) : 4), X(d1) + (d0 === d1 ? (gordo / hasta) * (x1 - x0) : 4)] as const)) : null;
  const marcaAlta = difiere === "alta" || (conFalla && falla === "cavitacion");

  return (
    <svg viewBox={`0 0 ${M.ancho} ${r1(altoTotal)}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {/* lo que hay que mirar, en naranja claro */}
      {hueco && <rect x={r1(X(3))} y={y0} width={r1(X(4) - X(3))} height={y1 - y0} fill="#ffe9c2" />}
      {difiere && difiere !== "alta" && <rect x={r1(difiere[0])} y={y0} width={r1(difiere[1] - difiere[0])} height={y1 - y0} fill="#ffe9c2" />}
      {marcaAlta && <rect x={a0} y={b0} width={a1 - a0} height={b1 - b0} fill="#ffe9c2" />}

      {/* escala: 2, 4 y 6 mm/s, y una línea punteada por cada múltiplo del giro */}
      <path d={[2, 4, 6].map((v) => `M${x0} ${r1(Y(v))}H${x1}${espejo ? `M${x0} ${r1(Yb(v))}H${x1}` : ""}`).join("")} stroke="#dbe5ec" strokeWidth="1" />
      <path d={rayas.map((k) => `M${r1(X(k))} ${y0}V${y1}`).join("")} stroke="#8fa9b9" strokeWidth={chica ? 0.9 : 1.2} strokeDasharray={chica ? "3 3" : "4 4"} />

      {/* la sana va delante: es más baja, y así siempre se ve dentro del pico de la falla */}
      {modo !== "sana" && una(falla, "falla")}
      {!espejo && una(datos.sana, "sana", false, modo !== "sana")}
      {espejo && una(parecida.es, "parecida", true)}

      {/* ejes */}
      <path d={`M${x0} ${y0 - 4}V${espejo ? y1 : piso}M${x0} ${piso}H${x1}${conAlta ? `M${a0} ${b0 - 4}V${espejo ? b1 : pisoAlta}M${a0} ${pisoAlta}H${a1}` : ""}`} fill="none" stroke={AZUL} strokeWidth="1.8" />
      <g fontSize={L} fill={TENUE} textAnchor="end">
        {(espejo ? [4] : [2, 4, 6]).map((v) => (
          <text key={v} x={x0 - 6} y={r1(Y(v) + L * 0.35)}>{v}</text>
        ))}
        {espejo && <text x={x0 - 6} y={r1(Yb(4) + L * 0.35)}>4</text>}
        {conAlta && <text x={a0 - 5} y={r1(YA(0.2) + L * 0.35)}>0.2</text>}
        {!chica && !espejo && <text x={a0 - 5} y={r1(YA(0.4) + L * 0.35)}>0.4</text>}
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
      {!espejo && (
        <g className={css.llega} textAnchor="middle" {...texto} {...halo} fontSize={L * 1.18} fontWeight="800">
          {nombrados.map(([x, v]) => (
            <text key={x} x={r1(Math.max(X(x), x0 + L * (chica ? 0.9 : 1.1)))} y={r1(Y(v) - L * 0.5)}>{nombrePico(x)}</text>
          ))}
        </g>
      )}
      {hueco && (
        <g className={css.llega} textAnchor="middle" {...texto} {...halo} stroke="#ffe9c2">
          <text x={r1(X(PISTA_EXTERNA + (chica ? 0.4 : 0)))} y={r1(y0 + L * 1.15)}>no cae en ninguna línea</text>
        </g>
      )}
      {conFalla && falla === "desbalance" && dir === "radial" && (
        <text className={css.llega} x={r1(X(1) + L * 1.3)} y={r1(Y(5.55) + L * 0.3)} {...texto} {...halo}>una vez por vuelta</text>
      )}
      {conFalla && falla === "holgura" && dir === "radial" && (
        <text className={css.llega} x={r1(X(6))} y={r1(Y(2.1))} {...texto} {...halo}>y siguen</text>
      )}
      {conFalla && falla === "engranes" && (
        <text className={css.llega} x={r1(X(13))} y={r1(Y(2) - L * 1.9)} textAnchor="middle" {...texto} {...halo}>13 dientes</text>
      )}
      {conFalla && falla === "cavitacion" && (
        <text className={css.llega} x={r1((x0 + x1) / 2)} y={r1(Y(3.4))} textAnchor="middle" {...texto} {...halo}>{chica ? "Aquí casi no se nota. Abajo, sí." : "Aquí casi no se nota. A la derecha, sí."}</text>
      )}
      {deSiempre && (() => {
        const [x, dice] = deSiempre;
        const medio = (dice.length + 5) * L * 0.27;
        const v = picos.find(([k]) => k === x)?.[1] ?? 0;
        return (
          <text className={css.llega} x={r1(Math.min(X(x), x1 - medio))} y={r1(Y(v) - L * 0.7)} textAnchor="middle" {...texto} {...halo}>
            {nombrePico(x)}, {dice}
          </text>
        );
      })()}
      {espejo && nombres && (
        <g textAnchor="end" {...texto} {...halo} fontWeight="800" fontSize={L * 1.1}>
          <text x={x1 - 4} y={y0 + L * 1.2}>{nombres[0]}</text>
          <text x={x1 - 4} y={y1 - L * 0.6}>{nombres[1]}</text>
        </g>
      )}
    </svg>
  );
}

/* ---------- la huella en chico, para botones y para la hoja ---------- */

interface HuellaProps {
  falla: ClaveEspectro;
  className?: string;
  /** Sobre fondo marino o sobre blanco. */
  sobre?: "marino" | "blanco";
}

/** Solo la silueta de la falla. Al verlas juntas se nota que ninguna se parece. */
export function Huella({ falla, className = "h-auto w-full", sobre = "marino" }: HuellaProps) {
  const { hasta, dominante } = espectroDe(falla);
  const X = (x: number) => 4 + (x / hasta) * 112;
  const Y = (v: number) => 46 - (Math.min(v, 6) / 6) * 42;
  const pts = espectroDe(falla)[dominante].filter(([x]) => x < hasta);
  const mayor = Math.max(...pts.map(([, v]) => v));
  /* cada huella a su propia altura: en chico importa la forma, no el nivel */
  const h = (v: number) => (v / mayor) * 6;
  const cav = falla === "cavitacion";
  const alta = curvaAlta(falla);
  const tinta = sobre === "marino" ? "#ffffff" : AZUL;
  return (
    <svg viewBox="0 0 120 50" className={className} aria-hidden="true">
      <path d={`M4 46H116`} stroke={tinta} strokeWidth="2" opacity=".75" />
      {cav ? (
        <path d={`M4 46L${alta.filter((_, k) => k % 2 === 0).map(([x, v], k, t) => `${r1(4 + ((x - ALTA[0]) / 3) * 112)} ${r1(46 - Math.min(1, k / 7, (t.length - k) / 3 + 0.6) * (v / 0.3) * 32 - (k % 2) * 4)}`).join("L")}L116 46z`} fill={NARANJA} />
      ) : (
        <path d={pts.map(([x, v]) => `M${r1(X(x))} 46V${r1(Y(Math.max(0.5, h(v))))}`).join("")} stroke={NARANJA} strokeWidth={hasta === 16 ? 4 : 5} />
      )}
    </svg>
  );
}
