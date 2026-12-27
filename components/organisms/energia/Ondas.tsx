import { ARMONICOS, AZUL, CAIDA, CICLO_MS, FASES, NARANJA, TARDE_EJEMPLO, lineas, r1, trazo, type Problema } from "./calculos";

/**
 * La onda en grande y sus familiares: los botones y los armónicos sueltos. La corriente siempre es el cordón naranja; la
 * tensión, el azul. `avance` va de 0 (limpia) a 1 (como en el ejemplo): con él
 * una onda se transforma a la vista.
 */

export const TENSION = "#7db2d2";
const GRIS = "#8a9aa6";
const VUELTA = 2 * Math.PI;

type Forma = "ancha" | "alta";
const MEDIDAS = {
  ancha: { ancho: 860, alto: 350, letra: 22, grueso: 6.5 },
  alta: { ancho: 350, alto: 244, letra: 15.5, grueso: 4.6 },
} as const;

/** La onda como un cable: color al centro y contorno azul. */
function Cordon({ d, tinta = NARANJA, w }: { d: string; tinta?: string; w: number }) {
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} stroke={AZUL} strokeWidth={w + 2.6} />
      <path d={d} stroke={tinta} strokeWidth={w} />
    </g>
  );
}

const TONOS = [NARANJA, "#ffd591", "#c96f00"];

interface OndaProps {
  problema: Problema;
  avance?: number;
  forma?: Forma;
  titulo?: string;
}

export default function Onda({ problema, avance = 1, forma = "ancha", titulo }: OndaProps) {
  const { ancho, alto, letra, grueso } = MEDIDAS[forma];
  const ancha = forma === "ancha";
  /* arriba queda lugar para los letreros; en desbalance van en dos renglones */
  const y = Math.round(alto * (problema === "desbalance" ? 0.58 : problema === "armonicos" ? 0.54 : 0.5));
  const amp = alto * 0.36;
  const ciclos = problema === "caida" ? CAIDA.total : problema === "armonicos" ? (ancha ? 3 : 2) : ancha ? 2 : 1.25;
  /* se empieza un poco antes de la cresta para que quepa entera */
  const de = problema === "caida" ? 0 : -0.3 * VUELTA;
  const a = de + ciclos * VUELTA;
  const plano = { de, a, x0: 0, x1: ancho, y, alto: amp, n: problema === "caida" ? (ancha ? 420 : 240) : ancha ? 260 : 150 };
  const X = (x: number) => r1((ancho * (x - de)) / (a - de));
  const fs = lineas(problema, avance);
  const limpias = lineas(problema, 0);
  const d = fs.map((f) => trazo(f, plano));
  const base = limpias.map((f) => trazo(f, plano));
  const texto = { fontSize: letra, fontWeight: 700, fill: AZUL } as const;
  const halo = { stroke: "#fff", strokeWidth: 6, strokeLinejoin: "round", paintOrder: "stroke" } as const;
  /** Entre la limpia y la de ahora: lo que se deformó. */
  const area = (k: number) => {
    const { n } = plano;
    const p = (f: (x: number) => number, i: number) => `${r1((ancho * i) / n)} ${r1(y - amp * f(de + ((a - de) * i) / n))}`;
    return `M${Array.from({ length: n + 1 }, (_, i) => p(fs[k], i)).join("L")}L${Array.from({ length: n + 1 }, (_, i) => p(limpias[k], n - i)).join("L")}z`;
  };
  const fi = (TARDE_EJEMPLO / CICLO_MS) * VUELTA * avance;
  const [c0, c1] = [CAIDA.de * VUELTA, (CAIDA.de + CAIDA.ciclos) * VUELTA];

  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <path d={`M0 ${y}H${ancho}`} stroke="#c3d0da" strokeWidth="1.6" />

      {problema === "armonicos" && (
        <>
          <path d={area(0)} fill={NARANJA} opacity=".28" />
          <path d={base[0]} fill="none" stroke="#b4c6d3" strokeWidth={grueso * 1.7} strokeLinejoin="round" />
          <Cordon d={d[0]} w={grueso * 0.8} />
          <path d={`M${X(-0.22)} ${r1(y - amp - 5)}V${r1(y - amp - letra * 0.7)}`} stroke={GRIS} strokeWidth="2.4" strokeLinecap="round" />
          <text x={X(-0.22) + 7} y={r1(y - amp - letra * 0.7)} {...texto} fill="#4d6373">Así debería verse</text>
        </>
      )}

      {problema === "potencia" && (
        <>
          <Cordon d={base[0]} w={grueso * 0.8} tinta={TENSION} />
          <Cordon d={d[0]} w={grueso} />
          {/* cuánto llega tarde: de cresta a cresta */}
          <g stroke={AZUL} strokeWidth="2.4" strokeLinecap="round" fill="none">
            {[0, 1].slice(0, ancha ? 2 : 1).map((k) => (
              <path key={k} d={`M${X(k * VUELTA)} ${y - amp - 8}v-16M${X(k * VUELTA + fi)} ${y - amp - 8}v-16M${X(k * VUELTA)} ${y - amp - 16}H${X(k * VUELTA + fi)}`} />
            ))}
          </g>
          <text x={X(fi) + 10} y={y - amp - 16 + letra * 0.35} {...texto}>Llega {(TARDE_EJEMPLO * avance).toFixed(1)} ms tarde</text>
          <g {...texto} {...halo} textAnchor="middle">
            <text x={X(VUELTA * 0.5)} y={y + amp + letra * 1.5} textAnchor="end">Tensión</text>
            <text x={X(VUELTA * 0.5 + fi) + (ancha ? 14 : 6)} y={y + amp + letra * 1.5} textAnchor="start" fill="#a85a00">Corriente</text>
          </g>
        </>
      )}

      {problema === "desbalance" && (
        <>
          {[2, 1, 0].map((k) => <Cordon key={k} d={d[k]} w={grueso * 0.86} tinta={TONOS[k]} />)}
          {/* hasta dónde llega la fase más cargada */}
          <path d={`M0 ${r1(y - amp)}H${ancho}`} stroke={AZUL} strokeWidth="1.6" strokeDasharray="4 6" />
          {FASES.map((f, k) => {
            const cresta = k * 120 * (Math.PI / 180);
            const A = 1 - avance * (1 - f / 100);
            return (
              <g key={k}>
                {k > 0 && <path d={`M${X(cresta)} ${r1(y - amp)}V${r1(y - amp * A - grueso)}`} stroke={AZUL} strokeWidth="2.4" />}
                <text x={X(cresta)} y={r1(y - amp - letra * 0.6)} textAnchor="middle" {...texto} fontWeight={800}>{Math.round(100 * A)} A</text>
                <text x={X(cresta)} y={r1(y - amp - letra * 1.75)} textAnchor="middle" {...texto} fontWeight={600}>Fase {k + 1}</text>
              </g>
            );
          })}
        </>
      )}

      {problema === "caida" && (
        <>
          <rect x={X(c0)} y={r1(y - amp - 6)} width={r1(X(c1) - X(c0))} height={r1(2 * amp + 12)} fill={NARANJA} opacity=".2" />
          <path d={base[0]} fill="none" stroke={GRIS} strokeWidth={ancha ? 2.4 : 1.8} strokeDasharray="2 6" strokeLinecap="round" />
          <Cordon d={d[0]} w={grueso * (ancha ? 0.72 : 0.56)} tinta={TENSION} />
          <path d={`M${X(c0)} ${r1(y - amp - 14)}v-10M${X(c1)} ${r1(y - amp - 14)}v-10M${X(c0)} ${r1(y - amp - 19)}H${X(c1)}`} stroke={AZUL} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <text x={X(c1) + 8} y={r1(y - amp - 19 + letra * 0.35)} {...texto}>{ancha ? `${CAIDA.ciclos} ciclos: ${Math.round(CAIDA.ciclos * CICLO_MS)} ms` : `${CAIDA.ciclos} ciclos`}</text>
          <text x={X((c0 + c1) / 2)} y={r1(y + amp + letra * 1.5)} textAnchor="middle" {...texto}>Baja a {Math.round(100 * (1 - avance * (1 - CAIDA.a)))} %</text>
        </>
      )}
    </svg>
  );
}

