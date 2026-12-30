import type { ServiceArcoElectrico, Servicio } from "@/types/servicio";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Carrusel from "../termografia/Carrusel";
import Apertura from "./Apertura";
import { claveEscena, type Escenas } from "./claves";
import ConQueSeAbre from "./ConQueSeAbre";
import Escena from "./Escena";
import Estudio from "./Estudio";
import Etiqueta from "./Etiqueta";

/** Sin JavaScript no hay controles: las siete respuestas y los cinco renglones se leen completos, cada uno con su nombre. Las fotos se deslizan con su barra. */
const SIN_JS =
  ".ar-js,.en-js,.ar-pie.ar-vacio{display:none!important}.tm-tira{scrollbar-width:auto!important}.ar-marco,.ar-caso,.ar-lectura{display:block!important;visibility:visible!important}.ar-escena{max-width:36rem;margin-inline:auto}.ar-hoja{align-items:start!important}.ar-respuestas,.ar-lecturas{display:grid!important;grid-template:none/minmax(0,1fr)!important;gap:1.75rem;margin-top:1.5rem}.ar-lecturas{margin-top:0}.ar-caso,.ar-lectura{grid-area:auto!important}.ar-caso dl{border:0!important;padding:1rem 0!important}.ar-pie{display:block!important;min-height:0!important;padding:.75rem 1rem!important;border:0!important}.ar-cual{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;white-space:normal!important;overflow:visible!important;margin:0 0 .5rem!important;font-size:1.5rem;font-weight:800}@media(min-width:64rem){.ar-respuestas,.ar-lecturas{grid-template:none/repeat(2,minmax(0,1fr))!important}}";

/**
 * CuerpoArco
 * Estudio de Arco Eléctrico contado desde el problema de quien va a abrir un
 * tablero y no sabe con qué: toca uno y ve cómo se viste quien lo abre, desde
 * dónde y cómo bajarle la energía; aprende a leer la etiqueta, y se queda con
 * qué hacer con cada tablero y qué contestar cuando le pregunten.
 * Los datos de los tableros son ilustrativos.
 */
export default function CuerpoArco({ service, arco }: { service: Servicio; arco: ServiceArcoElectrico }) {
  const { tableros } = arco;
  /* se dibujan en el servidor; en el navegador solo se escoge cuál se ve */
  const escenas: Escenas = {};
  for (const { id, voltaje, normal, rapida } of tableros.lista) {
    const comun = { tablero: id, voltaje, textos: tableros, className: "h-auto w-full" };
    escenas[claveEscena(id, false)] = <Escena {...comun} estado={normal} />;
    if (rapida) escenas[claveEscena(id, true)] = <Escena {...comun} estado={rapida} antes={normal} />;
  }
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura service={service} apertura={arco.apertura} />
      <ConQueSeAbre tableros={tableros} escenas={escenas} />
      <Etiqueta etiqueta={arco.etiqueta} />
      <Estudio estudio={arco.estudio} mostrarClientes={service.mostrarClientes} />
      <Carrusel carrusel={arco.carrusel} />
      <div data-despeja className="[&_h2]:text-balance">
        <Cierre cierre={arco.cierre} faq={service.faq ?? []} />
      </div>
    </>
  );
}
