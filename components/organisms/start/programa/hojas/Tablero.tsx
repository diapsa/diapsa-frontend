import type { HojaTablero, Tocable } from "../datos";
import css from "../mesa.module.css";
import { Signo } from "../signos";

/** Cuadros por renglón, en hoja ancha y en celular, para que las tres cuentas llenen lo mismo. */
const COLUMNAS: Record<number, [number, number]> = { 38: [15, 10], 20: [10, 7], 50: [17, 13] };

/** Tablero del mes: se toca un indicador y se cuentan, cuadro por cuadro, los hechos y los que faltan. */
export default function Tablero({ hoja, tocado, alTocar }: Tocable<HojaTablero>) {
  const v = hoja.indicadores[tocado];
  const [ancha, angosta] = COLUMNAS[v.total] ?? [10, 10];
  return (
    <div className={css.tablero}>
      <div className={css.indicadores}>
        {hoja.indicadores.map((n, i) => (
          <button key={n.nombre} type="button" aria-pressed={i === tocado} onClick={() => alTocar(i)}>
            <span>{n.nombre}</span>
            <b>{n.valor} %</b>
            <span className={css.contra}>
              <Signo de={n.estado === "Falta" ? "falta" : "bien"} />
              <span>
                {n.estado}. <span className="whitespace-nowrap">{`${hoja.meta} ${n.meta}`}</span>
              </span>
            </span>
          </button>
        ))}
      </div>
      <div className={css.cuadros} key={v.nombre} aria-hidden="true" style={{ "--ancha": ancha, "--angosta": angosta } as React.CSSProperties}>
        {Array.from({ length: v.total }, (_, i) => (
          <i key={i} data-falta={i >= v.hechos || undefined}>
            <svg viewBox="0 0 24 24">
              <path d={i < v.hechos ? "M5.5 12.6l4.4 4.4 8.8-9.6" : "M12 5.5v8M12 18.4v.1"} />
            </svg>
          </i>
        ))}
      </div>
      <p className={css.cuenta}>{v.cuenta}</p>
      <p className={css.trimestre}>{hoja.pie}</p>
    </div>
  );
}
