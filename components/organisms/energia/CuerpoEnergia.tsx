import { SITE_CONFIG } from "@/lib/constants";
import type { ClaveProblemaEnergia, ServiceEnergia, Servicio } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import { PROBLEMAS, type Problema } from "./calculos";
import Capacitores from "./Capacitores";
import { SurtidoEnergia } from "./equipos";
import Frontera from "./Frontera";
import Informe from "./Informe";
import LoQuePide from "./LoQuePide";
import Pie from "./Pie";
import Planta from "./Planta";
import QueLaEnsucia from "./QueLaEnsucia";
import Reverso from "./Reverso";

/** La planta en sus dos letras: la de celular y la de computadora. Con nombres, en pantallas de 1024 no cabrían a 14 px y va la de celular. */
const dibuja = (modo: "revisa" | Problema, alta = false) => {
  const sobre = modo === "revisa" ? "marino" : "claro";
  return (
    <>
      <div className={modo === "revisa" ? "sm:max-lg:hidden xl:hidden" : "sm:hidden"}>
        <Planta modo={modo} alta={alta} forma="chica" sobre={sobre} />
      </div>
      <div className={modo === "revisa" ? "max-sm:hidden lg:max-xl:hidden" : "max-sm:hidden"}>
        <Planta modo={modo} alta={alta} nombres={modo === "revisa"} sobre={sobre} />
      </div>
    </>
  );
};

/**
 * CuerpoEnergia
 * Calidad de Energía contada con el recibo de quien llega: trae un número y el
 * Código de Red mira cada cinco minutos. Le da la vuelta, ve qué más le piden,
 * qué ensucia su energía, por qué no basta con comprar capacitores y qué recibe.
 */
export default function CuerpoEnergia({ service, energia }: { service: Servicio; energia: ServiceEnergia }) {
  const { onda } = energia;
  return (
    <>
      {/* los controles que no hacen nada sin JavaScript no se enseñan, y todas las fichas se leen */}
      <noscript>
        <style>{".en-js,.vb-js{display:none!important}.en-ficha{display:block!important;margin-bottom:1.5rem}"}</style>
      </noscript>
      <SurtidoEnergia />
      <DespejaEsquina />
      {/* mientras la página responde, el botón flotante no tapa la respuesta del recibo */}
      <style>{'@keyframes en-esquina{from,to{opacity:0;visibility:hidden}}a[aria-label="Escríbenos por WhatsApp"].fixed{animation:en-esquina 1.4s}'}</style>
      <Apertura service={service} energia={energia} />
      <Reverso noches={energia.noches} />
      <LoQuePide pide={energia.pide} plantas={energia.plantas} dibujos={{ media: dibuja("revisa"), alta: dibuja("revisa", true) }} />
      <Frontera onda="limpia" arriba="var(--primary)" abajo="#fff" />

      <section id="onda" className="w-full scroll-mt-16 bg-white pb-3 pt-5 text-primary lg:pt-4 [&_h2]:text-balance" aria-labelledby="en-onda">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <Titulo id="en-onda" titulo={onda.titulo} resalte={onda.resalte} />
          <p className="mt-2 text-[1.0625rem] leading-snug text-gray-700 lg:text-xl">{onda.texto}</p>
          <QueLaEnsucia onda={onda} plantas={Object.fromEntries(PROBLEMAS.map((p) => [p, dibuja(p)])) as Record<ClaveProblemaEnergia, React.ReactNode>} whatsapp={`https://wa.me/${SITE_CONFIG.contact.whatsapp}`} />
          <p className="mt-3 text-base leading-snug">
            <strong className="font-extrabold">{onda.tambien.fuerte}</strong> {onda.tambien.texto} </p>
          <p className="mt-1 text-sm leading-snug text-gray-600">{onda.rotulo}</p>
        </div>
      </section>
      <Frontera onda="sucia" arriba="#fff" abajo="var(--primary)" />

      <Capacitores banco={energia.banco} />
      <Frontera onda="rota" arriba="var(--primary)" abajo="#e8f1f8" />
      <Informe energia={energia} cta={service.cta} />
      <Pie pie={energia.pie} mostrarClientes={service.mostrarClientes} />
      <div className="[&_h2]:text-balance">
        <Cierre cierre={energia.cierre} faq={service.faq ?? []} />
      </div>
      <Frontera onda="limpia" arriba="#fff" abajo="#000" />
    </>
  );
}
