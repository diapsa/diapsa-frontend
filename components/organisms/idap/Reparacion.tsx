import type { Reinspeccion } from "./datos";
import { Sello, Signo } from "./signos";
import css from "./idap.module.css";

/** Antes y después en la misma escala. */
export default function Reparacion({ pantalla: p }: { pantalla: Reinspeccion }) {
  const tope = p.antes[1];
  return (
    <div className="flex flex-1 flex-col justify-between gap-4 px-3 sm:px-4">
      <div className="grid gap-7 sm:gap-6">
        {[p.antes, p.despues].map(([fecha, valor, estado], i) => (
          <div key={fecha}>
            <p className="flex items-center justify-between gap-4 text-base font-bold leading-none sm:text-xl sm:leading-none">
              {fecha}
              <Sello de={estado} className="sm:text-lg" />
            </p>
            <div className="mt-2 flex items-center gap-3 sm:mt-3 sm:gap-5">
              <div className="h-11 flex-1 bg-[#dfe9f0] sm:h-14">
                <div className={`h-full ${i ? `${css.baja} bg-[#15803d]` : "bg-[#c81e2b]"}`} style={{ width: `${(valor / tope) * 100}%`, "--desde": tope / valor } as React.CSSProperties} />
              </div>
              <p className="w-[7rem] shrink-0 whitespace-nowrap text-right text-[2.5rem] font-extrabold leading-none tracking-[-.04em] sm:w-[10.5rem] sm:text-[4rem] sm:leading-none">
                {valor}
                <span className="ml-1.5 text-base font-bold tracking-normal sm:text-xl">{p.unidad}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
      <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-primary/20 pt-3 text-base font-semibold leading-tight sm:pt-4 sm:text-xl">
        {p.hallazgo_rotulo}
        <span className={`${css.hecho} flex items-center gap-2 text-lg font-extrabold sm:text-2xl`}>
          <Signo de="bueno" className="h-6 w-6 sm:h-7 sm:w-7" />
          {p.hallazgo}
        </span>
      </p>
    </div>
  );
}
