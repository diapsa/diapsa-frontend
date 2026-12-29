import type { ServiceTermo, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import { Barra } from "./camara";
import Carrusel from "./Carrusel";
import Caso from "./Caso";
import Clientes from "./Clientes";
import QueReparas from "./QueReparas";
import TuEquipo from "./TuEquipo";

/** Sin JavaScript no hay controles: la foto trae media cámara y la hoja del informe se lee completa. Las fotos se deslizan con su barra. */
const SIN_JS = ".en-js{display:none!important}.tm-ventana{--corte:inset(0 0 0 52%)!important}#tm-hoja{display:block!important}.tm-pieza{pointer-events:none}.tm-tira{scrollbar-width:auto!important}";

/**
 * CuerpoTermografia
 * Termografía Infrarroja contada desde el problema de quien tiene varios puntos
 * calientes y poco paro: qué repara ya, qué programa y qué puede esperar. El
 * anillo naranja es la pieza que se atiende; el blanco a rayas, la de junto,
 * contra la que se compara. Lo técnico va en las preguntas.
 */
export default function CuerpoTermografia({ service, termo }: { service: Servicio; termo: ServiceTermo }) {
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura service={service} apertura={termo.apertura} />
      <Barra id="tm-f1" className="h-2.5 w-full" />
      <QueReparas paro={termo.paro}>{service.mostrarClientes && <Clientes titulo={termo.paro.clientes} />}</QueReparas>
      <TuEquipo equipos={termo.equipos} />
      <Caso caso={termo.caso} />
      <Carrusel carrusel={termo.carrusel} />
      <div data-despeja className="[&_h2]:text-balance">
        <Cierre cierre={termo.cierre} faq={service.faq ?? []} />
      </div>
      <Barra id="tm-f2" className="h-2.5 w-full" />
    </>
  );
}
