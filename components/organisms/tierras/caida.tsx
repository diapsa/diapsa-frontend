import { tono } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, NARANJA } from "../balanceo/solidos";
import type { ServiceTierras } from "@/types/servicio";
import { ENGANA, LIMITE, RECORRIDO, REGLA, lectura } from "./curva";
import { Suelo } from "./registros";
import { Cable, NO_CUMPLE, red, suave, trazo, type XY } from "./suelo";
import css from "./tierras.module.css";

/**
 * La medición por caída de potencial. Arriba la curva y abajo el terreno, sobre
 * el mismo eje: el punto de la curva siempre cae a plomo sobre la estaca que se
 * mueve. La estaca de corriente es la lejana y no se mueve.
 *
 * El dibujo sale completo del servidor. Quien lo contenga manda la posición con
 * tres datos: --p (de 0 a 1, dónde va la estaca), --y (lo que se lee, de
 * `lectura(p)`) y data-zona (de `zona(p)`). Sin ellos, la estaca queda al 62 %.
 * La cabeza de esa estaca es la perilla: la pone MueveEstaca encima, a la altura
 * que dice CARRIL. Usa las piezas de SurtidoRegistros.
 */

interface Formato {
  w: number;
  h: number;
  /** Centro del electrodo, y distancia hasta la estaca de corriente. */
  x0: number;
  d: number;
  /** Línea de cero de la gráfica y alto del valor verdadero. */
  cero: number;
  alto: number;
  suelo: number;
  /** Cuánto sale la perilla del ras del suelo. */
  alza: number;
  /** Tamaño del registro. */
  t: number;
  letra: number;
  /** El instrumento, si cabe. */
  aparato?: number;
  zona: number;
}

const FORMATOS: Record<"ancho" | "alto", Formato> = {
  ancho: { w: 1180, h: 556, x0: 262, d: 800, cero: 226, alto: 150, suelo: 342, alza: 62, t: 0.66, letra: 17, aparato: 90, zona: 0.24 },
  alto: { w: 390, h: 386, x0: 50, d: 302, cero: 158, alto: 100, suelo: 244, alza: 42, t: 0.38, letra: 15.4, zona: 0.24 },
};

/** Por dónde corre la perilla, en porcentaje del dibujo. */
export const CARRIL = Object.fromEntries(
  (["ancho", "alto"] as const).map((k) => {
    const { x0, d, w, h, suelo, alza } = FORMATOS[k];
    return [k, { left: ((x0 + d * RECORRIDO[0]) / w) * 100, width: ((d * (RECORRIDO[1] - RECORRIDO[0])) / w) * 100, top: ((suelo - alza) / h) * 100 }];
  }),
) as Record<"ancho" | "alto", { left: number; width: number; top: number }>;

/** Estaca de metal. `y` es el ras del suelo; la que se mueve no lleva asa, porque su asa es la perilla. */
function Estaca({ id, alza, hondo, k }: { id: string; alza?: number; hondo: number; k: number }) {
  const [a, b] = alza ? ["#ffd48a", NARANJA] : [tono(ACERO, 0.95), tono(ACERO, 0.35)];
  const w = 5.5 * k;
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={-w} y1="0" x2={w} y2="0">
        <stop offset=".2" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
      <path d={`M${red(-w)} ${red(-(alza ?? 34 * k))}H${red(w)}V${red(hondo - 14 * k)}L0 ${red(hondo)}L${red(-w)} ${red(hondo - 14 * k)}z`} fill={`url(#${id})`} stroke={AZUL} strokeWidth="1.3" strokeLinejoin="round" />
      {!alza && <rect x={red(-17 * k)} y={red(-46 * k)} width={red(34 * k)} height={red(13 * k)} rx={red(6 * k)} fill={tono(ACERO, 0.7)} stroke={AZUL} strokeWidth="1.3" />}
      <rect x={red(-9 * k)} y={red(-24 * k)} width={red(18 * k)} height={red(9 * k)} rx="2" fill={tono(MARINO, 0.4)} stroke={AZUL} />
    </>
  );
}

