import type { ServiceGases, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Clientes from "../termografia/Clientes";
import Apertura from "./Apertura";
import Aviso from "./Aviso";
import Calendario from "./Calendario";
import Cual from "./Cual";
import Fotos from "./Fotos";
import { CualSinJs, MesesSinJs } from "./SinJs";
import { Surtido } from "./Tanque";

/**
 * CuerpoGases
 * Gases Disueltos en Línea contado desde el hueco entre dos muestras: quien lee
 * pasa los meses y ve adentro del tanque lo que la muestra de julio ya no le
 * dice; luego, el aviso que le llegaría y si el suyo necesita un monitor o le
 * basta la muestra. Los valores del ejemplo son ilustrativos.
 */
export default function CuerpoGases({ service, gases }: { service: Servicio; gases: ServiceGases }) {
  const { cual } = gases;
  return (
    <>
      <noscript>
        <style>{".gs-js{display:none!important}"}</style>
      </noscript>
      <DespejaEsquina />
      <Surtido />
      <Apertura service={service} gases={gases} />
      <Calendario calendario={gases.calendario}>
        <MesesSinJs calendario={gases.calendario} />
      </Calendario>
      <Aviso aviso={gases.aviso} />
      <Cual cual={cual} sinJs={<CualSinJs cual={cual} />}>
        {service.mostrarClientes && <Clientes titulo={cual.clientes} />}
      </Cual>
      <Fotos fotos={gases.fotos} />
      <div data-despeja>
        <Cierre cierre={gases.cierre} faq={service.faq ?? []} />
      </div>
    </>
  );
}
