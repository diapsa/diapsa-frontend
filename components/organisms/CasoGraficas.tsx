import type { AnioEvolucion, AntesDespues, AreaCaso } from "@/lib/casos-extra";

/**
 * Las gráficas de la ficha de un caso de éxito (2026-12-22). Emiliano pidió
 * que los casos fueran más ilustrados: en vez de leer "98.7 % de reducción",
 * se ve la barra de 155 junto a la de 2.
 *
 * Son barras hechas con HTML, sin librería y sin JavaScript en el navegador,
 * para que la ficha siga saliendo del caché como texto. Ninguna gráfica
 * inventa un dato: las cifras llegan del CMS o de data/casos-extra.json, y
 * aquí solo se convierten en anchos y altos.
 */

const miles = (n: number) => n.toLocaleString("en-US");

function Marco({ titulo, children, nota }: { titulo: string; children: React.ReactNode; nota?: string }) {
  return (
    <figure className="rounded-sm bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6">
      <figcaption className="text-sm font-extrabold leading-snug text-primary sm:text-base">{titulo}</figcaption>
      <div className="mt-4">{children}</div>
      {nota && <p className="mt-4 text-xs leading-relaxed text-tertiary">{nota}</p>}
    </figure>
  );
}

const ESTADOS = [
  { clave: "bueno", nombre: "Normal", color: "bg-emerald-500" },
  { clave: "precaucion", nombre: "Precaución", color: "bg-amber-400" },
  { clave: "alarma", nombre: "Alarma", color: "bg-red-500" },
] as const;

