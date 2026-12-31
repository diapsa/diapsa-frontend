import Etapa from "../Etapa";
import { PARTES, receta } from "./datos";
import T from "./textos.json";

/** Las cinco partes con lo que se hace en cada una, quién pone qué y el botón de cotizar. */
export function PlanSinJs() {
  return (
    <>
      <div className="mt-4 border-2 border-primary bg-white">
        <table className="w-full border-collapse text-left text-lg leading-snug">
          <caption className="bg-primary px-4 py-2.5 text-left text-xl font-extrabold text-white">{T.pregunta}</caption>
          <tbody>
            {PARTES.map(({ id, nombre, detalle, etapa }) => {
              const { grande, texto } = receta(id);
              return (
                <tr key={id} className="border-t border-primary/25 align-top first:border-t-0 max-md:block max-md:px-4 max-md:py-3.5">
                  <th scope="row" className="font-normal max-md:block md:w-64 md:p-4">
                    <strong className="font-extrabold">{nombre}</strong> <span className="md:block">{detalle}</span>
                  </th>
                  <td className="max-md:mt-1.5 max-md:block md:p-4 md:pl-0">
                    <strong className="block text-2xl font-extrabold leading-tight tracking-[-.025em]">{grande}</strong>
                    <span className="mt-1 block text-pretty">{texto}</span>
                    <Etapa de={etapa} className="mt-2.5" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <dl className="mt-5 grid gap-4 text-lg leading-snug md:grid-cols-2">
        {T.quien.map(([quien, que]) => (
          <div key={quien} className="border-t-4 border-secondary pt-2.5">
            <dt className="font-extrabold">{quien}</dt>
            <dd>{que}</dd>
          </div>
        ))}
      </dl>
      <a href="#contacto" className="mt-5 inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold max-sm:w-full">
        {T.sinJs}
      </a>
      <p className="mt-3 text-base leading-snug">{T.nota}</p>
    </>
  );
}
