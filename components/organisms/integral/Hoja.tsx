import type { CSSProperties } from "react";
import type { MaquinaIntegral, ServiceIntegral } from "@/types/servicio";
import { NBSP } from "../ultrasonido/textos";
import { Junta } from "./Escena";
import type { Dibujo } from "./Maquinas";
import { PLACA, Signo } from "./signos";
import css from "./integral.module.css";

type Juego = ServiceIntegral["juego"];
const SUBRAYA = "box-decoration-clone bg-[linear-gradient(var(--secondary),var(--secondary))] bg-[length:100%_.12em] bg-[position:0_96%] bg-no-repeat";
const luego = (d: number) => ({ "--d": `${d}s` }) as CSSProperties;

/** Los reportes, ya de un renglón: su estado no cambia al juntarlos. */
export function Renglones({ m, juego }: { m: MaquinaIntegral; juego: Juego }) {
  return (
    <ul className={`grid gap-x-4 gap-y-3 border-t border-primary/25 pt-3 grid-cols-2 ${m.reportes.length === 3 ? "lg:grid-cols-3" : "xl:grid-cols-4"}`}>
      {m.reportes.map((r) => (
        <li key={r.tecnica} className="text-base leading-tight">
          <span className="flex items-center gap-1.5">
            <Signo de={r.estado} className="h-5.5 w-5.5" />
            {juego.tecnicas[r.tecnica]}
            <span className="sr-only">, {juego.estados[r.estado]}:</span>
          </span>
          <span className="mt-1 block text-balance font-bold">{r.junto}</span>
        </li>
      ))}
    </ul>
  );
}

/** Una sola respuesta: qué pieza es, qué tan urgente y qué hacer. */
export default function Hoja({ m, juego, dibujo }: { m: MaquinaIntegral; juego: Juego; dibujo: Dibujo }) {
  return (
    <div className={`${css.hoja} grid gap-x-8 px-4 pb-4 pt-6.5 lg:flex-1 lg:grid-cols-[minmax(0,27.5rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:px-7 lg:pb-5 lg:pt-8 xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] xl:gap-x-10`}>
      <div className={`${css.entra} lg:col-start-2`} style={luego(0.3)}>
        <h3 className="max-xl:text-balance text-[1.75rem] font-extrabold leading-[1.1] tracking-[-.03em] lg:text-[1.875rem] xl:text-[2.5rem] xl:leading-[1.08]">
          {m.respuesta.map((t, i) => (
            <span key={t} className="block">
              <span className={i === m.subraya ? SUBRAYA : undefined}>{NBSP(t)}</span>{" "}
            </span>
          ))}
        </h3>
        <p className={`mt-3.5 inline-flex items-center gap-2 border-2 py-1 pl-1.5 pr-4 text-xl font-extrabold leading-tight tracking-tight lg:text-2xl ${PLACA[m.decision]} ${m.decision === "vigilar" ? "border-primary" : "border-transparent"}`}>
          <Signo de={m.decision} className="h-8 w-8" />
          <span className="sr-only">{juego.rotulos.urgencia}: </span>
          {m.urgencia}
        </p>
        <h4 className="mt-3.5 text-base font-extrabold leading-tight">{juego.rotulos.hacer}</h4>
        <p className="mt-1 text-pretty text-lg leading-snug">{NBSP(m.hacer)}</p>
      </div>
      <div className="max-lg:mt-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:justify-between lg:gap-4">
        <div className="max-lg:mb-4 lg:my-auto">
          <Junta m={m} dibujo={dibujo} />
        </div>
        <div className={css.entra} style={luego(0.42)}>
          <Renglones m={m} juego={juego} />
        </div>
      </div>
      <div className={`${css.entra} mt-4 self-end border-t border-primary/25 pt-3 lg:col-start-2`} style={luego(0.54)}>
        <h4 className="text-base font-extrabold leading-tight">{juego.rotulos.porque}</h4>
        <p className="mt-1 text-pretty text-base leading-snug xl:text-[1.0625rem] xl:leading-snug">{NBSP(m.porque)}</p>
      </div>
    </div>
  );
}
