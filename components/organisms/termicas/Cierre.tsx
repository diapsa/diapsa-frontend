import type { FaqItem, ServiceCamaras, ServiceRiel } from "@/types/servicio";
import { Pregunta } from "../balanceo/CuerpoBalanceo";
import Titulo from "../balanceo/Titulo";

/** Las que se ven de entrada; las demás se abren con un clic y siguen en el HTML. */
const A_LA_VISTA = 6;

/**
 * Cierre
 * La línea de temperatura de la primera pantalla, ya pareja, lleva los cuatro
 * pasos: de la foto que manda el cliente a la primera alerta. Debajo, las
 * dudas que quedan. `cambio` precisa un paso si se ofrece la cámara sobre riel.
 */
export default function Cierre({ cierre, faq, cambio }: { cierre: ServiceCamaras["cierre"]; faq: FaqItem[]; cambio?: ServiceRiel["enCierre"] }) {
  const pasos = cierre.pasos.map((p, i) => (cambio?.paso === i ? cambio.texto : p));
  return (
    <section id="primera-alerta" className="w-full scroll-mt-16 bg-[#eaf2f9] py-10 lg:py-14" aria-labelledby="cam-cierre">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="cam-cierre" titulo={cierre.titulo} resalte={cierre.resalte} />
        <ol className="relative mt-7 grid gap-y-5 lg:mt-9 lg:grid-cols-4 lg:gap-x-8">
          <li className="absolute bottom-6 left-[17px] top-3 w-1 bg-secondary lg:bottom-auto lg:left-0 lg:right-[calc(50%-50vw)] lg:top-[17px] lg:h-1 lg:w-auto" aria-hidden="true" />
          {pasos.map((p, i) => (
            <li key={p} className="relative flex gap-4 lg:block">
              <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border-4 border-secondary bg-white text-base font-extrabold text-primary">{i + 1}</span>
              <p className="self-center text-base font-bold leading-snug text-primary lg:mt-3 lg:max-w-[16rem] lg:text-lg lg:leading-snug">{p}</p>
            </li>
          ))}
        </ol>
        <div className="mt-9 grid gap-3 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-12">
          <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:pt-2">{cierre.preguntas}</h3>
          <div className="divide-y divide-primary/20 border-y border-primary/20 [&_summary]:focus-visible:outline-primary">
            {faq.slice(0, A_LA_VISTA).map((f) => (
              <Pregunta key={f.question} {...f} />
            ))}
            {faq.length > A_LA_VISTA && (
              <details className="group/mas">
                <summary className="flex min-h-13 cursor-pointer list-none items-center py-2.5 text-lg font-bold text-primary underline decoration-secondary decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-primary group-open/mas:hidden [&::-webkit-details-marker]:hidden">
                  Ver más preguntas
                </summary>
                <div className="divide-y divide-primary/20">
                  {faq.slice(A_LA_VISTA).map((f) => (
                    <Pregunta key={f.question} {...f} />
                  ))}
                </div>
              </details>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
