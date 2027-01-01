import { leadMagnet } from "@/lib/lead-magnets";
import Hojas from "./informe/Informe";
import T from "./informe/textos.json";

/** El recurso se busca en el servidor: el catálogo completo no viaja al navegador. */
export default function Informe() {
  const recurso = leadMagnet(T.recurso);
  return recurso && <Hojas recurso={recurso} />;
}
