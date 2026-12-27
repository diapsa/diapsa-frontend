import { useId, type ReactNode } from "react";
import { AZUL, DIAS, HORAS_DIA, NARANJA, ORDEN_NOCHES, r1 } from "./calculos";
import css from "./energia.module.css";

/**
 * El recibo de luz, genérico, y lo que no enseña: el mes hora por hora. Son la
 * misma hoja de papel, por los dos lados. No lleva logotipo, colores ni formato
 * de nadie: solo un renglón está vivo.
 *
 * La misma cuadrícula (días a lo ancho, horas hacia abajo) sirve para el mes y
 * para la semana del informe.
 */

const DIA = "#2f6b8d";
const NOCHE = "#0b3a55";
const PAPEL = "#fdfefe";
const RENGLON = "#d5dfe6";
/** Los patrones no se repiten aunque la misma hoja salga dos veces, una para celular y otra para computadora. */
const limpio = (id: string) => `en${id.replace(/\W/g, "")}`;

/* ---------- la cuadrícula ---------- */

interface CuadriculaProps {
  x: number;
  y: number;
  w: number;
  h: number;
  dias: number;
  /** Qué noches salieron mal, contando desde 0. */
  malas: readonly number[];
  id: string;
}

/** Cada columna es un día, de las 6 de la mañana a las 6 del día siguiente. */
export function Cuadricula({ x, y, w, h, dias, malas, id }: CuadriculaProps) {
  const [cw, ch] = [w / dias, h / 24];
  const yn = y + ch * HORAS_DIA;
  const raya = (ancho: number) => Math.max(1, Math.min(2.4, ancho * 0.09));
  const mala = malas.map((k) => `M${r1(x + k * cw)} ${r1(yn)}h${r1(cw)}V${r1(y + h)}h${r1(-cw)}z`).join("");
  return (
    <>
      <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0H7V7H0z" fill={NARANJA} />
        <path d="M0 0V7" stroke={AZUL} strokeWidth="2.6" opacity=".55" />
      </pattern>
      <path d={`M${x} ${y}h${w}V${r1(yn)}H${x}z`} fill={DIA} />
      <path d={`M${x} ${r1(yn)}h${w}V${r1(y + h)}H${x}z`} fill={NOCHE} />
      {mala && <path d={mala} fill={`url(#${id})`} />}
      <path d={Array.from({ length: 23 }, (_, k) => `M${x} ${r1(y + (k + 1) * ch)}h${w}`).join("")} stroke={PAPEL} strokeWidth={raya(ch)} />
      <path d={Array.from({ length: dias - 1 }, (_, k) => `M${r1(x + (k + 1) * cw)} ${y}v${h}`).join("")} stroke={PAPEL} strokeWidth={raya(cw)} />
      <path d={`M${x} ${r1(yn)}h${w}`} stroke={PAPEL} strokeWidth="3" />
      {mala && <path d={mala} fill="none" stroke={NARANJA} strokeWidth="1.6" />}
    </>
  );
}

/** Rótulos de un lado: qué parte es de día y cuál de noche. */
function Lados({ x, y, h, letra, textos }: { x: number; y: number; h: number; letra: number; textos: { dia: string; noche: string } }) {
  const corte = y + (h * HORAS_DIA) / 24;
  return (
    <g fontSize={letra} fontWeight="700" fill={AZUL} textAnchor="end">
      <text x={x} y={r1((y + corte) / 2 + letra * 0.35)}>{textos.dia}</text>
      <text x={x} y={r1((corte + y + h) / 2 + letra * 0.35)}>{textos.noche}</text>
    </g>
  );
}

/* ---------- la hoja ---------- */

export type FormaHoja = "alta" | "ancha" | "chica" | "tira";
const HOJAS: Record<FormaHoja, { w: number; h: number; margen: number; letra: number }> = {
  alta: { w: 400, h: 430, margen: 30, letra: 20 },
  ancha: { w: 760, h: 420, margen: 34, letra: 20.6 },
  chica: { w: 350, h: 262, margen: 14, letra: 15.9 },
  tira: { w: 350, h: 108, margen: 16, letra: 17 },
};

