import datos from "@/data/diapsa-start.json";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Anio from "./Anio";
import Apertura from "./apertura/Apertura";
import CasoReal from "./CasoReal";
import Formacion from "./formacion/Formacion";
import Mesa from "./programa/Mesa";
import Relevo from "./programa/Relevo";
import { MesaSinJs, RelevoSinJs } from "./programa/SinJs";
import SinJs from "./SinJs";

/**
 * CuerpoStart
 * DIAPSA START contado desde el equipo que se compró y nadie usa: por dónde
 * empieza cada planta, quién hace qué a lo largo del año, cómo aprende la
 * gente, las hojas que se quedan sobre la mesa y un caso real. Todo pasa en
 * una misma planta de ejemplo y sus números cuadran entre apartados.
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
      <Relevo>
        <RelevoSinJs />
      </Relevo>
      <Formacion />
      <Mesa>
        <MesaSinJs />
      </Mesa>
      <CasoReal />
      <div data-despeja>
        <Cierre cierre={datos.cierre} faq={datos.faq} />
      </div>
    </>
  );
}
