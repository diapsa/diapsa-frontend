import type { ServiceVibraciones } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import { EscenaCasoArriba } from "./caso";
import Pruebas from "./Pruebas";

/** El motor de la apertura, visto desde arriba: ahí se ve lo que de frente no se notaba. De ese caso no hay medidas, así que no se pone ninguna. */
export default function Desenlace({ caso }: { caso: ServiceVibraciones["caso"] }) {
  return (
    <section id="caso" className="w-full scroll-mt-16 bg-primary py-10 text-white lg:py-8 [&_h2]:text-balance" aria-labelledby="vb-desenlace">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="vb-desenlace" titulo={caso.titulo} resalte={caso.resalte} claro />
        <Pruebas caso={caso}>
          <EscenaCasoArriba titulo={caso.alt} />
        </Pruebas>
      </div>
    </section>
  );
}
