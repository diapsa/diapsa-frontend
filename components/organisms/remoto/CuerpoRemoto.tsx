import type { ServiceRemoto, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import Caso from "./Caso";
import Guardia from "./Guardia";
import Oferta from "./Oferta";
import SinJs from "./SinJs";

/**
 * CuerpoRemoto
 * Diagnóstico Remoto 24/7, contado como una noche: suena una alarma y no hay
 * quien la abra; quien lee decide las cinco de la noche, sigue la única que
 * ameritó llamada hasta que la máquina queda bien y dice qué tiene instalado,
 * que es lo que llega al formulario. Los ejemplos son ilustrativos.
 */
export default function CuerpoRemoto({ service, remoto: r }: { service: Servicio; remoto: ServiceRemoto }) {
  return (
    <>
      <noscript>
        <style>{".rm-js{display:none!important}"}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura service={service} apertura={r.apertura} />
      <Guardia guardia={r.guardia}>
        <SinJs guardia={r.guardia} titulo={r.sinJs} />
      </Guardia>
      <Caso caso={r.caso} />
      <Oferta oferta={r.oferta} clientes={service.mostrarClientes} />
      <div data-despeja>
        <Cierre cierre={r.cierre} faq={service.faq ?? []} />
      </div>
    </>
  );
}
