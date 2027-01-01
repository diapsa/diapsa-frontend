import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/analisis-de-aceite.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoAceite from "@/components/organisms/aceite/CuerpoAceite";
import Formulario from "@/components/organisms/aceite/Formulario";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "aceite">>;
const RUTA = "/servicios/monitoreo-condicion/analisis-de-aceite";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function AnalisisDeAceitePage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoAceite service={service} aceite={service.aceite} />}
            formulario={<Formulario cta={service.cta} formulario={service.aceite.formulario} />}
        />
    );
}
