import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/analisis-de-ultrasonido.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoUltrasonido from "@/components/organisms/ultrasonido/CuerpoUltrasonido";
import Formulario from "@/components/organisms/ultrasonido/Formulario";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "ultrasonido">>;
const RUTA = "/servicios/monitoreo-condicion/analisis-de-ultrasonido";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function AnalisisDeUltrasonidoPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoUltrasonido service={service} ultrasonido={service.ultrasonido} />}
            formulario={<Formulario cta={service.cta} formulario={service.ultrasonido.formulario} />}
        />
    );
}
