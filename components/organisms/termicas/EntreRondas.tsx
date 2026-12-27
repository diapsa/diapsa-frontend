import type { ServiceCamaras } from "@/types/servicio";
import type { Ojo } from "../balanceo/solidos";
import { CamaraFija } from "./Camara";
import css from "./termicas.module.css";
import { color } from "./trazos";

interface Trazo {
  id: string;
  clase: string;
  alto: number;
  linea: string;
  /** Los puntos van en porcentaje del ancho y en pixeles de alto. */
  ronda: [number, number];
  siguiente: [number, number];
  camara: [number, number];
  /** Lo que ve la cámara: de qué x a qué x, y de qué y a qué y. */
  ve: [number, number, number, number];
  tamano: number;
}

const ANCHO: Trazo = {
  id: "ancho",
  clase: "absolute bottom-0 max-sm:hidden",
  alto: 200,
  linea: "M0 172C30 169 60 175 90 172S150 170 200 172C330 176 430 168 520 150S690 92 790 89S960 86 1000 85",
  ronda: [11, 172],
  siguiente: [88, 88],
  camara: [39.5, 78],
  ve: [54, 70, 80, 162],
  tamano: 96,
};
const ANGOSTO: Trazo = {
  id: "angosto",
  clase: "relative -mt-10 sm:hidden",
  alto: 158,
  linea: "M0 106C40 104 70 108 105 106S250 110 340 106C430 102 520 74 590 48S690 32 730 32S900 30 1000 28",
  ronda: [11, 106],
  siguiente: [76, 32],
  camara: [34, 42],
  ve: [46.5, 64, 26, 106],
  tamano: 74,
};

/** La cámara de los demás dibujos, plantada en su poste y viendo hacia la derecha. */
function Plantada({ t }: { t: Trazo }) {
  const o: Ojo = { giro: 24, elevacion: 14, escala: t.tamano, cx: 0, cy: 0 };
  return (
    <svg className={`absolute overflow-visible ${css.llegaDespues}`} style={{ left: `${t.camara[0]}%`, top: t.camara[1] }} width="1" height="1">
      <CamaraFija o={o} id={`ap${t.id}`} en={[0, 0, 0]} a={[0.1, -0.5, 2]} montaje={{ poste: -(t.alto - t.camara[1]) / t.tamano - 0.1 }} />
    </svg>
  );
}

function Linea({ t, trazo }: { t: Trazo; trazo: ServiceCamaras["apertura"]["trazo"] }) {
  const [x0, x1, y0, y1] = [t.ve[0] * 10, t.ve[1] * 10, t.ve[2], t.ve[3]];
  const [cx, cy] = [t.camara[0] * 10, t.camara[1] + 2];
  const marco = `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
  const [ex, ey] = [(x1 - x0) * 0.16, (y1 - y0) * 0.2];
  const fija = { vectorEffect: "non-scaling-stroke", fill: "none" } as const;
  return (
    <div className={`inset-x-0 text-sm font-bold leading-tight lg:text-base lg:leading-tight ${t.clase}`} style={{ height: t.alto }} aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 1000 ${t.alto}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={`ap-luz-${t.id}`} gradientUnits="userSpaceOnUse" x1={cx} y1="0" x2={x1} y2="0">
            <stop offset="0" stopColor="#ffb43c" stopOpacity=".75" />
            <stop offset="1" stopColor="#ffd796" stopOpacity=".2" />
          </linearGradient>
          <linearGradient id={`ap-calor-${t.id}`} gradientUnits="userSpaceOnUse" x1={x0} y1="0" x2={x1} y2="0">
            <stop offset="0" stopColor={color(0.5)} />
            <stop offset=".45" stopColor={color(0.78)} />
            <stop offset="1" stopColor={color(1)} />
          </linearGradient>
          <clipPath id={`ap-marco-${t.id}`}>
            <path d={marco} />
          </clipPath>
        </defs>
        <g className={css.sube}>
          <path d={t.linea} stroke="var(--primary)" strokeWidth="10" opacity=".6" {...fija} />
          <path d={t.linea} stroke="var(--secondary)" strokeWidth="4" {...fija} />
        </g>
        <g className={css.veDespues}>
          <path d={`M${cx} ${cy}L${x0} ${y0}H${x1}V${y1}H${x0}Z`} fill={`url(#ap-luz-${t.id})`} />
          <path d={marco} fill={color(0.1)} opacity=".94" />
          <g clipPath={`url(#ap-marco-${t.id})`}>
            <path d={t.linea} stroke={`url(#ap-calor-${t.id})`} strokeWidth="26" opacity=".35" {...fija} />
            <path d={t.linea} stroke={`url(#ap-calor-${t.id})`} strokeWidth="9" {...fija} />
          </g>
          <path d={`M${x0} ${y0 + ey}V${y0}H${x0 + ex}M${x1 - ex} ${y0}H${x1}V${y0 + ey}M${x1} ${y1 - ey}V${y1}H${x1 - ex}M${x0 + ex} ${y1}H${x0}V${y1 - ey}`} stroke="#fff" strokeWidth="3.5" {...fija} />
        </g>
      </svg>
      <Plantada t={t} />
      {[t.ronda, t.siguiente].map(([x, y]) => (
        <span key={x} className="absolute -ml-2 -mt-2 h-4 w-4 rounded-full border-4 border-secondary bg-white" style={{ left: `${x}%`, top: y }} />
      ))}
      <span className="absolute -translate-x-1/2" style={{ left: `${t.ronda[0]}%`, top: t.ronda[1] - 35 }}>
        {trazo.ronda}
      </span>
      <span className="absolute w-min -translate-x-1/2 text-center sm:w-max" style={{ left: `${t.siguiente[0]}%`, top: t.siguiente[1] + 16 }}>
        {trazo.siguiente}
      </span>
      <span className="absolute w-[8.5rem] -translate-x-1/2 text-center text-secondary sm:w-max" style={{ left: `${(t.ve[0] + t.ve[1]) / 2}%`, top: y1 + 10 }}>
        {trazo.nadie}
      </span>
      <span className={`absolute text-right ${css.veDespues}`} style={{ right: `calc(${100 - t.camara[0]}% + ${t.tamano * 0.16}px)`, top: t.camara[1] + t.tamano * (t.id === "ancho" ? 0.34 : 1.02) }}>
        {trazo.camara[0]}
        <br />
        {trazo.camara[1]}
      </span>
    </div>
  );
}

/**
 * EntreRondas
 * La temperatura que sube cuando la ronda ya se fue y, plantada entre una y
 * otra, la cámara fija que sí lo ve.
 */
export default function EntreRondas({ trazo }: { trazo: ServiceCamaras["apertura"]["trazo"] }) {
  return (
    <>
      <Linea t={ANCHO} trazo={trazo} />
      <Linea t={ANGOSTO} trazo={trazo} />
    </>
  );
}
