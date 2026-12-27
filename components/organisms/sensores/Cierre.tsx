import Link from "next/link";
import type { FaqItem, ServiceSensores } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";

/** Las que se ven de entrada; las demás se abren con un clic y siguen en el HTML. */
const A_LA_VISTA = 5;

const Pregunta = ({ question, answer, enlace }: FaqItem) => (
  <details className="group/p">
    <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-2.5 text-lg font-bold leading-snug text-primary focus-visible:outline-3 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
      {question}
      <span aria-hidden="true" className="shrink-0 text-2xl font-extrabold leading-none text-secondary-dark transition-transform duration-200 group-open/p:rotate-45">
        +
      </span>
    </summary>
    <p className="pb-5 text-base leading-relaxed text-gray-700 lg:text-lg">
      {answer}{" "}
      {enlace && (
        <Link href={enlace.href} prefetch={false} className="font-bold text-primary underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark">
          {enlace.texto}
        </Link>
      )}
    </p>
  </details>
);

/** Cierre: las dudas que quedan antes de cotizar. Qué mandar se dice junto al formulario. */
export default function Cierre({ cierre, faq }: { cierre: ServiceSensores["cierre"]; faq: FaqItem[] }) {
  return (
    <section id="cotiza" className="w-full scroll-mt-16 border-t border-primary/15 bg-white py-10" aria-labelledby="sv-cierre">
      <div className="mx-auto max-w-7xl gap-x-14 px-5 sm:px-6 lg:grid lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div>
          <Titulo id="sv-cierre" titulo={cierre.titulo} resalte={cierre.resalte} />
          <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{cierre.preguntas}</p>
        </div>
        <div className="mt-5 lg:mt-1">
          <div className="divide-y divide-primary/20 border-y border-primary/20">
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