/** Papel con su sombra y su canto. Con `levanta`, la esquina de abajo deja ver lo que hay atrás. */
function Papel({ w, h, levanta, rasgado, children }: { w: number; h: number; levanta?: ReactNode; rasgado?: boolean; children: ReactNode }) {
  const id = limpio(useId());
  const [a, b] = [w * 0.34, h * 0.27];
  const borde = rasgado
    ? `M0 0H${w}V${h - 6}${Array.from({ length: 14 }, (_, k) => `L${r1(w - (w * (k + 0.5)) / 14)} ${h - (k % 2 ? 1 : 11)}`).join("")}L0 ${h - 6}z`
    : levanta
      ? `M0 0H${w}V${h - b}L${w - a} ${h}H0z`
      : `M0 0H${w}V${h}H0z`;
  return (
    <>
      <path d={levanta ? `M8 10H${w + 9}V${h + 10}H8z` : borde} transform={levanta ? undefined : "translate(5 7)"} fill={AZUL} opacity=".28" />
      {levanta && (
        <>
          <clipPath id={`${id}a`}><path d={`M${w - a - 2} ${h}L${w} ${h - b - 2}V${h}z`} /></clipPath>
          <path d={`M${w - a} ${h}L${w} ${h - b}V${h}z`} fill={PAPEL} />
          <g clipPath={`url(#${id}a)`}>{levanta}</g>
        </>
      )}
      <path d={borde} fill={PAPEL} stroke={AZUL} strokeWidth="1.4" strokeLinejoin="round" />
      {children}
      {levanta && (
        <>
          {/* la esquina doblada hacia adentro, con su sombra */}
          <linearGradient id={`${id}d`} x1="1" y1="1" x2="0.25" y2="0.25">
            <stop offset="0" stopColor="#8fb2c6" />
            <stop offset=".35" stopColor="#e3edf4" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <path d={`M${w} ${h - b}L${w - a} ${h}Q${w - a * 1.02} ${h - b * 0.62} ${w - a * 0.86} ${h - b * 1.02}Q${w - a * 0.5} ${h - b * 0.86} ${w} ${h - b}z`} fill={AZUL} opacity=".22" transform="translate(-5 -4)" />
          <path d={`M${w} ${h - b}L${w - a} ${h}Q${w - a * 1.02} ${h - b * 0.62} ${w - a * 0.86} ${h - b * 1.02}Q${w - a * 0.5} ${h - b * 0.86} ${w} ${h - b}z`} fill={`url(#${id}d)`} stroke={AZUL} strokeWidth="1.4" strokeLinejoin="round" />
        </>
      )}
    </>
  );
}

const bloques = (xs: [number, number, number, number][]) => xs.map(([x, y, w, h]) => `M${r1(x)} ${r1(y)}h${r1(w)}v${h}h${r1(-w)}z`).join("");
/** Barras de un consumo cualquiera: es fondo, no se lee. */
const CONSUMO = [0.62, 0.7, 0.66, 0.78, 0.9, 1, 0.94, 0.86, 0.8, 0.72, 0.68, 0.74];

interface ReciboProps {
  /** Factor de potencia que trae impreso. */
  fp: number;
  /** Decimales del factor: 2 en la apertura, 3 en el mes. */
  decimales?: 2 | 3;
  forma?: FormaHoja;
  textos?: { titulo: string; renglon: string };
  titulo?: string;
}

