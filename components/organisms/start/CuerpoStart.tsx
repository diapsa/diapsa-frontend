import datos from "@/data/diapsa-start.json";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Anio from "./Anio";
import Apertura from "./Apertura";
import CasoReal from "./CasoReal";
import Queda from "./Queda";
import SinJs from "./SinJs";

/**
 * CuerpoStart
 * DIAPSA START contado desde el equipo que se compró y nadie usa: quien lee
 * dice dónde se quedó, ve por dónde empieza y recorre su año sobre una planta
 * que se va llenando; luego, lo que se queda en ella y un caso real. Los
 * ejemplos son ilustrativos.
 */
export default function CuerpoStart() {
  return (
    <>
      <noscript>
        <style>{".st-js{display:none!important}"}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura />
      <Anio>
        <SinJs />
      </Anio>
      <Queda />
      <CasoReal />
      <div data-despeja>
        <Cierre cierre={datos.cierre} faq={datos.faq} />
      </div>
    </>
  );
}
