import type { ListaPorAtender } from "./datos";
import { Sello } from "./signos";
import css from "./idap.module.css";

const NIVEL: Record<string, number> = { Alta: 3, Media: 2, Baja: 1 };

const Nivel = ({ de }: { de: string }) => (
  <svg viewBox="0 0 22 18" className="h-4.5 w-5.5 shrink-0 max-[22.4rem]:hidden" aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <rect key={i} x={i * 8} y={12 - i * 6} width="6" height={6 + i * 6} fill={i < NIVEL[de] ? "#002e46" : "#b7c9d4"} />
    ))}
  </svg>
);

/** Los equipos con hallazgo, el peor arriba. En celular cada renglón se parte en dos. */
export default function Lista({ pantalla: p }: { pantalla: ListaPorAtender }) {
  return (
    <>
      <table className="w-full border-collapse text-left max-sm:block">
        <caption className="sr-only">{p.titulo}</caption>
        <thead className="max-sm:sr-only">
          <tr className="text-base text-primary/80">
            {p.columnas.map((c, i) => (
              <th key={c} scope="col" className={`border-b-2 border-primary/20 pb-2 font-semibold ${i === 0 ? "pl-4" : ""}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {p.filas.map(([equipo, estado, criticidad], i) => (
            <tr key={equipo} className={`border-b border-primary/15 max-sm:flex max-sm:flex-wrap max-sm:items-center max-sm:gap-x-3 max-sm:gap-y-1 max-sm:px-3 max-sm:py-1.5 ${i === 0 ? css.peor : ""}`}>
              <th scope="row" className={`font-bold leading-tight max-sm:w-full sm:pl-4 ${i === 0 ? "text-lg sm:py-5 sm:text-2xl" : "text-base sm:py-3 sm:text-lg"}`}>
                {equipo}
              </th>
              <td>
                <Sello de={estado} className={i === 0 ? "sm:text-lg" : ""} />
              </td>
              <td>
                <span className={`flex items-center gap-2 text-base font-semibold sm:text-lg ${i === 0 ? "sm:font-extrabold" : ""}`}>
                  <Nivel de={criticidad} />
                  <span className="sm:hidden">{p.columnas[2]}</span>
                  <span className="max-sm:lowercase">{criticidad}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-3 pt-2.5 text-base font-semibold leading-tight text-primary/85 sm:px-4 sm:pt-4">{p.resto}</p>
    </>
  );
}