/** El recibo por el frente. En "alta" va inclinado y con la esquina levantada; "tira" es solo el renglón vivo. */
export default function Recibo({ fp, decimales = 2, forma = "alta", textos = { titulo: "Tu recibo", renglon: "Factor de potencia" }, titulo }: ReciboProps) {
  const id = limpio(useId());
  const { w, h, margen: m, letra } = HOJAS[forma];
  const valor = fp.toFixed(decimales);
  const alta = forma === "alta";
  const a11y = titulo ? ({ role: "img", "aria-label": titulo } as const) : ({ "aria-hidden": true } as const);
  /** El renglón vivo: marcado con resaltador. */
  const vivo = (y: number, alto: number) => (
    <>
      <path d={`M${m - 10} ${y}H${w - m + 10}V${y + alto}H${m - 10}z`} fill="#ffe3b0" />
      <path d={`M${m - 10} ${y}V${y + alto}`} stroke={NARANJA} strokeWidth="7" />
      <text x={m + 4} y={r1(y + alto / 2 + letra * 0.35)} fontSize={alta ? letra * 1.19 : letra} fontWeight="700" fill={AZUL}>{textos.renglon}</text>
      <text x={w - m} y={r1(y + alto / 2 + alto * (alta ? 0.24 : 0.27))} textAnchor="end" fontSize={alto * (alta ? 0.68 : 0.78)} fontWeight="800" fill={AZUL} letterSpacing="-1">{valor}</text>
    </>
  );
  if (forma === "tira")
    return (
      <svg viewBox={`-2 -2 ${w + 10} ${h + 10}`} className="block h-auto w-full" {...a11y}>
        <Papel w={w} h={h} rasgado>
          <path d={bloques([[m, 14, 74, 9], [w - m - 96, 14, 96, 9]])} fill={RENGLON} />
          {vivo(34, 52)}
        </Papel>
      </svg>
    );

  const base = forma === "chica" ? 100 : 156;
  const alto = forma === "chica" ? 56 : 66;
  const yBarras = base + alto + (forma === "chica" ? 20 : 26);
  const hBarras = h - yBarras - (forma === "chica" ? 16 : alta ? 40 : 34);
  const wBarras = alta ? w * 0.52 : w - 2 * m;
  return (
    <svg viewBox={alta ? "-26 -22 472 500" : `-2 -2 ${w + 10} ${h + 12}`} className="block h-auto w-full" {...a11y}>
      <g transform={alta ? `rotate(-3 ${w / 2} ${h / 2})` : undefined}>
        <Papel w={w} h={h} levanta={alta ? <Cuadricula id={id} x={w - 190} y={h - 190} w={190} h={190} dias={9} malas={[6, 8]} /> : undefined}>
          <text x={m} y={m + letra * 1.05} fontSize={letra * 1.5} fontWeight="800" fill={AZUL} letterSpacing="-.5">{textos.titulo}</text>
          <path d={`M${m} ${m + letra * 1.9}H${w - m}`} stroke={AZUL} strokeWidth="3" />
          <path
            d={bloques([
              [w - m - w * 0.24, m + 2, w * 0.24, 9],
              [w - m - w * 0.17, m + 18, w * 0.17, 9],
              ...[0, 1].slice(0, forma === "chica" ? 1 : 2).flatMap((k): [number, number, number, number][] => {
                const y = m + letra * 1.9 + 18 + k * 25;
                return [[m, y, w * (0.32 - k * 0.07), 10], [w - m - w * (0.16 + k * 0.04), y, w * (0.16 + k * 0.04), 10]];
              }),
            ])}
            fill={RENGLON}
          />
          {vivo(base, alto)}
          <path d={bloques(CONSUMO.map((v, k) => [m + (k * wBarras) / 12, yBarras + hBarras * (1 - v), (wBarras / 12) * 0.66, r1(hBarras * v)]))} fill={RENGLON} />
          <path d={`M${m} ${r1(yBarras + hBarras + 1)}h${r1(wBarras)}`} stroke="#b5c5d0" strokeWidth="2" />
        </Papel>
      </g>
    </svg>
  );
}

interface MesPorHoraProps {
  /** Cuántas noches malas, de 0 a 30. Se reparten salteadas. */
  malas: number;
  forma?: "ancha" | "chica";
  textos?: { titulo: string; dia: string; noche: string; mala: string };
  titulo?: string;
}

