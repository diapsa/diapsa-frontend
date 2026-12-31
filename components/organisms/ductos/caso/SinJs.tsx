import T from "./textos.json";
import { GRUPOS, VISITAS } from "./datos";

/** Las dos visitas en una tabla y los cinco grupos en lista. */
export function CasoSinJs() {
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:gap-10">
      <table className="w-full self-start border-collapse text-left text-lg leading-tight">
        <caption className="pb-2 text-left font-bold">{T.tabla}</caption>
        <thead>
          <tr className="border-b-2 border-white/40 align-bottom text-base">
            <td />
            {VISITAS.map((v) => (
              <th key={v.id} scope="col" className="py-2 pl-3 font-bold">
                {v.boton}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {T.estados.map((estado, i) => (
            <tr key={estado} className="border-b border-white/25">
              <th scope="row" className="py-2.5 font-semibold">
                {estado}
              </th>
              {VISITAS.map((v) => (
                <td key={v.id} className="py-2.5 pl-3 text-2xl font-extrabold">
                  {v.cuenta[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="grid gap-3 text-lg leading-snug">
        {GRUPOS.map((g) => (
          <li key={g.id} className="border-l-4 border-secondary pl-3">
            <strong className="font-extrabold">
              {g.n} {g.dice}.
            </strong>{" "}
            {g.grande} {g.texto}
          </li>
        ))}
      </ul>
    </div>
  );
}
