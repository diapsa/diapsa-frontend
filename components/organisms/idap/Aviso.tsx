import type { CSSProperties } from "react";
import type { Recomendacion } from "./datos";
import { Sello, Signo } from "./signos";
import css from "./idap.module.css";

const Momento = ({ de: [fecha, valor, estado], unidad }: { de: Recomendacion["aviso"]; unidad: string }) => (
  <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-base font-bold leading-none sm:text-xl sm:leading-none">
    {fecha}
    <span className="flex items-center gap-3">
      <span className="font-extrabold">
        {valor} {unidad}
      </span>
      <Sello de={estado} className="sm:text-lg" />
    </span>
  </p>
);

/** Lo que se recomendó, los días que pasaron y cómo está hoy: 28 casillas, una por día. */
export default function Aviso({ pantalla: p }: { pantalla: Recomendacion }) {
  return (
    <div className="flex flex-1 flex-col justify-between gap-2.5 px-3 sm:gap-4 sm:px-4">
      <div>
        <Momento de={p.aviso} unidad={p.unidad} />
        <blockquote className="mt-2.5 border-l-8 border-[#ffd60a] bg-[#fff8d6] px-3 py-2.5 sm:mt-4 sm:px-5 sm:py-5">
          <p className="text-base font-semibold leading-tight sm:text-lg sm:leading-tight">{p.recomendacion_rotulo}</p>
          <p className="mt-1 text-balance text-[1.375rem] font-extrabold leading-[1.05] tracking-[-.03em] sm:text-[1.625rem] sm:leading-none xl:text-[2.125rem] xl:leading-none">{p.recomendacion}</p>
        </blockquote>
      </div>
      <div className="grid gap-2.5 sm:gap-4">
        <div aria-hidden="true" className={css.dias}>
          {Array.from({ length: p.dias }, (_, n) => (
            <span key={n} style={{ "--dia": n } as CSSProperties} />
          ))}
        </div>
        <Momento de={p.hoy} unidad={p.unidad} />
      </div>
      <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-primary/20 pt-2.5 text-base font-semibold leading-tight sm:pt-4 sm:text-xl">
        {p.hallazgo_rotulo}
        <span className="flex items-center gap-2 text-lg font-extrabold sm:text-2xl">
          <Signo de={p.hoy[2]} className="h-6 w-6 sm:h-7 sm:w-7" />
          {p.hallazgo}
        </span>
      </p>
    </div>
  );
}
