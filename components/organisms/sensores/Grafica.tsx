import { CARGAS_ALTAS, DE_FABRICA, HORAS, NACE, PROPIO, SEMANA, avisos, configurado, dia, hora, parejo, type Lectura } from "./lecturas";
import { ROJO, TrazoSello } from "./sellos";
import css from "./sensores.module.css";

/**
 * La semana del Ventilador 2 con su límite. La línea de vibración es siempre la
 * misma; lo que cambia es el límite, y con él los avisos: salen de lecturas.ts.
 *
 * Trae dos medidas porque el texto no se puede encoger: "ancha" para
 * computadora y "alta" para celular, dibujada a su tamaño real. El recorte de
 * la oferta también tiene la suya para celular.
 */

const AZUL = "#002e46";
const NARANJA = "#fc9f01";
const TOPE = 7;

type Forma = "ancha" | "alta" | "recorte" | "recorteCel";

interface Medidas {
  ancho: number;
  alto: number;
  /** Izquierda, arriba, derecha y abajo del área de lecturas. */
  area: [number, number, number, number];
  letra: number;
  sello: number;
}

const MEDIDAS: Record<Forma, Medidas> = {
  ancha: { ancho: 860, alto: 440, area: [38, 30, 850, 392], letra: 16, sello: 0.66 },
  alta: { ancho: 350, alto: 330, area: [27, 28, 346, 294], letra: 15.5, sello: 0.5 },
  recorte: { ancho: 360, alto: 210, area: [6, 18, 354, 178], letra: 15.5, sello: 0.5 },
  recorteCel: { ancho: 256, alto: 190, area: [4, 18, 252, 160], letra: 15, sello: 0.5 },
};

/** El límite que corresponde a una altura del dibujo, de 0 (arriba) a 1. Para arrastrarlo ahí mismo. */
export const limiteEn = (forma: "ancha" | "alta", y: number) => {
  const { alto, area } = MEDIDAS[forma];
  return ((area[3] - y * alto) / (area[3] - area[1])) * TOPE;
};

const r1 = (v: number) => Math.round(v * 10) / 10;

export interface GraficaProps {
  forma?: Forma;
  modo: "parejo" | "configurado";
  /** Límite parejo en mm/s. */
  limite: number;
  /** Prefijo de los recortes, distinto en cada gráfica de la página. */
  id: string;
  /** Qué se ve, para lector de pantalla. Sin él, el dibujo es decorativo. */
  titulo?: string;
}

