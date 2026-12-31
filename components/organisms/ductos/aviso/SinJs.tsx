import { DIAS, TEXTOS as T } from "./tipos";

/** Sin botones que tocar: los tres días con sus dos caminos y quién hace cada paso. */
export function AvisoSinJs() {
  return (
    <ul className="mt-5 grid gap-7 text-lg leading-snug lg:grid-cols-3">
      {DIAS.map((d) => (
        <li key={d.id} className="border-t-2 border-white pt-3">
          <p>
            {d.nombre}, {d.detalle.toLowerCase()}. {d.hora}
          </p>
          <h3 className="mt-1 text-xl font-extrabold leading-tight tracking-tight">{d.que}</h3>
          <p className="mt-2">
            {T.rotulos.donde}: {d.donde}. {T.rotulos.noSabe}: {d.noSabe}
          </p>
          <p className="mt-3 text-xl font-extrabold text-secondary">{d.pregunta}</p>
          <dl>
            {d.opciones.map((o) => (
              <div key={o.dice} className="mt-1.5">
                <dt className="font-bold">{o.dice}</dt>
                <dd>
                  {o.grande} {o.texto}
                </dd>
              </div>
            ))}
          </dl>
          <ol aria-label={T.rotulos.pasos} className="mt-3 list-decimal space-y-1 pl-6">
            {d.pasos.map((p) => (
              <li key={p.dice}>
                <strong>{T.duenos[p.de]}:</strong> {p.dice}
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  );
}
