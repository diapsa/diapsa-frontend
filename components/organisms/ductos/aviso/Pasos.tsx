import type { CSSProperties } from "react";
import { NBSP } from "../../ultrasonido/textos";
import css from "./aviso.module.css";
import { DECIDE, TEXTOS as T, type Dia } from "./tipos";

/** Quién hace cada paso, a lo largo del ducto. El que depende del lector queda marcado hasta que decide. */
export default function Pasos({ dia: d, decidio }: { dia: Dia; decidio: boolean }) {
  return (
    <ol key={d.id} aria-label={T.rotulos.pasos} className={css.pasos}>
      {d.pasos.map(({ de, dice }, i) => (
        <li key={dice} data-falta={(i === DECIDE && !decidio) || undefined} style={{ "--i": i } as CSSProperties}>
          <span className={css.dueno} data-de={de}>
            {T.duenos[de]}
            {i === DECIDE && (
              <svg viewBox="0 0 24 24" role="img" aria-label={decidio ? T.decidido : T.falta} className="h-5 w-5 shrink-0">
                <circle cx="12" cy="12" r="11" fill="var(--primary)" />
                {decidio ? (
                  <path d="M6.8 12.6l3.5 3.5 7-7.6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <path d="M8.8 9.4a3.3 3.3 0 1 1 4.6 3c-.9.4-1.4 1-1.4 1.9M12 17.6v.1" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
                )}
              </svg>
            )}
          </span>
          <span className={css.hace}>{NBSP(dice)}</span>
        </li>
      ))}
    </ol>
  );
}
