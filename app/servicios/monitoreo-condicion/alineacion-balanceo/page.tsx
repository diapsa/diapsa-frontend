import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/alineacion-balanceo.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoBalanceo from "@/components/organisms/balanceo/CuerpoBalanceo";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "balanceo">>;
const RUTA = "/servicios/monitoreo-condicion/alineacion-balanceo";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function AlineacionBalanceoPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoBalanceo service={service} balanceo={service.balanceo} />}
        />
    );
}
