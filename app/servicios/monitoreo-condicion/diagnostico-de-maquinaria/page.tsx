import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/diagnostico-de-maquinaria.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoIntegral from "@/components/organisms/integral/CuerpoIntegral";
import Formulario from "@/components/organisms/integral/Formulario";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "integral">>;
const RUTA = "/servicios/monitoreo-condicion/diagnostico-de-maquinaria";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function DiagnosticoDeMaquinariaPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoIntegral service={service} integral={service.integral} />}
            formulario={<Formulario cta={service.cta} formulario={service.integral.formulario} />}
        />
    );
}