type Textos = Pick<ServiceTierras["medicion"], "pantalla" | "rotulos">;

/** Lo que enseña el aparato según la zona. Se dibuja sobre 132 por 66. */
function Lectura({ pantalla, rotulos }: Textos) {
  return (
    <>
      <rect x="1" y="1" width="130" height="64" rx="4" fill="#dcebe6" stroke={AZUL} strokeWidth="1.6" />
      <g fontWeight="800" textAnchor="middle" fill={AZUL}>
        <text className={css.dicePlana} x="66" y="44" fontSize="31">
          {rotulos.valor}
        </text>
        <g className={css.diceParece}>
          <text x="66" y="24" fontSize="18">
            {pantalla.menos[0]}
          </text>
          <text x="66" y="54" fontSize="29">
            {pantalla.menos[1]}
          </text>
        </g>
        <g className={css.diceCambia}>
          <text x="55" y="41" fontSize="23">
            {pantalla.cambia}
          </text>
          <path d="M113 47V21M104 30L113 20L122 30" fill="none" stroke={AZUL} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </>
  );
}

/** La pantalla sola, para celular: ahí no cabe el aparato en el dibujo. */
export function Pantalla(textos: Textos) {
  return (
    <svg viewBox="0 0 132 66" className="h-auto w-full" aria-hidden="true">
      <Lectura {...textos} />
    </svg>
  );
}

/** El telurómetro, sin marca. */
function Aparato({ x, y, ...textos }: { x: number; y: number } & Textos) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-78 -118H62L76 -132H-64z" fill={tono(HIERRO, 0.7)} stroke={AZUL} strokeLinejoin="round" />
      <path d="M62 -118L76 -132V-14L62 0z" fill={tono(MARINO, 0.2)} stroke={AZUL} strokeLinejoin="round" />
      <rect x="-78" y="-118" width="140" height="118" rx="5" fill={tono(MARINO, 0.5)} stroke={AZUL} strokeWidth="1.3" />
      <g transform="translate(-74 -112)">
        <Lectura {...textos} />
      </g>
      {[-52, -8, 36].map((cx, i) => (
        <circle key={cx} cx={cx} cy="-23" r="10" fill={[tono(HIERRO, 0.9), NARANJA, tono(ACERO, 0.6)][i]} stroke={AZUL} strokeWidth="1.3" />
      ))}
    </g>
  );
}

