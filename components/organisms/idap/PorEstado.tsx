import { ESTADOS, type Estado, type PlantaPorEstado } from "./datos";
import { Figura, Signo } from "./signos";
import css from "./idap.module.css";

/** Un lugar por equipo, el peor primero. En noviembre cada equipo sigue en su lugar: así se ve cuáles mejoraron. */
function equipos(filas: PlantaPorEstado["filas"]) {
  const antes = [...filas].reverse().flatMap(([e, n]) => Array.from({ length: n }, (): Estado => e));
  const despues = [...antes];
  for (const [e, a, d] of filas) if (e !== "bueno") for (let i = 0; i < a - d; i++) despues[antes.lastIndexOf(e) - i] = "bueno";
  return { antes, despues };
}

/** Los cuarenta equipos de la planta en dos fechas, con su cuenta por estado. */
export default function PorEstado({ pantalla: p }: { pantalla: PlantaPorEstado }) {
  const { antes, despues } = equipos(p.filas);
  const tablero = (lista: Estado[], ahora: boolean) => (
    <span aria-hidden="true" className="mt-2 grid grid-cols-8 gap-[.15rem] sm:mt-3 sm:grid-cols-10 sm:gap-1.5">
      {lista.map((e, i) => {
        const mejoro = ahora && e !== antes[i];
        return (
          <svg key={i} viewBox="0 0 24 24" className={`h-auto w-full ${mejoro ? css.mejora : ""}`}>
            <Figura de={e} />
          </svg>
        );
      })}
    </span>
  );
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="sr-only">{p.titulo}</caption>
      <colgroup>
        <col className="w-0 sm:w-[23%]" />
        <col />
        <col />
      </colgroup>
      <thead>
        <tr className="align-top">
          <td className="p-0" />
          {p.columnas.slice(1).map((c, i) => (
            <th key={c} scope="col" className="px-3 pb-2.5 text-base font-bold leading-none sm:px-4 sm:pb-3 sm:text-xl sm:leading-none">
              {c}
              {tablero(i ? despues : antes, i === 1)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {p.filas.map(([estado, a, d], i) => (
          <tr key={estado} className={`border-t border-primary/15 ${i === 0 ? "bg-[#e3f3e8]" : ""}`}>
            <th scope="row" className="p-0 font-semibold sm:pl-4 sm:text-lg">
              <span className="max-sm:sr-only">{ESTADOS[estado]}</span>
            </th>
            {[a, d].map((n, k) => (
              <td key={k} className="px-3 py-2 max-[22.4rem]:px-2 sm:px-4 sm:py-1">
                <span className="flex items-center gap-2 max-[22.4rem]:gap-1 text-base font-semibold leading-tight sm:gap-3">
                  <Signo de={estado} className="h-5 w-5 sm:h-6 sm:w-6" />
                  <span className={`font-extrabold ${i === 0 ? "text-2xl leading-none sm:text-[2rem] sm:leading-none" : "text-lg leading-none sm:text-xl"}`}>{n}</span>
                  <span aria-hidden="true" className="sm:hidden">{ESTADOS[estado]}</span>
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
