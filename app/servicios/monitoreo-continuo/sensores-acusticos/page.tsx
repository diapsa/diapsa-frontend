import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/sensores-acusticos.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoAcusticos from "@/components/organisms/acusticos/CuerpoAcusticos";
import Formulario from "@/components/organisms/acusticos/Formulario";
import { metadataServicio, OG_CONTINUO } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "acusticos">>;
const RUTA = "/servicios/monitoreo-continuo/sensores-acusticos";

export const metadata = metadataServicio(service, RUTA, OG_CONTINUO);

export default function SensoresAcusticosPage() {
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoAcusticos service={service} acusticos={service.acusticos} />}
            formulario={<Formulario cta={service.cta} formulario={service.acusticos.formulario} />}
        />
    );
}
