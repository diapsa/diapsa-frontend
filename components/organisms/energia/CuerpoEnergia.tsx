import type { ClaveProblemaEnergia, ServiceEnergia, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import { SurtidoEnergia } from "./equipos";
import Frontera from "./Frontera";
import Informe from "./Informe";
import Planta from "./Planta";
import QueTePasa from "./QueTePasa";
import Reverso from "./Reverso";

/** Sin JavaScript no hay controles y las cuatro respuestas se leen, cada una con su problema. */
const SIN_JS =
  ".en-js,.vb-js{display:none!important}.en-respuestas{display:block!important}.en-caso{display:block!important;visibility:visible!important;margin-bottom:1.5rem}.en-cual{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;margin:0 0 .5rem!important;font-size:1.5rem;font-weight:800}@media(min-width:64rem){.en-marco{display:block!important}.en-respuestas{display:grid!important;grid-template:none/1fr 1fr!important;gap:0 2rem}.en-caso{grid-area:auto!important}}";

/**
 * CuerpoEnergia
 * Calidad de Energía contada desde el problema de quien está por gastar o no
 * sabe si cumple: su recibo no alcanza para saberlo, qué no comprar todavía, por
 * qué no se había enterado y con qué se queda. Lo técnico va en las preguntas.
 */
export default function CuerpoEnergia({ service, energia }: { service: Servicio; energia: ServiceEnergia }) {
  const { problema } = energia;
  /* la planta con sus dos letras: la de celular y la de computadora */
  const dibujos = Object.fromEntries(
    problema.lista.map(({ id, letrero }) => {
      const textos = { nota: letrero, mide: problema.medimos };
      return [
        id,
        <div key={id}>
          <div className="sm:hidden">
            <Planta problema={id} textos={textos} forma="chica" />
          </div>
          <div className="max-sm:hidden">
            <Planta problema={id} textos={textos} />
          </div>
        </div>,
      ];
    }),
  ) as Record<ClaveProblemaEnergia, React.ReactNode>;
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <SurtidoEnergia />
      <DespejaEsquina />
      {/* mientras la página responde, el botón flotante no tapa la respuesta del recibo */}
      <style>{'@keyframes en-esquina{from,to{opacity:0;visibility:hidden}}a[aria-label="Escríbenos por WhatsApp"].fixed{animation:en-esquina 1.4s}'}</style>
      <Apertura service={service} energia={energia} />
      <Frontera onda="sucia" arriba="var(--primary)" abajo="#fff" />
      <QueTePasa problema={problema} dibujos={dibujos} />
      <Reverso noches={energia.noches} />
      <Informe informe={energia.informe} mostrarClientes={service.mostrarClientes} />
      <div data-despeja className="[&_h2]:text-balance">
        <Cierre cierre={energia.cierre} faq={service.faq ?? []} />
      </div>
      <Frontera onda="limpia" arriba="#fff" abajo="#000" />
    </>
  );
}
