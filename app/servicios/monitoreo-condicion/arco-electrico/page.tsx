import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/arco-electrico.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoArco from "@/components/organisms/arco/CuerpoArco";
import Formulario from "@/components/organisms/arco/Formulario";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "arcoElectrico">>;
const RUTA = "/servicios/monitoreo-condicion/arco-electrico";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function ArcoElectricoPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoArco service={service} arco={service.arcoElectrico} />}
            formulario={<Formulario cta={service.cta} formulario={service.arcoElectrico.formulario} />}
        />
    );
}