export function DibujoCaida({ formato, rotulos, pantalla }: { formato: "ancho" | "alto" } & Textos) {
  const { w, h, x0, d, cero, alto, suelo, alza, t, letra, aparato, zona } = FORMATOS[formato];
  const ancho = formato === "ancho";
  const id = `tfk${formato[1]}`;
  const X = (p: number) => x0 + d * p;
  const Y = (p: number) => cero - alto * lectura(p);
  const [p0, p1] = RECORRIDO;
  /** La curva entre dos distancias. */
  const tramo = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n).map((p): XY => [X(p), Y(p)]);
  const curva = trazo(tramo(p0, p1, 72));
  const ylim = cero - alto * LIMITE;
  const xc = X(1);
  const k = ancho ? 1 : 0.62;
  const hondo = 80 * k;
  const ras = suelo - 13 * k;
  const texto = { fontSize: letra, fontWeight: 700, fill: "#fff" } as const;
  const halo = { stroke: "#002338", strokeWidth: 5, strokeLinejoin: "round", paintOrder: "stroke" } as const;
  const [zr, zh] = [d * zona, (h - suelo) * 0.82];
  /** Hasta dónde sube la franja del tramo plano. */
  const techo = ancho ? 1.46 : 1.56;
  const izq = aparato ? aparato + 62 : -700;
  const mueve = { "--d": `${d}px` } as React.CSSProperties;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" style={{ overflow: "visible" }} aria-hidden="true">
      <Suelo y={suelo} hasta={h} id={id} />
      <defs>
        <radialGradient id={`${id}z`} cx=".5" cy="0" r="1" gradientTransform="translate(.25 0) scale(.5 1)">
          <stop offset="0" stopColor="#cfe6f3" stopOpacity=".62" />
          <stop offset=".75" stopColor="#8fc0dc" stopOpacity=".3" />
          <stop offset="1" stopColor="#8fc0dc" stopOpacity=".16" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <rect className={css.hasta} x={x0} y={cero - alto * 2} width={d} height={alto * 2.2} style={{ transformOrigin: `${x0}px 0` }} />
        </clipPath>
      </defs>

      {/* zona plana: de la curva al terreno */}
      <g className={css.zPlana}>
        <rect x={X(0.52)} y={red(cero - alto * techo)} width={red(d * 0.2)} height={red(ras - cero + alto * techo)} fill="#fff" opacity=".17" />
      </g>

      {/* las dos zonas donde la lectura sale falsa */}
      {[
        [x0, css.zCerca],
        [xc, css.zLejos],
      ].map(([x, clase]) => (
        <g key={clase as string} className={clase as string}>
          <path d={`M${red((x as number) - zr)} ${suelo}A${red(zr)} ${red(zh)} 0 0 0 ${red((x as number) + zr)} ${suelo}z`} fill={`url(#${id}z)`} stroke="#cfe6f3" strokeWidth="1.6" strokeDasharray="5 6" />
        </g>
      ))}

      {/* la corriente va del electrodo a la estaca lejana */}
      <g fill="none" stroke="#fff" strokeWidth="1.8" strokeDasharray=".1 9" strokeLinecap="round" opacity=".5">
        {[0.34, 0.6, 0.86].map((q) => (
          <path key={q} d={`M${x0 + 10} ${red(suelo + 118 * t + q * 60 * t)}C${red(X(0.25))} ${red(suelo + (h - suelo) * q * 1.12)} ${red(X(0.75))} ${red(suelo + (h - suelo) * q * 1.12)} ${red(xc - 6)} ${red(suelo + hondo * (0.4 + q * 0.5))}`} />
        ))}
      </g>

      {/* el registro B, abierto y en corte, con su electrodo suelto de la red */}
      <g transform={`translate(${x0} ${suelo}) scale(${t})`}>
        <use href="#tf-r-brocal" />
        <use href="#tf-r-corroido" />
        <use href="#tf-r-abrazadera" />
      </g>

      {/* cables de prueba: electrodo, estaca que se mueve y estaca lejana */}
      <Cable d={suave([[izq, ras - 16 * k], [x0 - 84 * t, ras - 26 * k], [x0 - 36 * t, suelo + 32 * t], [x0 - 8, suelo + 32 * t]], 16)} ancho={4} color="#dbe9f2" />
      <path d={`M${izq} ${red(ras + 2)}H${red(xc)}`} stroke="#001a2a" strokeWidth="5.4" />
      <path d={`M${izq} ${red(ras + 2)}H${red(xc)}`} stroke="#b9cfdd" strokeWidth="3" />
      <g transform={`translate(${x0} ${red(ras - 7 * k)})`}>
        <path d={`M0 0H${izq - x0}`} stroke="#001a2a" strokeWidth="5.4" />
        <path d={`M0 0H${izq - x0}`} stroke={NARANJA} strokeWidth="3" />
        <rect className={css.estira} y="-2.7" width={d} height="5.4" fill="#001a2a" />
        <rect className={css.estira} y="-1.5" width={d} height="3" fill={NARANJA} />
      </g>
      {aparato && <Aparato x={aparato} y={suelo - 6} rotulos={rotulos} pantalla={pantalla} />}

      {/* gráfica: en rojo, el tramo donde el malo parece bueno */}
      <path d={`${trazo(tramo(p0, ENGANA, 12))}V${cero}H${red(X(p0))}z`} fill={NO_CUMPLE} opacity=".75" />
      <path d={`M${x0} ${red(cero - alto * 1.5)}V${cero}H${red(xc)}`} fill="none" stroke="#fff" strokeWidth="1.8" opacity=".75" strokeLinejoin="round" />
      <path d={`M${x0} ${red(ylim)}H${red(xc)}`} stroke="#ffb3b3" strokeWidth="2" strokeDasharray="7 6" />
      <path d={curva} fill="none" stroke="#fff" strokeWidth="3" opacity=".45" />
      <g clipPath={`url(#${id}c)`}>
        <path d={curva} fill="none" stroke={NARANJA} strokeWidth="4.6" strokeLinejoin="round" />
      </g>
      <path d={`M${red(X(REGLA))} ${cero - 7}V${cero + 7}`} stroke="#fff" strokeWidth="2.4" />

      <g transform={`translate(${red(xc)} ${suelo})`}>
        <Estaca id={`${id}e`} hondo={hondo} k={k} />
      </g>

      {/* de la curva a la estaca, a plomo */}
      <g className={css.mueve} style={mueve}>
        <g transform={`translate(${x0} 0)`} opacity=".8">
          <path d={`M0 ${cero}V${suelo - alza}`} stroke="#fff" strokeWidth="1.8" />
          <rect className={css.crece} x="-.9" y={red(cero - alto)} width="1.8" height={alto} fill="#fff" style={{ transformOrigin: `0 ${cero}px` }} />
        </g>
      </g>

      {/* rótulos */}
      <g {...texto}>
        <text x={red(X(ENGANA) + 6)} y={red(cero - letra * 0.6)} fill="#ffc9c9">
          {pantalla.falsa}
        </text>
        <text x={red(xc)} y={red(ylim + letra * 1.25)} textAnchor="end" fill="#ffc9c9" {...halo}>
          {rotulos.limite}
        </text>
        <g className={css.zPlana}>
          {rotulos.plana.map((r, i) => (
            <text key={r} x={red(X(0.62))} y={red(cero - alto * techo + letra * (1.2 + i * 1.12))} textAnchor="middle">
              {r}
            </text>
          ))}
        </g>
        <text x={red(X(REGLA))} y={cero + letra * 1.35} textAnchor="middle" {...halo} stroke="#0c2f45">
          {rotulos.regla}
        </text>
        <text x={ancho ? x0 : 8} y={red(h - letra * 1.5)} textAnchor={ancho ? "middle" : "start"} {...halo} stroke="#0f3a55">
          {rotulos.registro}
        </text>
        {rotulos.lejos.map((r, i) => (
          <text key={r} x={red(ancho ? xc : w - 8)} y={red(suelo + hondo + letra * (1.5 + i * 1.2))} textAnchor={ancho ? "middle" : "end"}>
            {r}
          </text>
        ))}
      </g>

      {/* la estaca y su lectura en la curva */}
      <g className={css.mueve} style={mueve}>
        <g transform={`translate(${x0} 0)`}>
          <g transform={`translate(0 ${suelo})`}>
            <Estaca id={`${id}p`} alza={alza} hondo={hondo} k={k} />
          </g>
          <g className={css.sube2} style={{ "--a": `${-alto}px` } as React.CSSProperties}>
            <circle cy={cero} r={ancho ? 11 : 9} fill={NARANJA} stroke="#fff" strokeWidth="3.4" />
          </g>
          <text className={css.invita} x={ancho ? 34 : 27} y={red(suelo - alza + letra * 0.35)} fontSize={letra * 1.12} fontWeight="800" fill="#ffb53d" {...halo}>
            {rotulos.mueve}
          </text>
        </g>
      </g>
    </svg>
  );
}
