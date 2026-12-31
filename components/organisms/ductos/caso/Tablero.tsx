import type { CSSProperties } from "react";
import { Signo } from "../../idap/signos";
import { EQUIPOS, ESTADOS, PASO, VISITAS, type Grupo, type Visita } from "./datos";
import T from "./textos.json";
import css from "./caso.module.css";

/** Los mismos 90 equipos, cada uno siempre en su lugar, con la cuenta de la visita. `elegido` deja a los demás aparte. */
export default function Tablero({ visita, elegido }: { visita: Visita; elegido?: Grupo }) {
  const ya = visita === "segunda";
  const { cuenta } = VISITAS.find((v) => v.id === visita)!;
  return (
    <>
      <ul className="grid grid-cols-[1.25fr_1fr_.8fr] gap-x-2 xl:grid-cols-3">
        {ESTADOS.map((e, i) => (
          <li key={e} className="flex items-center gap-x-2 max-sm:flex-wrap lg:gap-x-2.5">
            <Signo de={e} className="h-6 w-6 lg:h-7 lg:w-7" />
            <strong className="text-[1.75rem] font-extrabold leading-none tracking-tight tabular-nums lg:text-[2rem]">{cuenta[i]}</strong>{" "}
            <span className="whitespace-nowrap text-base font-semibold leading-tight max-sm:w-full max-[22rem]:text-[.9375rem]">{T.estados[i]}</span>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className={`${css.equipos} mt-3 lg:mt-4`}>
        {EQUIPOS.map(({ grupo, turno }, i) => (
          <span key={i} className={css.ficha} data-aparte={(elegido && elegido !== grupo) || undefined}>
            {turno === undefined ? (
              <Signo de={PASO[grupo][0]} className="" />
            ) : (
              <span className={css.voltea} data-ya={ya || undefined} style={{ "--turno": turno } as CSSProperties}>
                <Signo de={PASO[grupo][0]} className="" />
                <Signo de={PASO[grupo][1]} className="" />
              </span>
            )}
          </span>
        ))}
      </div>
    </>
  );
}
