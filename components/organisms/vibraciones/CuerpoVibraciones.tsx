import type { ServiceVibraciones, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import Caminos from "./Caminos";
import { SurtidoCaso } from "./caso";
import { ConDecision } from "./decision";
import Desenlace from "./Desenlace";
import Informe from "./Informe";
import { SurtidoMaquinas } from "./maquinas";
import Mide from "./Mide";
import PorFuera from "./PorFuera";
import TuFalla from "./TuFalla";

/**
 * CuerpoVibraciones
 * Análisis de Vibraciones contado con un motor que ya iban a cambiar. Quien lee
 * decide, ve que por fuera todas las fallas se parecen, elige una y mira su
 * huella, y vuelve al mismo motor con las pruebas. Luego, qué recibe y cotiza.
 */
export default function CuerpoVibraciones({ service, vibraciones }: { service: Servicio; vibraciones: ServiceVibraciones }) {
  return (
    <ConDecision>
      {/* los botones que no hacen nada sin JavaScript no se enseñan */}
      <noscript>
        <style>{".vb-js{display:none!important}"}</style>
      </noscript>
      <SurtidoCaso />
      <SurtidoMaquinas />
      <DespejaEsquina />
      <Apertura service={service} apertura={vibraciones.apertura} />
      <PorFuera fuera={vibraciones.fuera} fallas={vibraciones.fallas.lista} />
      <TuFalla fallas={vibraciones.fallas} />
      <Mide medicion={vibraciones.medicion} />
      <Desenlace caso={vibraciones.caso} />
      <Informe informe={vibraciones.informe} />
      <Caminos caminos={vibraciones.caminos} mostrarClientes={service.mostrarClientes} />
      <div className="[&_h2]:text-balance">
        <Cierre cierre={vibraciones.cierre} faq={service.faq ?? []} />
      </div>
    </ConDecision>
  );
}
