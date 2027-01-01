import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/termografia-con-drones.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoDron from "@/components/organisms/dron/CuerpoDron";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "dron">>;
const RUTA = "/servicios/monitoreo-condicion/termografia-con-drones";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function TermografiaConDronesPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoDron service={service} dron={service.dron} />}
        />
    );
}
