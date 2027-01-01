import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/sensores-vibracion.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoSensores from "@/components/organisms/sensores/CuerpoSensores";
import { metadataServicio, OG_CONTINUO } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "sensores">>;
const RUTA = "/servicios/monitoreo-continuo/sensores-vibracion";

export const metadata = metadataServicio(service, RUTA, OG_CONTINUO);

export default function SensoresVibracionPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoSensores service={service} sensores={service.sensores} />}
        />
    );
}