export default function Grafica({ forma = "ancha", modo, limite, id, titulo }: GraficaProps) {
  const M = MEDIDAS[forma];
  const [x0, y0, x1, y1] = M.area;
  /* el recorte se queda con la parte de la semana que lo dice todo: carga alta, arranque y falla */
  const recorte = forma === "recorte" || forma === "recorteCel";
  const [h0, h1] = recorte ? [73, HORAS] : [0, HORAS];
  const X = (h: number) => r1(x0 + ((h - h0) / (h1 - h0)) * (x1 - x0));
  const Y = (v: number) => r1(y1 - (v / TOPE) * (y1 - y0));
  const listo = modo === "configurado";
  const seVe = (h: number) => h >= h0 && h < h1;

  /* la vibración, partida en los paros */
  const tramos: Lectura[][] = [[]];
  for (const l of SEMANA.filter((l) => seVe(l.h))) {
    if (l.v === null) tramos.push([]);
    else tramos[tramos.length - 1].push(l);
  }
  const vivos = tramos.filter((t) => t.length);
  const linea = vivos.map((t) => `M${t.map((l) => `${X(l.h)} ${Y(l.v!)}`).join("L")}`).join("");

  /* el límite, un escalón por cada forma de trabajar */
  const escalones: { de: number; a: number; regimen: Lectura["regimen"] }[] = [];
  for (const l of SEMANA.filter((l) => seVe(l.h))) {
    const ult = escalones[escalones.length - 1];
    if (ult?.regimen === l.regimen) ult.a = l.h + 1;
    else {
      /* la subida de carga ya pertenece a la carga alta */
      const de = ult && l.regimen === "alta" ? l.h - 1 : l.h;
      if (ult) ult.a = de;
      escalones.push({ de, a: l.h + 1, regimen: l.regimen });
    }
  }
  const alturaDe = (e: (typeof escalones)[number]) => (listo && (e.regimen === "baja" || e.regimen === "alta") ? PROPIO[e.regimen] : limite);
  const cuenta = (e: (typeof escalones)[number]) => e.regimen === "baja" || e.regimen === "alta";
  const arribaDelLimite = escalones
    .filter((e) => !listo || cuenta(e))
    .map((e) => `M${X(e.de + (listo && e.regimen === "baja" ? 0.8 : 0))} ${y0 - 20}H${X(e.a - (listo && e.regimen === "baja" && e.a < HORAS ? 0.8 : 0))}V${Y(alturaDe(e))}H${X(e.de + (listo && e.regimen === "baja" ? 0.8 : 0))}z`)
    .join("");

  const suenan = avisos(listo ? configurado : parejo(limite)).filter((a) => seVe(a.h));
  const callados = listo ? avisos(parejo(DE_FABRICA)).filter((a) => a.causa !== "falla" && seVe(a.h)) : [];
  const avisaFalla = suenan.find((a) => a.causa === "falla");
  const ultima = SEMANA[HORAS - 1];
  const s = M.sello;
  const sobre = (v: number) => Y(v) - 25 * s;
  const chica = forma !== "ancha";
  const texto = { fontSize: M.letra, fontWeight: 700, fill: AZUL } as const;
  /* letras con borde blanco: se leen sobre la línea y sobre las bandas */
  const halo = { stroke: "#fff", strokeWidth: 5, strokeLinejoin: "round", paintOrder: "stroke" } as const;
  const dias = Array.from({ length: 7 }, (_, k) => k).filter((k) => k * 24 + 24 > h0);

  return (
    <svg viewBox={`0 0 ${M.ancho} ${M.alto}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <clipPath id={`${id}sobre`}>
        <path d={arribaDelLimite} />
      </clipPath>

      {/* fondo: días, bandas de carga alta y tres rayas de referencia */}
      {CARGAS_ALTAS.filter(([a]) => seVe(a)).map(([a, b]) => (
        <rect key={a} x={X(a - 1)} y={y0} width={r1(X(b) - X(a - 1))} height={y1 - y0} fill="#d3e6f3" />
      ))}
      <path d={[2, 4, 6].map((v) => `M${x0} ${Y(v)}H${x1}`).join("")} stroke="#cfdbe4" strokeWidth="1" />
      <path d={`M${x0} ${y1}H${x1}`} stroke={AZUL} strokeWidth="1.6" />
      <path d={dias.filter((k) => k * 24 > h0).map((k) => `M${X(k * 24)} ${y1}v6`).join("")} stroke={AZUL} strokeWidth="1.6" />
      {!recorte && (
        <g fontSize={M.letra} fill="#46606f" textAnchor="end">
          {[2, 4, 6].map((v) => (
            <text key={v} x={x0 - 7} y={Y(v) + M.letra * 0.35}>{v}</text>
          ))}
          <text x={chica ? 2 : 4} y={y0 - 12} textAnchor="start">mm/s</text>
        </g>
      )}
      <g fontSize={M.letra} fontWeight="600" fill={AZUL} textAnchor="middle">
        {dias.map((k) => {
          const nombre = dia(k * 24);
          const medio = (X(Math.max(k * 24, h0)) + X(k * 24 + 24)) / 2;
          return <text key={k} x={r1(medio)} y={y1 + M.letra * 1.75}>{forma === "alta" || forma === "recorteCel" ? nombre[0] : nombre}</text>;
        })}
      </g>

      {/* el límite: al configurarlo, cada escalón se acomoda en su lugar */}
      <g stroke={NARANJA} strokeWidth={chica ? 4 : 5} className={css.limite}>
        {escalones.map((e) => (
          <path key={e.de} d={`M${X(e.de) - 0.4} 0H${X(e.a) + 0.4}`} style={{ transform: `translateY(${Y(alturaDe(e))}px)`, opacity: listo && !cuenta(e) ? 0 : 1 }} />
        ))}
      </g>
      {listo && (
        <path
          className={css.llega}
          d={escalones.filter((e, k) => e.regimen === "alta" && k).map((e) => `M${X(e.de)} ${Y(PROPIO.baja)}V${Y(PROPIO.alta)}M${X(e.a)} ${Y(PROPIO.baja)}V${Y(PROPIO.alta)}`).join("")}
          stroke={NARANJA}
          strokeWidth={chica ? 4 : 5}
          strokeLinecap="square"
        />
      )}

      {/* la vibración: lo que pasa el límite se pinta de rojo y más grueso */}
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={linea} stroke="#fff" strokeWidth={chica ? 5 : 6.5} opacity=".85" />
        <path d={linea} stroke={AZUL} strokeWidth={chica ? 2 : 2.8} />
        <path d={linea} stroke={ROJO} strokeWidth={chica ? 3.4 : 4.6} clipPath={`url(#${id}sobre)`} />
      </g>

      {/* aquí nace la falla: el lector lo ve desde el principio, haya aviso o no */}
      {!recorte && <g>
        <path d={`M${X(NACE)} ${Y(0.98)}V${Y(0.62)}H${X(HORAS - 1)}V${Y(0.98)}`} fill="none" stroke={ROJO} strokeWidth="2.2" />
        <text x={chica ? x1 : r1((X(NACE) + X(HORAS - 1)) / 2)} y={Y(0.62) + M.letra * 1.12} textAnchor={chica ? "end" : "middle"} {...texto} fill={ROJO}>
          {chica ? "Aquí está la falla" : "Aquí está naciendo la falla"}
        </text>
      </g>}
      {!avisaFalla && (
        <g className={css.llega}>
          <circle cx={X(ultima.h)} cy={Y(ultima.v!)} r={chica ? 4 : 5.5} fill="#fff" stroke={ROJO} strokeWidth="3" />
          <text x={X(ultima.h) + (chica ? 2 : 0)} y={Y(Math.max(ultima.v!, limite < 4 ? limite : 0)) - 14} textAnchor="end" {...texto} {...halo}>
            Sin aviso
          </text>
        </g>
      )}

      {/* cuánto vale el límite, sobre el eje */}
      {!listo && !recorte && (
        <g transform={`translate(0 ${Y(limite)})`}>
          <rect x={chica ? 0 : 2} y={-M.letra * 0.75} width={x0 + 2} height={M.letra * 1.5} rx="3" fill={NARANJA} />
          <text x={x0 / 2 + (chica ? 1 : 3)} y={M.letra * 0.35} textAnchor="middle" {...texto}>{limite.toFixed(1)}</text>
        </g>
      )}

      {/* lo que se descarta al configurar, con su motivo */}
      {callados.map((a) => (
        <g key={a.h} className={css.llega} transform={`translate(${X(a.h + (a.causa === "carga" ? 2.5 : 0))} ${sobre(a.v + (a.causa === "carga" ? 0.95 : 0))}) scale(${s})`}>
          <TrazoSello clase="descartado" />
        </g>
      ))}
      {suenan.map((a) => (
        <g key={a.h} transform={`translate(${X(a.h)} ${sobre(a.v)})`}>
          <g className={css.cae}>
            <g transform={`scale(${a.causa === "falla" && listo ? s * 1.35 : s})`}>
              <TrazoSello clase={listo && a.causa === "falla" ? "precaucion" : "alarma"} />
            </g>
          </g>
        </g>
      ))}
      {!chica && (
        <g {...texto} {...halo}>
          <text x={X(6) + 18} y={sobre(6) + 6}>Arranque</text>
          {listo ? (
            <g className={css.llega} textAnchor="end">
              <text x={X(82) - 4} y={Y(PROPIO.alta) + 6}>Con más carga</text>
              <text x={X(82) - 4} y={Y(PROPIO.baja) - 11}>Límite normal</text>
            </g>
          ) : (
            <text x={X(82) - 4} y={Y(3.4) + 6} textAnchor="end">Más carga</text>
          )}
        </g>
      )}
      {listo && avisaFalla && (
        <text x={X(avisaFalla.h)} y={sobre(avisaFalla.v) - 40 * s} textAnchor="middle" className={css.llega} {...texto} {...halo} fontSize={M.letra * 1.12}>
          {chica ? `${dia(avisaFalla.h).slice(0, 3)} ${hora(avisaFalla.h)}` : `${dia(avisaFalla.h)} ${hora(avisaFalla.h)}`}
        </text>
      )}
    </svg>
  );
}
