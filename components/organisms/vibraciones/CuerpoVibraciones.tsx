import type { ReactNode } from "react";
import type { ClaveFallaVibracion, ServiceVibraciones, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Carrusel from "../termografia/Carrusel";
import Apertura from "./Apertura";
import { SurtidoCaso } from "./caso";
import CasoReal from "./CasoReal";
import Informe from "./Informe";
import Maquina, { SurtidoMaquinas } from "./maquinas";
import NoSeCambia from "./NoSeCambia";

/** Sin JavaScript no hay controles y las siete respuestas se leen, cada una con su falla. Las fotos se deslizan con su barra. */
const SIN_JS =
  ".vb-js,.en-js{display:none!important}.tm-tira{scrollbar-width:auto!important}.vb-respuestas{display:block!important}.vb-caso{display:block!important;visibility:visible!important;margin-bottom:1.5rem}.vb-cual{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;margin:0 0 .5rem!important;font-size:1.5rem;font-weight:800}#vb-respuesta .vb-cual{color:#fff}.vb-marco{display:block!important}.vb-huella{align-items:start!important}.vb-marco>div+div{margin-top:1.5rem}@media(min-width:64rem){#vb-respuesta{display:grid!important;grid-template:none/1fr 1fr!important;gap:0 1.5rem}#vb-respuesta .vb-caso{grid-area:auto!important}}";

/**
 * CuerpoVibraciones
 * Análisis de Vibraciones contado desde el problema de quien está por cambiar un
 * motor: un caso en que no era el motor, qué se compra y qué no según lo que
 * sospecha, y con qué se queda. Lo técnico va plegado y en las preguntas.
 */
export default function CuerpoVibraciones({ service, vibraciones }: { service: Servicio; vibraciones: ServiceVibraciones }) {
  const { fallas } = vibraciones;
  /* se dibujan en el servidor; en el navegador solo se escoge cuál se ve */
  const maquinas = Object.fromEntries(fallas.lista.map(({ id }) => [id, <Maquina key={id} falla={id} />])) as Record<ClaveFallaVibracion, ReactNode>;
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <SurtidoCaso />
      <SurtidoMaquinas />
      <DespejaEsquina />
      <Apertura service={service} apertura={vibraciones.apertura} />
      <CasoReal caso={vibraciones.caso} />
      <NoSeCambia fallas={fallas} maquinas={maquinas} />
      <Informe informe={vibraciones.informe} mostrarClientes={service.mostrarClientes} />
      <Carrusel carrusel={vibraciones.carrusel} />
      <div data-despeja className="[&_h2]:text-balance">
        <Cierre cierre={vibraciones.cierre} faq={service.faq ?? []} />
      </div>
    </>
  );
}
