import type { ServiceIntegral, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Carrusel from "../termografia/Carrusel";
import Clientes from "../termografia/Clientes";
import Apertura from "./Apertura";
import Junta from "./Junta";
import { Surtido, dibujosDe } from "./Maquinas";
import SinJs from "./SinJs";
import Tablero40 from "./Tablero40";

const SIN_JS = ".in-js{display:none!important}.tm-tira{scrollbar-width:auto!important}";

/**
 * CuerpoIntegral
 * Diagnóstico Integral contado desde los reportes que no coinciden: quien lee
 * elige una máquina, ve en qué error cae con uno solo, los junta y se queda con
 * una respuesta; al final, una decisión por máquina para toda la planta. Los
 * ejemplos son ilustrativos y el motor de ventilador es una ficha real.
 */
export default function CuerpoIntegral({ service, integral }: { service: Servicio; integral: ServiceIntegral }) {
  const { juego, lista } = integral;
  const dibujos = dibujosDe(juego.maquinas);
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <DespejaEsquina />
      <Surtido />
      <Apertura service={service} integral={integral} />
      <Junta juego={juego} dibujos={dibujos}>
        <SinJs juego={juego} dibujos={dibujos} />
      </Junta>
      <Tablero40 lista={lista}>{service.mostrarClientes && <Clientes titulo={lista.clientes} />}</Tablero40>
      <Carrusel carrusel={integral.carrusel} />
      <div data-despeja className="[&_h2]:text-balance">
        <Cierre cierre={integral.cierre} faq={service.faq ?? []} />
      </div>
    </>
  );
}
