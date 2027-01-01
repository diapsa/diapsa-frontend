import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/camaras-termicas.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoTermicas from "@/components/organisms/termicas/CuerpoTermicas";
import { metadataServicio, OG_CONTINUO } from "@/lib/metadata-servicio";

const datosServicio = datos as unknown as Servicio & Required<Pick<Servicio, "camaras">>;

// Las preguntas de la cámara sobre riel solo entran si ese dato existe,
// para que la lista y los datos estructurados digan lo mismo.
function conPreguntasDelRiel(s: typeof datosServicio): typeof datosServicio {
    const riel = s.camaras.riel;
    if (!riel || !s.faq) return s;
    const [primera, ...demas] = riel.preguntas;
    return { ...s, faq: [...s.faq.slice(0, 3), primera, ...s.faq.slice(3), ...demas] };
}

const service = conPreguntasDelRiel(datosServicio);
const RUTA = "/servicios/monitoreo-continuo/camaras-termicas";

export const metadata = metadataServicio(service, RUTA, OG_CONTINUO);

export default function CamarasTermicasPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoTermicas service={service} camaras={service.camaras} />}
        />
    );
}
