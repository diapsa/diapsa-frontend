import type { ServiceTierras, Servicio } from "@/types/servicio";
import Apertura from "./Apertura";
import Cuenta from "./Cuenta";
import Medicion from "./Medicion";
import Norma from "./Norma";
import { SurtidoPuntos } from "./puntos";
import { SurtidoRegistros } from "./registros";
import Resultado from "./Resultado";
import TuPunto from "./TuPunto";

/**
 * CuerpoTierras
 * Tierras Físicas contada como una sola historia, la del registro B: se ve
 * igual que el bueno, su camino a tierra se corta donde nadie lo ve, se mide,
 * la norma lo pide, aparece en rojo en el plano y se vuelve a medir. Al final,
 * quien lee cuenta los suyos.
 */
export default function CuerpoTierras({ service, tierras }: { service: Servicio; tierras: ServiceTierras }) {
  return (
    <>
      <SurtidoRegistros />
      <SurtidoPuntos />
      <Apertura service={service} apertura={tierras.apertura} />
      <TuPunto puntos={tierras.puntos} />
      <Medicion medicion={tierras.medicion} />
      <Norma norma={tierras.norma} plano={tierras.resultado} />
      <Resultado resultado={tierras.resultado} mostrarClientes={service.mostrarClientes} />
      <Cuenta cuenta={tierras.cuenta} faq={service.faq ?? []} />
    </>
  );
}
