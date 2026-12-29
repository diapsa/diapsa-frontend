import type { ServiceAceite } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import AlAparecer from "./AlAparecer";
import Grafica from "./Grafica";
import css from "./aceite.module.css";

/** Los números completos del laboratorio, plegados. En celular caben las cinco columnas: sin rótulo la primera y con «<1» en lugar de la frase. */
function Tabla({ tabla }: { tabla: ServiceAceite["caso"]["tabla"] }) {
  return (
    <details className="group border-t-2 border-primary">
      <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 px-4 text-lg font-extrabold leading-tight tracking-tight transition-colors hover:bg-primary/5 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary lg:px-6 [&::-webkit-details-marker]:hidden">
        {tabla.abre}
        <span className="text-2xl leading-none text-secondary-dark transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">
          +
        </span>
      </summary>
      <div tabIndex={0} role="group" aria-label={tabla.abre} className="overflow-x-auto px-4 max-sm:px-3 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary lg:px-6">
        <table className="w-full text-left text-base tabular-nums">
          <thead>
            <tr>
              {tabla.columnas.map((c, i) => (
                <th key={c} scope="col" className="relative py-2 pr-2 align-bottom font-semibold text-gray-600 last:pr-0 max-sm:text-sm max-sm:leading-tight sm:whitespace-nowrap sm:pr-3">
                  {i ? c : <span className="max-sm:sr-only">{c}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tabla.filas.map(([n, ...datos]) => (
              <tr key={n} className={`border-t border-primary/20 ${n === "3" ? "font-extrabold text-[#c81e1e]" : "font-medium"}`}>
                <th scope="row" className="py-2 pr-2 font-extrabold sm:pr-3">{n}</th>
                {datos.map((d, i) => (
                  <td key={i} className="relative whitespace-nowrap py-2 pr-2 last:pr-0 sm:pr-3">
                    {d === "Menos de 1" ? (
                      <>
                        <span className="sm:hidden" aria-hidden="true">&lt;1</span>
                        <span className="max-sm:sr-only">{d}</span>
                      </>
                    ) : (
                      d
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-4 pb-4 pt-3 text-base leading-snug lg:px-6">{tabla.pie}</p>
    </details>
  );
}

/** La misma chumacera, seis muestras: cuándo preocuparse y cuándo ya no. */
export default function CasoReal({ caso }: { caso: ServiceAceite["caso"] }) {
  const valores = caso.tabla.filas.map((f) => f[1]);
  return (
    <section id="caso" className={`${css.renglon} w-full scroll-mt-16 bg-primary py-9 lg:py-8 text-white max-lg:[&_h2]:text-balance`} aria-labelledby="ac-caso">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="ac-caso" titulo={caso.titulo} resalte={caso.resalte} claro />
        <div className="mt-4 gap-x-12 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <div className="lg:flex lg:flex-col lg:max-h-[32rem] lg:justify-between lg:pb-8">
            <div>
              <p className="text-lg font-semibold leading-snug">
                <span className="mr-2.5 inline-block bg-secondary px-2 text-base font-extrabold text-primary">{caso.etiqueta}</span>
                {caso.texto}
              </p>
              <p className="mt-4 text-pretty border-l-4 border-secondary pl-4 text-xl font-medium leading-snug lg:mt-5">{caso.sirve}</p>
            </div>
            <div className="mt-5 space-y-4 lg:mt-0 lg:space-y-6">
              {caso.resuelve.map((r) => (
                <p key={r} className="text-pretty text-2xl font-extrabold leading-[1.15] tracking-[-.025em] lg:text-[1.75rem] lg:leading-[1.12] xl:text-[2.125rem] xl:leading-[1.12]">{r}</p>
              ))}
            </div>
          </div>
          <div data-despeja className="mt-5 lg:mt-0">
            <div className="bg-white text-primary">
              <AlAparecer>
                <div className="px-3 pb-3 pt-4 lg:px-6 lg:pt-5">
                  <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{caso.grafica.titulo}</h3>
                  <Grafica textos={caso.grafica} valores={valores} forma="ancha" className="-mt-3 hidden h-auto w-full sm:block" />
                  <Grafica textos={caso.grafica} valores={valores} forma="alta" className="mx-auto mt-2 h-auto w-full max-w-[24rem] sm:hidden" />
                </div>
              </AlAparecer>
              <Tabla tabla={caso.tabla} />
            </div>
            <p className="mt-2 text-sm leading-snug text-white/80">{caso.rotulo}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
