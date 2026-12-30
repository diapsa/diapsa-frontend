import type { MesGases, ServiceGases } from "@/types/servicio";
import { Signo, TINTA } from "../integral/signos";
import { NBSP } from "../ultrasonido/textos";
import css from "./gases.module.css";

/** El mismo papel se amarillea un tono por mes. */
const PAPEL = ["#ffffff", "#fffdf6", "#fffaea", "#fdf5dc", "#fbf0cd", "#f8eabd", "#ffffff"];

/** Lo que sabes sin monitor, en un papel que no cambia, y con monitor, en una pantalla que sí. */
export default function Sabes({ calendario: c, m, i }: { calendario: Pick<ServiceGases["calendario"], "sin" | "con">; m: MesGases; i: number }) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:gap-4">
      <div style={{ backgroundColor: PAPEL[i] }} className={`${css.papel} relative flex min-h-42 flex-col px-2.5 pb-2.5 pt-2 shadow-[0_2px_0_rgb(0_46_70/.16),0_6px_14px_rgb(0_46_70/.16)] lg:min-h-47 lg:px-4.5 lg:pb-3.5 lg:pt-3`}>
        {/* la esquina doblada */}
        <span aria-hidden="true" className="absolute right-0 top-0 h-4 w-4 bg-[linear-gradient(45deg,#c3d3de_50%,#dfe9f0_50%)] lg:h-6 lg:w-6" />
        <h4 className="text-base font-extrabold leading-tight lg:text-xl lg:leading-tight">{c.sin}</h4>
        <p className="mt-0.5 text-base leading-tight lg:text-lg lg:leading-tight">{m.sin.papel}</p>
        <p className="my-1.5 lg:my-2.5">
          <strong style={{ color: TINTA[m.sin.sello], borderColor: TINTA[m.sin.sello] }} className="inline-flex -rotate-4 items-center gap-1 rounded-xs border-[3px] bg-white py-0.5 pl-1 pr-2 text-xl font-extrabold leading-none tracking-tight lg:gap-2 lg:border-4 lg:py-1 lg:pl-2 lg:pr-3 lg:text-[1.75rem] lg:leading-none">
            <Signo de={m.sin.sello} className="h-6 w-6 lg:h-9 lg:w-9" />
            {m.sin.dice}
          </strong>
        </p>
        <p className="mt-auto text-balance text-base leading-tight lg:text-lg lg:leading-tight">{NBSP(m.sin.texto)}</p>
      </div>
      <div className="flex min-h-42 flex-col rounded-md border-4 border-[#0f4a69] bg-[#002338] px-2 pb-2 pt-1.5 text-white lg:min-h-47 lg:border-[6px] lg:px-4 lg:pb-3 lg:pt-2">
        <h4 className="text-base font-extrabold leading-tight lg:text-xl lg:leading-tight">{c.con}</h4>
        <p key={m.nombre} className={`${css.entra} my-1.5 flex items-center gap-1.5 text-[1.1875rem] font-extrabold leading-[1.05] tracking-tight max-[379px]:text-lg lg:my-auto lg:gap-2.5 lg:text-[1.75rem] lg:leading-[1.05]`}>
          <Signo de={m.con.sello} className="h-7 w-7 lg:h-11 lg:w-11" />
          {m.con.dice}
        </p>
        <p className="mt-auto text-balance text-base leading-tight lg:mt-0 lg:text-lg lg:leading-tight">{NBSP(m.con.texto)}</p>
      </div>
    </div>
  );
}