/** La onda de cada botón. Toma el color del texto. */
export function IconoOnda({ problema, className = "h-11 w-full" }: { problema: Problema; className?: string }) {
  const caida = problema === "caida";
  const plano = { de: caida ? 0 : -0.3 * VUELTA, a: caida ? CAIDA.total * VUELTA : 1.2 * VUELTA, x0: 3, x1: 117, y: 22, alto: 18, n: caida ? 176 : 60 };
  const fs = [...(problema === "potencia" ? lineas(problema, 0) : []), ...lineas(problema)];
  return (
    <svg viewBox="0 0 120 44" className={className} fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {fs.map((f, k) => <path key={k} d={trazo(f, plano)} strokeWidth={fs.length > 1 || caida ? 2.6 : 3.6} opacity={fs.length > 1 && k === 0 && problema === "potencia" ? 0.5 : 1} />)}
    </svg>
  );
}

/** Los cuatro armónicos que se montan en la onda, cada uno a su tamaño y en el mismo tiempo. */
export function Armonicos({ forma = "ancha", avance = 1 }: { forma?: Forma; avance?: number }) {
  const ancha = forma === "ancha";
  const [ancho, alto, letra] = ancha ? [860, 118, 19] : [350, 108, 15.5];
  const w = ancho / 4;
  const amp = (ancha ? 26 : 24) / ARMONICOS[0].a;
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="block h-auto w-full" aria-hidden="true">
      {ARMONICOS.map(({ h, a, s }, k) => {
        const x0 = k * w + (k ? 8 : 0);
        const x1 = (k + 1) * w - (k < 3 ? 8 : 0);
        return (
          <g key={h}>
            {k > 0 && <path d={`M${r1(k * w)} 6V${alto - 6}`} stroke="#c3d0da" strokeWidth="1.6" />}
            <path d={trazo((x) => s * a * avance * Math.cos(h * x), { a: VUELTA, x0, x1, y: 33, alto: amp, n: h * 22 })} fill="none" stroke="#c96f00" strokeWidth={ancha ? 3.4 : 2.4} strokeLinejoin="round" strokeLinecap="round" />
            <text x={r1((x0 + x1) / 2)} y={alto - letra * 1.55} textAnchor="middle" fontSize={letra} fontWeight="600" fill={AZUL}>{ancha ? `Armónico ${h}: ${h * 60} Hz` : `${h * 60} Hz`}</text>
            <text x={r1((x0 + x1) / 2)} y={alto - letra * 0.3} textAnchor="middle" fontSize={letra * 1.08} fontWeight="800" fill={AZUL}>{(100 * a * avance).toFixed(1)} %</text>
          </g>
        );
      })}
    </svg>
  );
}
