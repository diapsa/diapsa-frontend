import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/vibraciones-mecanicas.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoVibraciones from "@/components/organisms/vibraciones/CuerpoVibraciones";
import Formulario from "@/components/organisms/vibraciones/Formulario";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "vibraciones">>;
const RUTA = "/servicios/monitoreo-condicion/vibraciones-mecanicas";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function VibracionesMecanicasPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoVibraciones service={service} vibraciones={service.vibraciones} />}
            formulario={<Formulario cta={service.cta} formulario={service.vibraciones.formulario} />}
        />
    );
}