/** El reverso del recibo: 30 días por 24 horas. Mide lo mismo que Recibo en "ancha" y en "chica". */
export function MesPorHora({ malas, forma = "ancha", textos = { titulo: "Tu mes, hora por hora", dia: "Día", noche: "Noche", mala: "Noche mala" }, titulo }: MesPorHoraProps) {
  const id = limpio(useId());
  const { w, h, margen: m, letra } = HOJAS[forma];
  const ancha = forma === "ancha";
  const [x, y] = [m + letra * 3.3, m + letra * (ancha ? 2.1 : 1.9)];
  const [gw, gh] = [w - m - x, h - y - m * (ancha ? 0.8 : 0.9) - letra * 0.9];
  const cw = gw / DIAS;
  return (
    <svg viewBox={`-2 -2 ${w + 10} ${h + 12}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <Papel w={w} h={h}>
        <text x={m} y={m + letra * 0.95} fontSize={letra * (ancha ? 1.25 : 1.05)} fontWeight="800" fill={AZUL}>{textos.titulo}</text>
        <Cuadricula id={id} x={x} y={y} w={gw} h={gh} dias={DIAS} malas={ORDEN_NOCHES.slice(0, malas)} />
        <g opacity={malas ? 1 : 0}>
          <path d={`M${w - m - letra * (textos.mala.length * 0.56 + 1.5)} ${m + letra * 0.12}h${letra}v${letra}h${-letra}z`} fill={`url(#${id})`} stroke={AZUL} />
          <text x={w - m} y={m + letra * 0.98} textAnchor="end" fontSize={letra} fontWeight="700" fill={AZUL}>{textos.mala}</text>
        </g>
        <Lados x={x - 8} y={y} h={gh} letra={letra} textos={textos} />
        <g fontSize={letra} fontWeight="600" fill={AZUL} textAnchor="middle">
          {[1, 10, 20, 30].map((d) => <text key={d} x={r1(x + (d - 0.5) * cw)} y={r1(y + gh + letra * 1.15)}>{d}</text>)}
        </g>
      </Papel>
    </svg>
  );
}

/** Voltea el recibo. Con data-lado="frente" afuera se ve el recibo; sin él, el reverso. */
export function Voltea({ frente, reverso, className = "" }: { frente: ReactNode; reverso: ReactNode; className?: string }) {
  return (
    <div className={`${css.voltea} ${className}`}>
      <div className={css.hoja}>
        <div>{frente}</div>
        <div className={css.reverso}>{reverso}</div>
      </div>
    </div>
  );
}

const INICIALES = ["L", "M", "M", "J", "V", "S", "D"];

interface SemanaProps {
  /** Con el punto 1 corregido, las noches se apagan. */
  corregida?: boolean;
  forma?: "ancha" | "chica";
  textos?: { dia: string; noche: string };
  titulo?: string;
}

/** Los siete días del registro, con la misma cuadrícula del mes. */
export function Semana({ corregida, forma = "ancha", textos = { dia: "Día", noche: "Noche" }, titulo }: SemanaProps) {
  const id = limpio(useId());
  const ancha = forma === "ancha";
  const [w, h, letra] = ancha ? [760, 210, 18] : [350, 176, 16];
  const x = letra * 3.9;
  const gh = h - letra * 1.6;
  const cw = (w - x) / 7;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <Cuadricula id={id} x={x} y={0} w={w - x} h={gh} dias={7} malas={corregida ? [] : INICIALES.map((_, k) => k)} />
      <Lados x={x - 9} y={0} h={gh} letra={letra} textos={textos} />
      <g fontSize={letra} fontWeight="700" fill={AZUL} textAnchor="middle">
        {INICIALES.map((d, k) => <text key={k} x={r1(x + (k + 0.5) * cw)} y={h - 4}>{d}</text>)}
      </g>
    </svg>
  );
}
