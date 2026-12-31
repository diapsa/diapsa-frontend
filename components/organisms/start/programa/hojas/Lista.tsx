import { NBSP } from "../../../ultrasonido/textos";
import type { HojaLista, Tocable } from "../datos";
import css from "../mesa.module.css";
import inicio from "../../start.module.css";

/** Qué equipo va primero: se toca un renglón y la nota dice de dónde sale su letra. */
export default function Lista({ hoja, tocado, alTocar }: Tocable<HojaLista>) {
  const [letra, equipo, mide, cada] = hoja.columnas;
  return (
    <div className={css.lista}>
      <div className={css.titulos} aria-hidden="true">
        {[letra, equipo, mide, cada].map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
      {hoja.filas.map((f, i) => (
        <button key={f.equipo} type="button" aria-pressed={i === tocado} onClick={() => alTocar(i)} className={css.equipo}>
          <strong className={inicio.letra} data-letra={f.letra}>
            <span className="sr-only">{`${letra} `}</span>
            {f.letra}
          </strong>
          <strong>
            {f.equipo}
            <span className="sr-only">. </span>
          </strong>
          {/* en hoja angosta se lee de corrido; en la ancha, cada uno va en su columna */}
          <span className={css.que}>
            <span>{f.mide}</span>
            <span>
              <span className={css.cada}>{`, ${cada.toLowerCase()} `}</span>
              <span className={css.plazo}>{f.cada}</span>
            </span>
          </span>
        </button>
      ))}
      <div className={css.cuentas}>
        {hoja.pie.map((t, i) => (
          <div key={t}>
            <div className={css.tira} aria-hidden={i > 0}>
              {hoja.cuentas[i].map(([que, n]) => (
                <span key={que} data-que={que} style={{ flexGrow: n }}>
                  {i > 0 ? n : `${n} ${que}`}
                </span>
              ))}
            </div>
            <p>{NBSP(t)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
