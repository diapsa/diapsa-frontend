import type { CSSProperties } from "react";
import type { EstadoIntegral, MaquinaIntegral, ReporteIntegral, ServiceIntegral } from "@/types/servicio";
import { EnPapel } from "./Escena";
import type { Dibujo } from "./Maquinas";
import { IconoTecnica, Signo, TINTA } from "./signos";
import css from "./integral.module.css";

type Juego = ServiceIntegral["juego"];

/** El estado como sello de goma: forma, color y palabra. */
export function Estampa({ estado, palabra }: { estado: EstadoIntegral; palabra: string }) {
  return (
    <strong style={{ color: TINTA[estado], borderColor: TINTA[estado] }} className="inline-flex -rotate-3 items-center gap-1 self-start rounded-xs border-[3px] bg-white py-0.5 pl-1 pr-1.5 text-lg font-extrabold leading-none tracking-tight lg:gap-1.5 lg:border-4 lg:py-1 lg:pr-2 lg:text-[1.375rem] lg:leading-none xl:gap-2 xl:pl-2 xl:pr-3 xl:text-[1.75rem] xl:leading-none">
      <Signo de={estado} className="h-5.5 w-5.5 lg:h-7 lg:w-7 xl:h-9 xl:w-9" />
      {palabra}
    </strong>
  );
}

const GIROS = [-1.4, 1, -0.8, 1.5];

/** Un reporte sobre la mesa: la misma máquina, con lo que esa técnica le ve. */
export default function Papel({ i, r, m, juego, dibujo, tocado, otro, alTocar }: { i: number; r: ReporteIntegral; m: MaquinaIntegral; juego: Juego; dibujo: Dibujo; tocado: boolean; otro: boolean; alTocar: () => void }) {
  const enTres = m.reportes.length === 3;
  const lugar = { "--i": i, "--giro": `${GIROS[i]}deg`, "--cm": enTres ? 0 : i % 2, "--fm": enTres ? i : Math.floor(i / 2) } as CSSProperties;
  return (
    <button
      type="button"
      aria-pressed={tocado}
      onClick={alTocar}
      style={lugar}
      className={`${css.papel} relative flex cursor-pointer flex-col bg-white text-left shadow-[0_2px_0_rgb(0_46_70/.16),0_6px_14px_rgb(0_46_70/.14)] outline-3 -outline-offset-1 outline-transparent [--c:var(--cm)] [--f:var(--fm)] [--hueco:.5rem] focus-visible:outline-primary lg:[--c:var(--i)] lg:[--f:0] lg:[--hueco:1.25rem] ${tocado ? "z-10 outline-secondary" : "hover:outline-primary/40"} ${
        enTres ? "max-lg:grid max-lg:grid-cols-[8.25rem_minmax(0,1fr)] max-lg:items-center max-lg:gap-x-3 max-lg:px-2.5 max-lg:py-2 lg:px-5 lg:py-4.5" : "px-2.5 pb-2.5 pt-2 lg:px-4 lg:py-4.5"
      }`}
    >
      {/* la esquina doblada */}
      <span aria-hidden="true" className="absolute right-0 top-0 h-4 w-4 bg-[linear-gradient(45deg,#c3d3de_50%,#dfe9f0_50%)] lg:h-6 lg:w-6" />
      <span className={`flex items-center gap-1.5 pr-3 text-base font-extrabold leading-tight tracking-tight max-[379px]:text-[.9375rem] lg:gap-2.5 lg:text-xl ${enTres ? "max-lg:col-start-2" : ""}`}>
        <IconoTecnica de={r.tecnica} className="h-5 w-5 lg:h-7 lg:w-7" />
        {juego.tecnicas[r.tecnica]}
      </span>
      <span className={`block transition-opacity ${otro ? "opacity-50" : ""} ${enTres ? "max-lg:col-start-1 max-lg:row-span-3 max-lg:row-start-1 lg:mt-4" : "my-1.5 lg:mb-0 lg:mt-3.5 lg:flex lg:flex-1 lg:items-center lg:bg-[#eef3f7] lg:px-2"}`}>
        <EnPapel m={m} dibujo={dibujo} tecnica={r.tecnica} />
      </span>
      <span className={`flex lg:mt-5 ${enTres ? "max-lg:col-start-2 max-lg:my-1.5" : ""}`}>
        <Estampa estado={r.estado} palabra={juego.estados[r.estado]} />
      </span>
      <span className={`text-pretty text-base leading-[1.2] lg:mt-4 lg:text-xl lg:leading-[1.3] ${enTres ? "max-lg:col-start-2" : "mt-1.5 lg:min-h-[3.9em] xl:min-h-[2.6em]"}`}>{r.dice}</span>
      <span className="sr-only"> {m.ve[r.tecnica]}</span>
    </button>
  );
}
