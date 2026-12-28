import type { ServiceTermo, Servicio } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Cierre from "../sensores/Cierre";
import DespejaEsquina from "../sensores/DespejaEsquina";
import Apertura from "./Apertura";
import { Barra } from "./camara";
import ConCarga from "./ConCarga";
import QueRecibes from "./QueRecibes";
import NoEsElRojo from "./NoEsElRojo";
import Rastro from "./rastro";
import SigueElRastro from "./SigueElRastro";
import TuEquipo from "./TuEquipo";

/** Sin JavaScript no hay controles: todas las fichas se leen, la foto trae media cámara y el dibujo, el rastro completo. */
const SIN_JS = [
  ".en-js{display:none!important}",
  ".tm-todo{display:block!important;visibility:visible!important;grid-area:auto!important;margin-bottom:1.5rem}",
  ".tm-elige{display:block!important}.tm-elige>figure{max-width:36rem}.tm-fichas{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));gap:0 2.5rem;margin-top:1.5rem}",
  ".tm-ventana{--corte:inset(0 0 0 52%)!important}",
  '#tm-rastro [data-parada="1"]{opacity:0!important}#tm-rastro [data-parada="3"],#tm-rastro [data-tramo] path{opacity:1!important;stroke-dashoffset:0!important}',
].join("");

/**
 * CuerpoTermografia
 * Termografía Infrarroja contada con una sola idea: el rojo no es la falla, se
 * encuentra comparando con el gemelo y siguiendo el rastro. Quien lee hace de
 * termógrafo en cada apartado. El anillo naranja es la pieza rara; el blanco a
 * rayas, su gemelo.
 */
export default function CuerpoTermografia({ service, termo }: { service: Servicio; termo: ServiceTermo }) {
  const { rastro } = termo;
  return (
    <>
      <noscript>
        <style>{SIN_JS}</style>
      </noscript>
      <DespejaEsquina />
      <Apertura service={service} apertura={termo.apertura} />
      <Barra id="tm-f1" acostada className="h-2.5 w-full" />

      <section id="rastro" className="w-full scroll-mt-16 bg-white py-9 text-primary lg:py-9 [&_h2]:text-balance" aria-labelledby="tm-rastro-t">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <Titulo id="tm-rastro-t" titulo={rastro.titulo} resalte={rastro.resalte} />
          <p className="mt-2 text-lg leading-snug text-gray-700 lg:text-xl">{rastro.texto}</p>
          <SigueElRastro rastro={rastro}>
            <Rastro id="tm-r" este={rastro.este} gemelo={rastro.gemelo} titulo={rastro.alt} />
          </SigueElRastro>
        </div>
      </section>

      <NoEsElRojo escala={termo.escala} />
      <ConCarga carga={termo.carga} />
      <TuEquipo equipos={termo.equipos} />
      <QueRecibes informe={termo.informe} mostrarClientes={service.mostrarClientes} />
      <div data-despeja className="[&_h2]:text-balance">
        <Cierre cierre={termo.cierre} faq={service.faq ?? []} />
      </div>
      <Barra id="tm-f2" acostada className="h-2.5 w-full" />
    </>
  );
}
