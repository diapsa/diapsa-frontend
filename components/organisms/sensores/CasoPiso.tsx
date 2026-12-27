import { AZUL, HIERRO, MARINO, vista, type Ojo } from "../balanceo/solidos";
import { tono } from "../refaccion/impulsor";
import { Bloque } from "../termicas/trazos";
import { TrazoSello } from "./sellos";
import css from "./sensores.module.css";

/**
 * El caso real, día por día: antes, el día que se reparó el piso y después.
 * Los valores llegan de `tendenciaIntervencion`; aquí no se escribe ninguno.
 * Va sobre fondo marino. "ancha" para computadora, "alta" para celular.
 */

const ANTES = "#8db7d0";
const DESPUES = "#3fbf7c";
const NARANJA = "#fc9f01";

/** El pedazo de piso con su parche nuevo. */
function Losa({ x, y, k }: { x: number; y: number; k: number }) {
  const o: Ojo = { giro: 30, elevacion: 28, escala: 30 * k, cx: x, cy: y };
  const l = vista(o);
  return (
    <>
      <Bloque c={{ id: "svlo" }} l={l} t={HIERRO} x={[-0.62, 0.62]} y={[0, 0.34]} z={[-0.72, 0.72]} grueso={1.4} />
      <path d={l.linea([[-0.3, 0.34, -0.44], [-0.36, 0.34, 0.1], [-0.14, 0.34, 0.46], [0.3, 0.34, 0.36], [0.34, 0.34, -0.2], [0.04, 0.34, -0.5]], true)} fill={tono(MARINO, 0.62)} stroke={AZUL} strokeWidth="1.4" strokeLinejoin="round" />
    </>
  );
}

export interface CasoPisoProps {
  forma?: "ancha" | "alta";
  serie: { dia: string; valor: number | null }[];
  antes: number;
  despues: number;
  /** En dos renglones: ["Bajó", "45 %"]. */
  cambio: [string, string];
  titulo?: string;
}

export default function CasoPiso({ forma = "ancha", serie, antes, despues, cambio, titulo }: CasoPisoProps) {
  const chica = forma === "alta";
  const [W, H] = chica ? [350, 340] : [860, 420];
  const [x0, x1, y0, y1] = chica ? [4, 346, 64, 300] : [6, 854, 62, 372];
  const letra = chica ? 15.5 : 17;
  const tope = 18;
  const paso = (x1 - x0) / serie.length;
  const X = (i: number) => Math.round((x0 + i * paso) * 10) / 10;
  const Y = (v: number) => Math.round((y1 - (v / tope) * (y1 - y0)) * 10) / 10;
  const corte = serie.findIndex((s) => s.valor === null);
  const hueco = chica ? 3 : 7;
  const medio = X(corte) + paso / 2;
  const numero = (v: number) => v.toFixed(1);
  const [xa, xb] = [X(corte + 1), x1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {serie.map((s, i) => s.valor !== null && (
        <rect key={s.dia} className={css.crece} style={{ animationDelay: `${(i * 0.035).toFixed(2)}s` }} x={X(i) + hueco / 2} y={Y(s.valor)} width={Math.round((paso - hueco) * 10) / 10} height={Math.round((y1 - Y(s.valor)) * 10) / 10} rx="2" fill={i < corte ? ANTES : DESPUES} />
      ))}
      <path d={`M${x0} ${y1}H${x1}`} stroke="#fff" strokeWidth="1.6" opacity=".7" />
      <g fill="#fff" fontSize={letra} fontWeight="600" textAnchor="middle">
        {serie.map((s, i) => (!chica || i % 4 === 0) && <text key={s.dia} x={X(i) + paso / 2} y={y1 + letra * 1.5}>{s.dia.slice(0, 2)}</text>)}
      </g>
      {/* promedio de antes, prolongado hasta el final para ver cuánto bajó */}
      <path d={`M${x0} ${Y(antes)}H${x1}`} stroke={AZUL} strokeWidth="6" />
      <path d={`M${x0} ${Y(antes)}H${x1}`} stroke="#fff" strokeWidth="2.4" strokeDasharray="7 6" />
      <path d={`M${xa} ${Y(despues)}H${xb}`} stroke={AZUL} strokeWidth="6" />
      <path d={`M${xa} ${Y(despues)}H${xb}`} stroke="#fff" strokeWidth="2.4" strokeDasharray="7 6" />
      <g fill="#fff" fontWeight="800">
        <text x={x0} y={y0 - 26} fontSize={letra}>
          Antes <tspan fontSize={letra * 1.9} dx="4">{numero(antes)}</tspan> <tspan fontWeight="500">mm/s</tspan>
        </text>
        <text x={x1} y={y0 - 26} fontSize={letra} textAnchor="end">
          Después <tspan fontSize={letra * 1.9} dx="4">{numero(despues)}</tspan>
        </text>
      </g>
      {/* lo que bajó, en el hueco que dejó la reparación */}
      <path className={css.llega} d={`M${medio} ${Y(antes) + 8}V${Y(despues)}m-9 -10l9 10l9 -10`} fill="none" stroke={NARANJA} strokeWidth={chica ? 4 : 5} strokeLinecap="round" strokeLinejoin="round" />
      <g textAnchor="middle" fontWeight="800" fill={NARANJA}>
        <text x={(xa + xb) / 2} y={(Y(antes) + Y(despues)) / 2 - (chica ? 2 : 6)} fontSize={chica ? 16 : 25}>{cambio[0]}</text>
        <text x={(xa + xb) / 2} y={(Y(antes) + Y(despues)) / 2 + (chica ? 17 : 30)} fontSize={chica ? 18 : 37}>{cambio[1]}</text>
      </g>
      <Losa x={medio} y={y1 - (chica ? 9 : 14)} k={chica ? 0.62 : 1.25} />
      <g transform={`translate(${medio} ${y1 - (chica ? 46 : 78)}) scale(${chica ? 0.5 : 0.72})`}>
        <TrazoSello clase="bien" />
      </g>
    </svg>
  );
}
