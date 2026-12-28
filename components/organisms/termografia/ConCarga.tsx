import type { ServiceTermo } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import MideConCarga from "./MideConCarga";

/** Con cuánta carga se mide, y por qué queda anotada. */
export default function ConCarga({ carga }: { carga: ServiceTermo["carga"] }) {
  return (
    <section id="carga" className="w-full scroll-mt-16 bg-[#e8f1f8] py-9 text-primary lg:py-9 [&_h2]:text-balance" aria-labelledby="tm-carga-t">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="tm-carga-t" titulo={carga.titulo} resalte={carga.resalte} />
        <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{carga.texto}</p>
        <MideConCarga carga={carga} />
        <div data-despeja className="mt-4 gap-x-10 border-t-2 border-primary pt-3 lg:mt-3 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
          <p className="text-lg font-bold leading-snug lg:text-xl lg:leading-snug">{carga.regla}</p>
          <p className="text-sm leading-snug text-gray-600 max-lg:mt-2">
            {carga.nota} {carga.rotulo}.
          </p>
        </div>
      </div>
    </section>
  );
}
