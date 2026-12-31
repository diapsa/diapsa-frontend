import { pon } from "../../ultrasonido/textos";
import T from "./textos.json";

const { barras: B } = T;

/** Cuántos equipos de cada familia traían aviso: una marca por equipo. */
export default function Barras() {
  return (
    <div data-despeja className="mt-8 grid gap-x-10 gap-y-5 border-t-2 border-white/25 pt-6 lg:mt-10 lg:grid-cols-[20rem_minmax(0,1fr)] lg:pt-8 xl:grid-cols-[25rem_minmax(0,1fr)]">
      <div>
        <h3 className="text-lg font-bold leading-tight lg:text-xl lg:leading-tight">{B.titulo}</h3>
        <p className="mt-1.5 text-balance text-[1.75rem] font-extrabold leading-[1.05] tracking-[-.03em] lg:text-[2.25rem]">{B.grande}</p>
      </div>
      <dl className="grid content-center gap-4">
        {(B.filas as [string, number, number][]).map(([nombre, n, total]) => (
          <div key={nombre} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 gap-y-1.5">
            <dt className="text-balance text-lg font-semibold leading-tight">{nombre}</dt>
            <dd className="whitespace-nowrap text-xl font-extrabold leading-none lg:text-2xl lg:leading-none">{pon(pon(B.de, "n", n), "total", total)}</dd>
            <dd aria-hidden="true" className="col-span-2">
              <svg viewBox={`0 0 ${total * 10} 10`} preserveAspectRatio="none" className="h-5 w-full lg:h-6">
                {Array.from({ length: total }, (_, i) => (
                  <rect key={i} x={i * 10 + 1} width="8" height="10" className={i < n ? "fill-[#ffd21f]" : "fill-white/25"} />
                ))}
              </svg>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
