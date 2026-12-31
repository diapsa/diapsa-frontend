import type { FaqItem } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import { TEXTOS } from "./datos";
import Informe from "./Informe";
import Llenado from "./Llenado";
import Confiabilidad from "./plataforma/Confiabilidad";
import Plataforma from "./plataforma/Plataforma";
import { ConfiabilidadSinJs, PlataformaSinJs } from "./plataforma/SinJs";
import Preguntas from "./Preguntas";
import SinJs from "./SinJs";

/**
 * CuerpoIdap
 * Una sola planta de 40 equipos, de principio a fin: cuál va primero, qué pasó
 * con la bomba B, todo lo que queda guardado de ella y de los demás, y si el
 * mantenimiento va mejor. Después ve quién llena IDAP y hojea un informe. Los
 * datos de las pantallas son ilustrativos.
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
      <Plataforma>
        <PlataformaSinJs />
      </Plataforma>
      <Confiabilidad>
        <ConfiabilidadSinJs />
      </Confiabilidad>
      <Llenado />
      <Informe />
      <div data-despeja className="[&_h2>span]:inline-block">
        <Cierre cierre={TEXTOS.cierre} faq={TEXTOS.faq as FaqItem[]} />
      </div>
    </>
  );
}
