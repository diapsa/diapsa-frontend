import datos from "@/data/seguridad-de-ductos.json";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Ahora from "./Ahora";
import { Apertura } from "./apertura/Apertura";
import { Aviso } from "./aviso/Aviso";
import { AvisoSinJs } from "./aviso/SinJs";
import { Caso } from "./caso/Caso";
import { CasoSinJs } from "./caso/SinJs";
import { Estacion } from "./estacion/Estacion";
import { EstacionSinJs } from "./estacion/SinJs";
import { Plan } from "./plan/Plan";
import { PlanSinJs } from "./plan/SinJs";
import { TrazoSinJs } from "./trazo/SinJs";
import { Trazo } from "./trazo/Trazo";

/**
 * CuerpoDuctos
 * Qué puede parar un ducto, de la estación al último poste: un equipo chico,
 * una excavadora o una fuga. Todo pasa en un mismo ducto de ejemplo, salvo el
 * caso real, y lo que se agrega con un botón se junta en un plan que llega
 * escrito al formulario (memoria.ts). Cada apartado vive en su carpeta con sus
 * textos; lo que va en su <noscript> se le pasa como hijo.
 */
export default function CuerpoDuctos() {
  return (
    <>
      <noscript>
        <style>{".sd-js{display:none!important}"}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura />
      <Ahora />
      <Estacion>
        <EstacionSinJs />
      </Estacion>
      <Caso>
        <CasoSinJs />
      </Caso>
      <Trazo>
        <TrazoSinJs />
      </Trazo>
      <Aviso>
        <AvisoSinJs />
      </Aviso>
      <Plan>
        <PlanSinJs />
      </Plan>
      <div data-despeja className="[&_h2>span]:inline-block">
        <Cierre cierre={datos.cierre} faq={datos.faq} />
      </div>
    </>
  );
}
