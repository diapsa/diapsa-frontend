import type { ServiceUltrasonido, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Carrusel from "../termografia/Carrusel";
import Clientes from "../termografia/Clientes";
import Apertura from "./Apertura";
import Lista from "./Lista";
import QueTePreocupa from "./QueTePreocupa";

/** Sin JavaScript no hay controles: la franja sale ya sin ruido, las cuatro respuestas se leen seguidas y la lista queda en "Hoy". Las fotos se deslizan con su barra. */
const SIN_JS = ".us-js{display:none!important}.us-oculto{display:inline!important}.us-senales{display:grid!important}.us-gris{transform:scaleY(.045)!important}.tm-tira{scrollbar-width:auto!important}";

/**
 * CuerpoUltrasonido
 * Análisis de Ultrasonido contado desde lo que la planta ya avisa y el ruido
 * tapa: quien lee quita el ruido, busca la suya con el detector y se queda con
 * qué repara primero, cuándo deja de engrasar y qué tablero entra a la próxima
 * libranza. Los niveles son ilustrativos.
 */
export default function CuerpoUltrasonido({ service, ultrasonido }: { service: Servicio; ultrasonido: ServiceUltrasonido }) {
  const { juego, lista } = ultrasonido;
  const notas = { aire: juego.aire.nota, rodamiento: juego.rodamiento.motores[0].nota, tablero: juego.tablero.nota };
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura service={service} apertura={ultrasonido.apertura} notas={notas} />
      <QueTePreocupa juego={juego} />
      <Lista lista={lista}>{service.mostrarClientes && <Clientes titulo={lista.clientes} />}</Lista>
      <Carrusel carrusel={ultrasonido.carrusel} />
      <div data-despeja className="[&_h2]:text-balance">
        <Cierre cierre={ultrasonido.cierre} faq={service.faq ?? []} />
      </div>
    </>
  );
}
