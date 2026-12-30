import type { ServiceContinuo, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import Aviso from "./Aviso";
import Campo from "./Campo";
import Planta from "./Planta";
import SinJs from "./SinJs";

/**
 * CuerpoContinuo
 * Monitoreo Continuo, la portada de sus cinco páginas, contada desde los días
 * en que la ruta no pasa: quien lee toca en la planta el equipo que no se le
 * puede parar y la página le dice con qué se vigila, o que le basta la ruta;
 * luego, qué le llega cuando algo avisa. Los ejemplos son ilustrativos.
 */
export default function CuerpoContinuo({ service, continuo: c }: { service: Servicio; continuo: ServiceContinuo }) {
  return (
    <>
      <noscript>
        <style>{".ct-js{display:none!important}.ct-caja{display:block!important;max-width:48rem;border:0!important}.ct-marco{border:2px solid var(--primary)!important}.ct-dibujo{height:auto!important;aspect-ratio:8/5}.ct-dibujo *{mask-image:none!important}"}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura service={service} apertura={c.apertura} />
      <Planta planta={c.planta}>
        <SinJs planta={c.planta} />
      </Planta>
      <Aviso aviso={c.aviso} />
      <Campo campo={c.campo} clientes={service.mostrarClientes} />
      <div data-despeja>
        <Cierre cierre={c.cierre} faq={service.faq ?? []} />
      </div>
    </>
  );
}
