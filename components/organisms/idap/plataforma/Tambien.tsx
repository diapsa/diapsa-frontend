import { P } from "./datos";
import { junta } from "./Piezas";

const T = P.tambien;

/** Lo demás que guarda IDAP, en renglones: se lee aunque nadie toque nada. */
export default function Tambien() {
  return (
    <div className="mt-8 lg:mt-10">
      <h3 className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight">{T.titulo}</h3>
      <dl className="mt-2.5 grid gap-x-14 lg:mt-3 lg:grid-cols-2">
        {T.renglones.map(([que, texto]) => (
          <div key={que} className="grid gap-x-5 border-t border-white/30 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-baseline">
            <dt className="text-[1.375rem] font-extrabold leading-tight tracking-tight text-secondary">{que}</dt>
            <dd className="text-pretty text-lg leading-snug">{junta(texto)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
