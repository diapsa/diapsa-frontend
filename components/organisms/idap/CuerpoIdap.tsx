import type { FaqItem } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import { TEXTOS } from "./datos";
import Informe from "./Informe";
import Llenado from "./Llenado";
import Preguntas from "./Preguntas";
import SinJs from "./SinJs";

/**
 * CuerpoIdap
 * IDAP contado desde el informe que se lee una vez y se pierde: quien lee toca
 * una de las cuatro preguntas del lunes y la pantalla se la contesta con la
 * misma bomba de principio a fin; luego ve quién la llena y pide un informe de
 * ejemplo. Los datos de la pantalla son ilustrativos.
 */
export default function CuerpoIdap() {
  return (
    <>
      <noscript>
        <style>{".id-js{display:none!important}"}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura />
      <Preguntas>
        <SinJs />
      </Preguntas>
      <Llenado />
      <Informe />
      <div data-despeja className="[&_h2>span]:inline-block">
        <Cierre cierre={TEXTOS.cierre} faq={TEXTOS.faq as FaqItem[]} />
      </div>
    </>
  );
}
