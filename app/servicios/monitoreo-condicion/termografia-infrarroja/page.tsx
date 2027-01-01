import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/termografia-infrarroja.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoTermografia from "@/components/organisms/termografia/CuerpoTermografia";
import Formulario from "@/components/organisms/termografia/Formulario";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "termo">>;
const RUTA = "/servicios/monitoreo-condicion/termografia-infrarroja";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function TermografiaInfrarrojaPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoTermografia service={service} termo={service.termo} />}
            formulario={<Formulario cta={service.cta} formulario={service.termo.formulario} />}
        />
    );
}
