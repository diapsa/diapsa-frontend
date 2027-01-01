import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/tierras-fisicas.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoTierras from "@/components/organisms/tierras/CuerpoTierras";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "tierras">>;
const RUTA = "/servicios/monitoreo-condicion/tierras-fisicas";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function TierrasFisicasPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoTierras service={service} tierras={service.tierras} />}
        />
    );
}
