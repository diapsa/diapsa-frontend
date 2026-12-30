import type { CSSProperties, ReactNode } from "react";
import datos from "@/data/deteccion-gas.json";
import type { Base } from "./decide";
import css from "./gas.module.css";

const { linea } = datos.toca;
const T = { stroke: "#002e46", strokeWidth: 2.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Una visita: la misma cámara del juego, de frente. La que toca ahora va llena; las que siguen, en contorno. */
const IconoCamara = ({ lista, luego }: { lista?: boolean; luego?: boolean }) => (
  <svg viewBox="0 0 44 46" className="h-10 w-auto lg:h-12.5" aria-hidden="true">
    <path d="M15 31h14l-2 13H17z" fill={luego ? "#fff" : "#1b2a33"} {...T} />
    <rect x="2" y="3" width="40" height="29" rx="4.5" fill={luego ? "#fff" : "#1b2a33"} {...T} />
    {!luego && <rect x="6.5" y="7.5" width="31" height="20" rx="1.5" fill="#c3c9cd" />}
    {lista ? (
      <path d="M14.5 17.8L19.8 23L30 12" fill="none" stroke="#15803d" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M12 25c-.5 -5 3 -5.5 4.5 -8.5s4 -6 8 -5.5 5.5 1.5 9.5 .5c-1.5 4 -5 5.5 -8.5 5.5s-5 .5 -7 3 -3.5 3 -6.5 5z" fill={luego ? "#5b7284" : "#0b0f12"} opacity=".78" />
    )}
  </svg>
);
/** Lo que se junta antes de la primera ronda. */
const IconoHoja = () => (
  <svg viewBox="0 0 36 46" className="h-10 w-auto lg:h-12.5" aria-hidden="true">
    <path d="M3 3H24L33 12V43H3Z" fill="#fff" {...T} />
    <path d="M24 3V12H33" fill="#d3dfe7" {...T} />
    {[19, 27, 35].map((y) => (
      <path key={y} d={`M8 ${y}h3.5M15.5 ${y}H28`} stroke="#1f6a92" strokeWidth="3" strokeLinecap="round" />
    ))}
  </svg>
);

interface Cosa {
  mes: number;
  que: ReactNode;
  dice?: string;
  /** El letrero va arriba o abajo de la raya, donde no estorbe a otro. */
  abajo?: boolean;
  /** En celular empieza en la orilla, para no salirse. */
  orilla?: boolean;
  /** Va hoy mismo, pegada a la hoja. */
  junto?: boolean;
}
/** Las tres que siguen a la primera. */
const SIGUEN: Cosa[] = [4, 7, 10].map((mes) => ({ mes, que: <IconoCamara luego />, dice: mes === 7 ? linea.cada : undefined }));
const conHoja = (dice: string): Cosa[] => [{ mes: 0, que: <IconoHoja />, dice }, { mes: 0, que: <IconoCamara />, junto: true }, ...SIGUEN];
const COSAS: Record<Base, Cosa[]> = {
  aldia: [{ mes: 1, que: <IconoCamara />, dice: linea.ronda }, ...SIGUEN],
  atrasado: conHoja(linea.revision),
  sin: conHoja(linea.inventario),
  planta: [
    { mes: 1, que: <IconoCamara />, dice: linea.inspeccion, orilla: true },
    { mes: 2.9, que: <IconoCamara lista />, dice: linea.comprueba, abajo: true },
  ],
};

/** De hoy a un año, lo que pasaría con lo que eligió. Es un ritmo, no un plazo: no lleva fechas. */
export default function Linea({ base, punto, alt }: { base?: Base; punto: boolean; alt: string }) {
  const cosas = base ? COSAS[base] : [];
  return (
    <div role="img" aria-label={alt} className="text-sm font-bold leading-none text-primary lg:text-base lg:leading-none">
      <div className={`relative ${punto ? "h-31 lg:h-36.5" : "h-24.5 lg:h-27.5"}`}>
        <span className="absolute inset-x-0 top-[3.1rem] h-1.5 rounded-full bg-primary lg:top-[3.55rem]" />
        {[0, 100].map((x) => (
          <span key={x} className="absolute top-[2.6rem] h-5.5 w-1.5 rounded-full bg-primary lg:top-[3.05rem]" style={x ? { right: 0 } : { left: 0 }} />
        ))}
        <span className="absolute left-0 top-[5.1rem] lg:top-[5.7rem]">{linea.hoy}</span>
        <span className="absolute right-0 top-[5.1rem] lg:top-[5.7rem]">{linea.fin}</span>
        {cosas.map((x, i) => (
          <span key={`${base}${i}`} className="absolute top-0" style={{ left: x.junto ? "calc(1.1rem + 2.55rem)" : `calc(1.1rem + ${((x.mes / 12) * 94).toFixed(1)}%)` }}>
            <span className={`${css.icono} absolute top-[2rem] block -translate-x-1/2 lg:top-[2.05rem]`} style={{ "--i": i } as CSSProperties}>
              {x.que}
            </span>
            {x.dice && <span className={`absolute whitespace-nowrap ${x.mes === 0 ? "-left-[1.1rem]" : x.orilla ? "max-lg:-left-[2.6rem] lg:-translate-x-1/2" : "-translate-x-1/2"} ${x.abajo ? "top-[5.1rem] lg:top-[5.7rem]" : "top-3"}`}>{x.dice}</span>}
          </span>
        ))}
        {punto && (
          <span className="absolute inset-x-0 bottom-0 block h-5.5 lg:h-6.5">
            <span className={`${css.banda} absolute inset-0 rounded-xs border-2 border-primary bg-secondary`} />
            <span className="absolute inset-0 flex items-center justify-center">{linea.vigila}</span>
          </span>
        )}
      </div>
    </div>
  );
}
