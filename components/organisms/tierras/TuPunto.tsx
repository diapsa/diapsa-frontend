import { SITE_CONFIG } from "@/lib/constants";
import type { ClavePuntoTierra, ServiceTierras } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import EligePunto from "./EligePunto";
import { CLAVES_PUNTO, EscenaPunto, IconoPunto } from "./puntos";

/**
 * TuPunto
 * Los seis puntos que se miden, cada uno con su camino a tierra dibujado hasta
 * abajo y el lugar donde se corta.
 */
export default function TuPunto({ puntos }: { puntos: ServiceTierras["puntos"] }) {
  const todos = puntos.grupos.flatMap((g) => g.puntos);
  const escenas = Object.fromEntries(todos.map((p) => [p.id, <EscenaPunto key={p.id} punto={p.id} causa={p.causa} corregido={p.corregido ?? puntos.corregido} electrodo={p.electrodo} />])) as Record<ClavePuntoTierra, React.ReactNode>;
  const iconos = Object.fromEntries(CLAVES_PUNTO.map((k) => [k, <IconoPunto key={k} punto={k} className="h-auto w-full max-w-[5.25rem] md:max-w-[6rem] lg:max-w-[7.5rem]" />])) as Record<ClavePuntoTierra, React.ReactNode>;
  return (
    <section id="tu-punto" className="w-full scroll-mt-16 bg-[#eaf2f9] py-10 lg:py-12" aria-labelledby="tf-puntos">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="tf-puntos" titulo={puntos.titulo} resalte={puntos.resalte} />
        <p className="mt-2 text-lg leading-snug text-gray-700">{puntos.texto}</p>
        <EligePunto puntos={puntos} escenas={escenas} iconos={iconos} whatsapp={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`} />
        <p className="mt-6 border-t border-primary/20 pt-4 text-base leading-snug text-primary lg:text-[1.0625rem]"><strong className="font-extrabold">{puntos.pie.pregunta}</strong> {puntos.pie.texto}</p>
      </div>
    </section>
  );
}
