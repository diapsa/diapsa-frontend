import type { EstadoUltra } from "@/types/servicio";
import { NBSP } from "./textos";
import Link from "next/link";

const RAYAS = 20;
const HASTA = 60;

/** Lo que se contesta: con dos partes, la primera va en naranja. */
export function Respuesta({ estado, enlace, sigue }: { estado: EstadoUltra; enlace?: { texto: string; href: string }; sigue?: string }) {
  const { respuesta, apoyo } = estado;
  return (
    <>
      <p className="text-balance text-2xl font-extrabold leading-[1.08] tracking-[-.025em] lg:text-[clamp(1.875rem,2.65vw,2.25rem)] lg:leading-[1.06]">
        {respuesta.map((parte, i) => (
          <span key={parte}>
            {i > 0 && " "}
            <span className={`inline-block ${respuesta.length > 1 && i === 0 ? "text-secondary" : ""}`}>{parte}</span>
          </span>
        ))}
      </p>
      <p className="mt-1.5 text-pretty text-base leading-snug text-white/95 lg:mt-2 lg:text-lg lg:leading-snug">
        {NBSP(apoyo)}
        {enlace && (
          <>
            {" "}
            <Link href={enlace.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">
              {enlace.texto}
            </Link>
            {sigue}
          </>
        )}
      </p>
    </>
  );
}

/** La carátula del detector: cuánto suena, dónde, y qué hacer. Sin energía ya no hay nada que medir. */
export default function Lectura({ nivel, alto, lugar, decibeles, apagado = false, children }: { nivel: number; alto: boolean; lugar: string; decibeles: string; apagado?: boolean; children: React.ReactNode }) {
  const prende = apagado ? 0 : Math.round((nivel / HASTA) * RAYAS);
  return (
    <div className="flex min-h-[14.25rem] flex-col bg-primary px-5 pb-4 pt-2.5 text-white lg:min-h-[18.8rem] xl:min-h-[17.6rem] lg:px-7 lg:pb-5 lg:pt-4">
      <div aria-hidden="true" className="mb-2.5 flex items-center gap-3.5 lg:mb-3.5 lg:gap-5">
        {!apagado && <span className={`w-[1.2em] text-[2.75rem] font-extrabold leading-none tracking-[-.04em] tabular-nums lg:text-[4.5rem] ${alto ? "text-secondary" : ""}`}>{nivel}</span>}
        <span className="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-1.5 lg:min-h-18 lg:gap-2.5">
          <span className="flex items-baseline justify-between gap-3 leading-none">
            <span className="whitespace-nowrap text-base font-bold leading-none lg:text-xl lg:leading-none">{NBSP(lugar)}</span>
            {!apagado && <span className="text-base leading-none">{decibeles}</span>}
          </span>
          <span className="flex h-3.5 gap-[3px] lg:h-5">
            {Array.from({ length: RAYAS }, (_, i) => (
              <span key={i} className={`flex-1 ${i < prende ? (alto ? "bg-secondary" : "bg-[#8fd0ee]") : "bg-white/18"}`} />
            ))}
          </span>
        </span>
      </div>
      {children}
    </div>
  );
}
