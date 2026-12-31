import type { HojaPractica, Nivel, Tocable } from "../datos";
import css from "../mesa.module.css";

/* en hojas angostas el nombre se parte aquí, con su guion */
const parte = (t: string) => t.replace(/(grafía|ciones|sonido)$/, "\u00ad$1");

/** Quién ya sabe medir: cada persona por técnica. Se toca la técnica y su columna se marca. */
export default function Practica({ hoja, tocado, alTocar }: Tocable<HojaPractica>) {
  return (
    <table className={css.practica} data-columna={tocado + 1}>
      <thead>
        <tr>
          <th scope="col">{hoja.columna}</th>
          {hoja.tecnicas.map((t, i) => (
            <th key={t.id} scope="col" className={i === tocado ? css.elegida : undefined}>
              <button type="button" aria-label={t.nombre} aria-pressed={i === tocado} onClick={() => alTocar(i)}>
                {parte(t.nombre)}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {hoja.filas.map((f, i) => (
          <tr key={i}>
            <th scope="row">{`${hoja.persona} ${i + 1}`}</th>
            {f.map((n, k) => (
              <td key={k} className={k === tocado ? css.elegida : undefined}>
                <span data-nivel={n}>{hoja.niveles[String(n) as Nivel]}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
