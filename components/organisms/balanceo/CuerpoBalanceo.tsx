import type { ServiceBalanceo, Servicio } from "@/types/servicio";
import Apertura from "./Apertura";
import Causas from "./Causas";
import Correccion from "./Correccion";
import Prueba from "./Prueba";
import SitioTaller from "./SitioTaller";
import Titulo from "./Titulo";

/**
 * CuerpoBalanceo
 * Alineación y Balanceo contada como una sola historia: el equipo vibra, qué
 * lo hace vibrar, cómo se corrige, dónde se balancea y qué piezas van a
 * taller, y con qué número se prueba. PaginaServicio la usa cuando el JSON
 * trae `balanceo`; el formulario, los cursos y las guías son los de todos.
 */
/** Las que se ven de entrada; las demás se abren con un clic y siguen en el HTML. */
const A_LA_VISTA = 6;

export const Pregunta = ({ question, answer }: { question: string; answer: string }) => (
  <details className="group/p">
    <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-2.5 text-lg font-bold leading-snug text-primary focus-visible:outline-3 focus-visible:outline-secondary [&::-webkit-details-marker]:hidden">
      {question}
      <span aria-hidden="true" className="shrink-0 text-2xl font-extrabold leading-none text-secondary-dark transition-transform duration-200 group-open/p:rotate-45">
        +
      </span>
    </summary>
    <p className="pb-5 text-base leading-relaxed text-gray-700 lg:text-lg">{answer}</p>
  </details>
);

export default function CuerpoBalanceo({ service, balanceo }: { service: Servicio; balanceo: ServiceBalanceo }) {
  return (
    <>
      <Apertura service={service} apertura={balanceo.apertura} />
      <Causas causas={balanceo.causas} />
      <Correccion correccion={balanceo.correccion} />
      <SitioTaller lugar={balanceo.lugar} />
      <Prueba prueba={balanceo.prueba} mostrarClientes={service.mostrarClientes} />
      {service.faq && (
        <section className="w-full bg-[#eaf2f9] py-10 lg:py-14" aria-labelledby="bal-preguntas">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-12">
            <div>
              <Titulo id="bal-preguntas" {...balanceo.preguntasTitulo} />
              <p className="mt-2 text-lg text-gray-700">Preguntas frecuentes</p>
            </div>
            <div className="divide-y divide-primary/20 border-y border-primary/20">
              {service.faq.slice(0, A_LA_VISTA).map((f) => (
                <Pregunta key={f.question} {...f} />
              ))}
              {service.faq.length > A_LA_VISTA && (
                <details className="group/mas">
                  <summary className="flex min-h-13 cursor-pointer list-none items-center py-2.5 text-lg font-bold text-primary underline decoration-secondary decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-secondary group-open/mas:hidden [&::-webkit-details-marker]:hidden">
                    Ver más preguntas
                  </summary>
                  <div className="divide-y divide-primary/20">
                    {service.faq.slice(A_LA_VISTA).map((f) => (
                      <Pregunta key={f.question} {...f} />
                    ))}
                  </div>
                </details>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
