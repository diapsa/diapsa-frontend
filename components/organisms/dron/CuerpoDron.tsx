import AperturaDron from "./AperturaDron";
import ComparadorVuelo from "./ComparadorVuelo";
import PasosVuelo from "./PasosVuelo";
import InformesVuelo from "./InformesVuelo";
import DondeVuela from "./DondeVuela";
import RespaldoDron from "./RespaldoDron";
import type { Servicio, ServiceDron } from "@/types/servicio";

/**
 * CuerpoDron
 * Termografía con Drones con fotos y videos propios,
 * desde la apertura hasta las preguntas frecuentes. PaginaServicio la usa
 * cuando el JSON trae `dron`; el formulario, los cursos y las guías siguen
 * siendo los de todos los servicios.
 *
 * Los apartados alternan azul marino y blanco. Las fotos reales no llevan
 * rótulo en cada una; las ilustraciones sí ("Imagen ilustrativa").
 */
export default function CuerpoDron({ service, dron }: { service: Servicio; dron: ServiceDron }) {
  return (
    <>
      <AperturaDron service={service} apertura={dron.apertura} />
      <ComparadorVuelo comparador={dron.comparador} />
      <PasosVuelo vuelo={dron.vuelo} />
      <InformesVuelo informes={dron.informes} solar={service.entregable?.muestra} />
      <DondeVuela donde={dron.donde} />
      {service.mostrarClientes && <RespaldoDron certificacion={service.certificacion} />}
      {service.faq && (
        <section className="w-full bg-white py-10 lg:py-14" aria-labelledby="dron-preguntas">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-12">
            <h2 id="dron-preguntas" className="text-[2.2rem] font-extrabold uppercase leading-[.98] tracking-[-.025em] text-primary lg:text-[2.75rem]">
              Preguntas <span className="text-secondary lg:block">frecuentes</span>
            </h2>
            <div className="divide-y divide-gray-300 border-y border-gray-300">
              {service.faq.map((f) => (
                <details key={f.question} className="group">
                  <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-2.5 text-lg font-bold leading-snug text-primary focus-visible:outline-3 focus-visible:outline-secondary [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <span aria-hidden="true" className="shrink-0 text-2xl font-extrabold leading-none text-secondary-dark transition-transform duration-200 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="pb-5 text-base leading-relaxed text-gray-600 lg:text-lg">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
