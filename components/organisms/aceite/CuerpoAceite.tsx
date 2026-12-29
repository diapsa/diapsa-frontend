import type { ReactNode } from "react";
import type { ClaveAceite, ServiceAceite, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Carrusel from "../termografia/Carrusel";
import Apertura from "./Apertura";
import CasoReal from "./CasoReal";
import Frasco from "./Frasco";
import HayQueCambiar from "./HayQueCambiar";
import Informe from "./Informe";

/** Sin JavaScript no hay botones y las ocho respuestas se leen, cada una con su nombre. Las fotos se deslizan con su barra. */
const SIN_JS =
  ".ac-js,.en-js{display:none!important}.tm-tira{scrollbar-width:auto!important}.ac-caja,.ac-marco{display:block!important}.ac-frasco{max-width:24rem}.ac-respuestas{display:grid!important;grid-template:none/minmax(0,1fr)!important;gap:1.5rem;margin-top:1.5rem}.ac-caso{display:block!important;visibility:visible!important;grid-area:auto!important}.ac-cual{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;margin:0 0 .5rem!important;font-size:1.5rem;font-weight:800}@media(min-width:64rem){.ac-respuestas{grid-template:none/1fr 1fr!important}}";

/**
 * CuerpoAceite
 * Análisis de Aceite contado desde el problema de quien está por tirar el
 * aceite porque ya tocan las horas: toca lo que cree que trae y ve si se queda,
 * se filtra o se cambia; un caso donde la muestra avisó, y la hoja que dice qué
 * hacer con cada equipo. Lo técnico va plegado y en las preguntas.
 */
export default function CuerpoAceite({ service, aceite }: { service: Servicio; aceite: ServiceAceite }) {
  const { frasco } = aceite;
  /* se dibujan en el servidor; en el navegador solo se escoge cuál se ve */
  const dibujos = Object.fromEntries(frasco.lista.map((f) => [f.id, <Frasco key={f.id} caso={f.id} alt={f.alt} etiqueta={f.etiqueta} className="h-auto w-full" />])) as Record<ClaveAceite, ReactNode>;
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura service={service} apertura={aceite.apertura} />
      <HayQueCambiar frasco={frasco} dibujos={dibujos} />
      <CasoReal caso={aceite.caso} />
      <Informe informe={aceite.informe} mostrarClientes={service.mostrarClientes} />
      <Carrusel carrusel={aceite.carrusel} />
      <div data-despeja className="[&_h2]:text-balance">
        <Cierre cierre={aceite.cierre} faq={service.faq ?? []} />
      </div>
    </>
  );
}
