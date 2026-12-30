import type { CSSProperties } from "react";
import type { DibujoGases, MesGases } from "@/types/servicio";
import { AZUL } from "../balanceo/solidos";
import { TrazoSello } from "../sensores/sellos";
import { ACETILENO, CONEXION, CUADRO, ETILENO, salida, type XY } from "./medidas";
import css from "./gases.module.css";

const [CX, CY] = CONEXION;

/** De fría a al rojo: color de las placas, tamaño del halo, cuánto se ve y qué tan quemado está el papel. */
const CALOR = [
  { placa: "#d3dfe7", halo: 20, ve: 0, papel: 0 },
  { placa: "#ffb02a", halo: 54, ve: 0.95, papel: 0.1 },
  { placa: "#ff8a17", halo: 62, ve: 1, papel: 0.34 },
  { placa: "#f2601a", halo: 70, ve: 1, papel: 0.66 },
  { placa: "#dc2417", halo: 78, ve: 1, papel: 0.92 },
];

/** Un gas disuelto: aros pegados, para que no parezca burbuja de aire. */
export function TrazoGas({ cual }: { cual: "etileno" | "acetileno" }) {
  const aros = cual === "acetileno" ? [[-7, 3.8], [7, 3.8], [0, -7.8]] : [[-5.4, 0], [5.4, 0]];
  return (
    <g fill={cual === "acetileno" ? "#c81e1e" : "var(--secondary)"} stroke={cual === "acetileno" ? "#fff" : AZUL} strokeWidth={cual === "acetileno" ? 2.2 : 1.9}>
      {aros.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={cual === "acetileno" ? 7 : 5.7} />
      ))}
    </g>
  );
}

const Gas = ({ cual, en: [x, y], giro = 0, lejos, prende }: { cual: "etileno" | "acetileno"; en: XY; giro?: number; lejos: number; prende: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={css.gas} data-prende={prende || undefined} style={{ "--d": `${(lejos * 0.0016).toFixed(2)}s` } as CSSProperties}>
      <g transform={`rotate(${giro})`}>
        <TrazoGas cual={cual} />
      </g>
    </g>
  </g>
);

const onda = (x: number, y: number) => `M${x} ${y}c5 -4 -5 -8 0 -12c5 -4 -5 -8 0 -12`;

/** La conexión de en medio, con su calor y su papel. */
function Caliente({ calor }: { calor: number }) {
  const { placa, halo, ve, papel } = CALOR[calor];
  return (
    <>
      <circle cx={CX} cy={CY} r="80" fill={`url(#gs-brasa${calor > 2 ? 2 : 1})`} className={css.calor} style={{ transform: `scale(${halo / 80})`, opacity: ve }} />
      {/* el papel se tuesta desde la conexión */}
      <g fill="none" stroke="#2b1206" strokeWidth="12" className={css.calor} style={{ opacity: papel }}>
        <path d={`M${CX} 170V186`} />
        <path d={salida(CX)} strokeDasharray="20 200" />
        <path d={salida(CX)} strokeDasharray="34 200" opacity=".5" />
      </g>
      <g stroke={AZUL} strokeWidth="1.8" strokeLinejoin="round">
        <rect x={CX - 14} y={CY - 22} width="28" height="26" rx="2" className={css.placa} style={{ fill: placa }} />
        <rect x={CX - 20} y={CY - 8} width="40" height="26" rx="2" className={css.placa} style={{ fill: placa }} />
        {[-10, 10].map((d) => (
          <path key={d} d={`M${CX + d - 5.4} ${CY + 5}l2.7 -4.7h5.4l2.7 4.7l-2.7 4.7h-5.4z`} fill="#fff" fillOpacity=".78" strokeWidth="1.3" />
        ))}
      </g>
      <g fill="none" strokeLinecap="round" className={css.calor} style={{ opacity: calor > 2 ? 1 : 0 }}>
        {[{ c: "#fff", w: 7 }, { c: "#c81e1e", w: 3.4 }].map(({ c, w }) => (
          <path key={c} d={onda(CX - 34, CY + 6) + onda(CX + 34, CY + 6) + onda(CX + 48, CY + 2)} stroke={c} strokeWidth={w} />
        ))}
      </g>
    </>
  );
}

/** El tanque abierto en un mes: la falla y el gas que ya hay. El monitor solo se ve conectado; lo que avisa va en su panel, junto al dibujo. */
export function Abierto({ mes, alt, cuadro = CUADRO, className = "" }: { mes: Pick<MesGases, "calor" | "puntos" | "acetileno">; alt: string; cuadro?: string; className?: string }) {
  const rojos = mes.acetileno ? (mes.acetileno > 4 ? 8 : 3) : 0;
  return (
    <svg viewBox={cuadro} className={`block h-auto ${className}`} role="img" aria-label={alt}>
      <use href="#gs-fuera" />
      <use href="#gs-dentro" />
      <Caliente calor={mes.calor} />
      {ETILENO.map((g, i) => (
        <Gas key={i} cual="etileno" {...g} prende={i < mes.puntos} />
      ))}
      {ACETILENO.map((en, i) => (
        <Gas key={i} cual="acetileno" en={en} lejos={40 + i * 24} prende={i < rojos} />
      ))}
      <use href="#gs-monitor" />
      <g transform="translate(54 266)">
        <circle r="19" fill="#dfe9f0" stroke={AZUL} strokeWidth="1.8" />
        <TrazoGas cual="etileno" />
      </g>
    </svg>
  );
}

/** El tanque cerrado, como lo ve cualquiera desde fuera, con lo que se le conecte. */
export function Cerrado({ que = "vacio", alt, className = "" }: { que?: DibujoGases; alt?: string; className?: string }) {
  return (
    <svg viewBox={CUADRO} className={`block h-auto ${className}`} role={alt ? "img" : undefined} aria-label={alt} aria-hidden={alt ? undefined : true}>
      {que === "seco" ? (
        <use href="#gs-seco" />
      ) : (
        <>
          <use href="#gs-fuera" />
          <use href="#gs-cerrado" />
          {(que === "monitor" || que === "ambos") && (
            <>
              <use href="#gs-monitor" />
              <g transform="translate(54 266) scale(.86)">
                <TrazoSello clase={que === "ambos" ? "precaucion" : "bien"} />
              </g>
            </>
          )}
          {(que === "muestra" || que === "ambos") && <use href="#gs-jeringa" />}
        </>
      )}
    </svg>
  );
}
