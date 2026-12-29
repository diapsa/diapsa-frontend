import type { ServiceEnergia } from "@/types/servicio";
import { DIAS, mes } from "./calculos";
import Figura from "./figuras";
import { Regla } from "./Medidores";
import Recibo, { Semana } from "./Recibo";

/** Lo que respalda la lista, para su ingeniero: lo que decía el recibo, la semana por hora y cada medición contra lo que se le pide. Va plegado y siempre en el HTML. */
export default function Mediciones({ mediciones }: { mediciones: ServiceEnergia["informe"]["mediciones"] }) {
  const { filas, columnas } = mediciones;
  const fp = mes(DIAS).fp;
  const rotulo = "max-sm:px-3 text-base font-semibold leading-tight text-gray-600";
  return (
    <details className="group border-t-2 border-primary">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 text-lg font-extrabold leading-tight tracking-tight transition-colors hover:bg-primary/5 focus-visible:outline-3 focus-visible:outline-primary lg:px-6 [&::-webkit-details-marker]:hidden">
        {mediciones.abre}
        <span className="text-2xl leading-none text-secondary-dark transition-transform group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="gap-x-8 pt-2 lg:grid lg:grid-cols-[minmax(0,22.5rem)_minmax(0,1fr)] lg:px-6">
        <div className="px-1 max-lg:pb-4 sm:px-4 lg:px-0">
          <div className="max-lg:mx-auto max-lg:max-w-[26rem]">
            <p className={rotulo}>{mediciones.recibo}</p>
            <Recibo fp={fp} decimales={3} forma="tira" titulo={`${mediciones.recibo}: factor de potencia ${fp.toFixed(3)}`} />
            <p className={`mb-1.5 mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 ${rotulo}`}>
              {mediciones.semana}
              <span className="flex items-center gap-1.5 text-primary">
                <span className="h-3.5 w-3.5 border border-primary bg-[repeating-linear-gradient(45deg,var(--secondary)_0_3px,#9a6a1c_3px_5px)]" aria-hidden="true" />
                {mediciones.noche}
              </span>
            </p>
            <Semana titulo="Siete días: de día, dentro del rango; las siete noches, fuera" />
          </div>
        </div>
        <table className="w-full self-start text-left text-base leading-tight lg:text-[1.0625rem]">
          <thead className="max-lg:sr-only">
            <tr>
              {columnas.map((c) => (
                <th key={c} scope="col" className="pb-1.5 pr-4 text-base font-semibold text-gray-600 first:pl-2">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => {
              const bien = f.desde ? f.valor >= f.vara : f.valor <= f.vara;
              return (
                <tr key={f.que} className={`border-t border-primary/20 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:gap-x-3 max-lg:px-4 max-lg:py-2.5 lg:h-[4.75rem] ${bien ? "" : "bg-[#fff1d6]"}`}>
                  <th scope="row" className="font-extrabold max-lg:contents lg:w-[29%] lg:py-1.5 lg:pl-2 lg:pr-4 xl:w-[33%]">
                    <span className="max-lg:row-start-1 max-lg:py-0.5 lg:block">{f.que}</span> <span className="block text-base font-medium text-gray-700 max-lg:col-start-1 max-lg:row-start-2 max-lg:pt-0.5">{f.donde}</span>
                  </th>
                  <td className="max-lg:col-span-2 max-lg:row-start-3 max-lg:flex max-lg:items-center max-lg:gap-3 max-lg:pt-0.5 lg:pr-6">
                    <strong className="block text-xl font-extrabold tabular-nums max-lg:w-[4.4rem] max-lg:shrink-0 lg:text-2xl">{f.salio}</strong>
                    <span className="block w-full lg:max-w-[13rem]">
                      <Regla valor={f.valor} max={f.max} vara={f.vara} sentido={f.desde ? "desde" : "hasta"} />
                    </span>
                  </td>
                  <td className="max-lg:col-start-2 max-lg:row-start-2 max-lg:pt-0.5 max-lg:text-right lg:w-[18%] lg:pr-4">
                    {!f.referencia && <span className="lg:hidden">{columnas[2]}: </span>}
                    {f.pide}
                  </td>
                  <td className="font-bold max-lg:col-start-2 max-lg:row-start-1 max-lg:justify-self-end lg:w-[20%]">
                    <span className="flex items-center gap-2">
                      <Figura estado={bien ? "bien" : "mal"} className="h-7 w-7" />
                      {f.estado}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="px-4 pb-5 pt-3 text-base leading-snug text-gray-700 lg:px-6">{mediciones.nota}</p>
    </details>
  );
}
