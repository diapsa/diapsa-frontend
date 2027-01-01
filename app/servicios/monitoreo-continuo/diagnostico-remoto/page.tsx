import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/diagnostico-remoto.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoRemoto from "@/components/organisms/remoto/CuerpoRemoto";
import Formulario from "@/components/organisms/remoto/Formulario";
import { metadataServicio, OG_REMOTO } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "remoto">>;
const RUTA = "/servicios/monitoreo-continuo/diagnostico-remoto";

export const metadata = metadataServicio(service, RUTA, OG_REMOTO);

export default function DiagnosticoRemotoPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoRemoto service={service} remoto={service.remoto} />}
            formulario={<Formulario cta={service.cta} opciones={service.remoto.oferta.tienes.opciones} />}
        />
    );
}