/** Una columna por año, repartida entre normal, precaución y alarma. */
export function EvolucionAnual({ titulo, nota, anios }: { titulo: string; nota?: string; anios: AnioEvolucion[] }) {
  return (
    <Marco titulo={titulo} nota={nota}>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-tertiary">
        {ESTADOS.map((e) => (
          <li key={e.clave} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${e.color}`} aria-hidden="true" />
            {e.nombre}
          </li>
        ))}
      </ul>
      <ol className="mt-4 flex items-end gap-1.5 sm:gap-3">
        {anios.map((a) => {
          const total = a.alarma + a.precaucion + a.bueno;
          const pct = (n: number) => (100 * n) / total;
          const normal = Math.round(pct(a.bueno));
          return (
            <li key={a.anio} className="flex min-w-0 flex-1 flex-col items-center">
              <div
                className="flex h-44 w-full flex-col overflow-hidden rounded-xs sm:h-52"
                role="img"
                aria-label={`${a.anio}: ${normal} % normal, ${Math.round(pct(a.precaucion))} % en precaución y ${pct(a.alarma).toFixed(1)} % en alarma`}
              >
                <span className="bg-red-500" style={{ height: `${pct(a.alarma)}%` }} />
                <span className="bg-amber-400" style={{ height: `${pct(a.precaucion)}%` }} />
                <span
                  className="flex items-end justify-center bg-emerald-500 pb-1.5 text-[11px] font-bold text-white sm:text-xs"
                  style={{ height: `${pct(a.bueno)}%` }}
                >
                  {normal} %
                </span>
              </div>
              <span className="mt-2 text-xs font-bold text-primary">{a.anio}</span>
            </li>
          );
        })}
      </ol>
    </Marco>
  );
}

/** Dos barras por indicador: cuántas condiciones había y cuántas quedaron. */
export function BarrasAntesDespues({ titulo, items }: { titulo: string; items: AntesDespues[] }) {
  return (
    <Marco titulo={titulo}>
      <div className="flex flex-col gap-6">
        {items.map((it) => {
          const mayor = Math.max(it.antes, it.despues, 1);
          const filas = [
            { cuando: it.desde, valor: it.antes, color: "bg-primary/25", texto: "text-primary" },
            { cuando: it.hasta, valor: it.despues, color: "bg-secondary", texto: "text-secondary-dark" },
          ];
          return (
            <div key={it.nombre}>
              <p className="text-sm font-bold text-primary">{it.nombre}</p>
              <dl className="mt-2 flex flex-col gap-2">
                {filas.map((f) => (
                  <div key={f.cuando} className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-3">
                    <dt className="text-xs font-bold text-tertiary">{f.cuando}</dt>
                    <dd className="flex items-center gap-2.5">
                      <span
                        className={`h-6 min-w-1 rounded-xs ${f.color}`}
                        style={{ width: `${Math.max((100 * f.valor) / mayor, 0.6)}%`, maxWidth: "calc(100% - 3.5rem)" }}
                        aria-hidden="true"
                      />
                      <span className={`text-lg font-extrabold leading-none ${f.texto}`}>{miles(f.valor)}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </Marco>
  );
}

/** Un porcentaje de reducción del CMS, dibujado: la barra de antes y lo que quedó. */
export function BarraReduccion({ etiqueta, porcentaje }: { etiqueta: string; porcentaje: number }) {
  const queda = Math.max(100 - porcentaje, 0);
  const quedaTexto = Number.isInteger(queda) ? String(queda) : queda.toFixed(1);
  return (
    <Marco titulo={etiqueta}>
      <dl className="flex flex-col gap-2">
        <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3">
          <dt className="text-xs font-bold text-tertiary">Al inicio</dt>
          <dd className="flex items-center gap-2.5">
            <span className="h-6 rounded-xs bg-primary/25" style={{ width: "calc(100% - 3.5rem)" }} aria-hidden="true" />
            <span className="text-lg font-extrabold leading-none text-primary">100</span>
          </dd>
        </div>
        <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3">
          <dt className="text-xs font-bold text-tertiary">Después</dt>
          <dd className="flex items-center gap-2.5">
            <span
              className="h-6 min-w-1 rounded-xs bg-secondary"
              style={{ width: `calc((100% - 3.5rem) * ${Math.max(queda, 0.6) / 100})` }}
              aria-hidden="true"
            />
            <span className="text-lg font-extrabold leading-none text-secondary-dark">{quedaTexto}</span>
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-tertiary">
        De cada 100 al inicio quedan {quedaTexto}: una reducción de {porcentaje} %.
      </p>
    </Marco>
  );
}

/** Del total de hallazgos, cuántos fueron críticos: una sola barra repartida. */
export function BarraReparto({ total, criticos }: { total: number; criticos: number }) {
  const resto = total - criticos;
  const pct = (100 * criticos) / total;
  return (
    <Marco titulo={`De ${miles(total)} hallazgos, ${miles(criticos)} eran críticos`}>
      <div
        className="flex h-8 w-full overflow-hidden rounded-xs"
        role="img"
        aria-label={`${miles(criticos)} hallazgos críticos y ${miles(resto)} no críticos`}
      >
        <span className="bg-red-500" style={{ width: `${pct}%` }} />
        <span className="flex-1 bg-primary/20" />
      </div>
      <dl className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-2">
        <div className="flex items-baseline gap-2">
          <dd className="text-xl font-extrabold leading-none text-red-600">{miles(criticos)}</dd>
          <dt className="text-xs text-tertiary">críticos ({Math.round(pct)} %)</dt>
        </div>
        <div className="flex items-baseline gap-2">
          <dd className="text-xl font-extrabold leading-none text-primary">{miles(resto)}</dd>
          <dt className="text-xs text-tertiary">no críticos ({100 - Math.round(pct)} %)</dt>
        </div>
      </dl>
    </Marco>
  );
}

/** Cómo quedó cada área de la planta. */
export function AreasDelCaso({ areas }: { areas: AreaCaso[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {areas.map((a) => (
        <li key={a.nombre} className="rounded-sm bg-white p-5 shadow-sm ring-1 ring-black/5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-dark">{a.nombre}</p>
          <p className="mt-2 flex items-baseline gap-2.5">
            {a.antes && (
              <>
                <span className="text-xl font-extrabold leading-none text-tertiary/70 line-through decoration-2">{a.antes}</span>
                <span className="text-tertiary" aria-hidden="true">→</span>
              </>
            )}
            <span className="text-3xl font-extrabold leading-none text-emerald-600">{a.despues}</span>
          </p>
          <p className="mt-2 text-sm leading-snug text-tertiary">
            {a.dato}
            {a.antes && <span className="sr-only">: de {a.antes} a {a.despues}</span>}
            {a.detalle && <span className="block font-bold text-primary">{a.detalle}</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}
