import { SITE_CONFIG } from "@/lib/constants";
import type { ClavePuntoTierra, FaqItem, ServiceTierras } from "@/types/servicio";
import { Pregunta } from "../balanceo/CuerpoBalanceo";
import Titulo from "../balanceo/Titulo";
import Dudas from "../termicas/Dudas";
import CuentaPuntos from "./CuentaPuntos";
import { IconoPunto } from "./puntos";

/** Cuenta: los puntos de quien lee, ya convertidos en ruta para cotizar, y las dudas que quedan. */
export default function Cuenta({ cuenta, faq }: { cuenta: ServiceTierras["cuenta"]; faq: FaqItem[] }) {
  const iconos = Object.fromEntries(cuenta.puntos.map((p) => [p.id, <IconoPunto key={p.id} punto={p.id} className="h-auto w-10 shrink-0 sm:w-11 lg:w-14" />])) as Record<ClavePuntoTierra, React.ReactNode>;
  return (
    <section id="cuenta" className="w-full scroll-mt-16 bg-[#eaf2f9] py-10 lg:py-12" aria-labelledby="tf-cuenta">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="tf-cuenta" titulo={cuenta.titulo} resalte={cuenta.resalte} />
        <p className="mt-2 text-lg leading-snug text-gray-700">{cuenta.texto}</p>
        <CuentaPuntos cuenta={cuenta} iconos={iconos} whatsapp={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`} />
        <div className="mt-7">
          <Dudas dudas={cuenta.pie} />
        </div>
        <div className="mt-9 grid gap-3 lg:mt-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-12">
          <h2 className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:pt-2">{cuenta.preguntas}</h2>
          <div className="divide-y divide-primary/20 border-y border-primary/20 [&_summary]:focus-visible:outline-primary">
            {faq.map((f) => (
              <Pregunta key={f.question} {...f} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
