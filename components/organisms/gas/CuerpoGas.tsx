import datos from "@/data/deteccion-gas.json";
import type { FaqItem } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Clientes from "../termografia/Clientes";
import Apertura from "./Apertura";
import { corre } from "./Camara";
import Cerradas from "./Cerradas";
import Huele from "./Huele";
import { Surtido } from "./Instalacion";
import Juego from "./Juego";
import Maneras from "./Maneras";
import { PLANO, type Acomodo } from "./medidas";
import SinJs from "./SinJs";
import Toca from "./Toca";

/** Sin JavaScript la cámara se queda sobre la brida, con su nube a la vista. */
const quieta = (["ancho", "alto"] as Acomodo[])
  .map((a) => {
    const { caja, dibujo } = corre(a, PLANO[a].fugas.brida.mira);
    return `[data-camara=${a}]{transform:${caja}!important}[data-camara=${a}] [data-dibujo]{transform:${dibujo}!important}`;
  })
  .join("");

/**
 * CuerpoGas
 * Detección de fugas de gas contada desde el gas que se va sin que nadie sepa
 * por dónde: quien lee pasa la cámara y encuentra las fugas, compara las dos
 * maneras de hallarlas, ve que reparada no es cerrada y elige lo suyo para
 * saber qué le toca. Los ejemplos son ilustrativos.
 */
export default function CuerpoGas() {
  return (
    <>
      <noscript>
        <style>{`.fg-js,.en-js,[data-franja]{display:none!important}${quieta}`}</style>
      </noscript>
      <DespejaEsquina />
      <Surtido />
      <Apertura />
      <Huele />
      <Juego />
      <Maneras />
      <Cerradas />
      <Toca clientes={<Clientes titulo={datos.toca.clientes} />}>
        <SinJs />
      </Toca>
      <div data-despeja>
        <Cierre cierre={datos.cierre} faq={datos.faq as FaqItem[]} />
      </div>
    </>
  );
}
