import type { CSSProperties } from "react";
import css from "./ductos.module.css";

export type Parada<Id extends string = string> = { id: Id; nombre: string; detalle?: string };

/**
 * El ducto como mando: una brida por parada y un anillo naranja que corre hasta
 * la elegida. `marca` es una parada más, al final, que no se toca y solo sale
 * desde 48rem. `claro`: va sobre azul.
 */
export default function Tubo<Id extends string>({
  paradas,
  elegida,
  alElegir,
  etiqueta,
  marca,
  claro = false,
  className = "",
}: {
  paradas: Parada<Id>[];
  elegida: Id;
  alElegir: (id: Id) => void;
  etiqueta: string;
  marca?: { nombre: string; detalle?: string };
  claro?: boolean;
  className?: string;
}) {
  const va = Math.max(0, paradas.findIndex((p) => p.id === elegida));
  return (
    <div
      role="group"
      aria-label={etiqueta}
      data-despeja
      data-claro={claro || undefined}
      className={`${css.tubo} sd-js ${className}`}
      style={{ "--n": paradas.length, "--n2": paradas.length + (marca ? 1 : 0), "--va": va } as CSSProperties}
    >
      <span aria-hidden="true" className={css.cano} />
      {paradas.map(({ id, nombre, detalle }) => (
        <button key={id} type="button" aria-pressed={id === elegida} onClick={() => alElegir(id)} className={css.parada}>
          <span aria-hidden="true" className={css.brida} />
          <span className={css.nombre}>
            <strong>{nombre}</strong> {detalle && <span>{detalle}</span>}
          </span>
        </button>
      ))}
      {marca && (
        <p className={`${css.parada} ${css.fijo}`}>
          <span aria-hidden="true" className={css.brida} />
          <span className={css.nombre}>
            <strong>{marca.nombre}</strong> {marca.detalle && <span>{marca.detalle}</span>}
          </span>
        </p>
      )}
      <span aria-hidden="true" className={css.anillo} />
    </div>
  );
}
