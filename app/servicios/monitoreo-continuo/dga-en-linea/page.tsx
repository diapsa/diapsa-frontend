import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/dga-en-linea.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoGases from "@/components/organisms/gases/CuerpoGases";
import Formulario from "@/components/organisms/gases/Formulario";
import { metadataServicio, OG_CONTINUO } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "gases">>;
const RUTA = "/servicios/monitoreo-continuo/dga-en-linea";

export const metadata = metadataServicio(service, RUTA, OG_CONTINUO);

export default function DgaEnLineaPage() {
    // Al navegador viaja solo lo que usa el formulario, no todo el JSON.
    const { formulario, cual } = service.gases;
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoGases service={service} gases={service.gases} />}
            formulario={<Formulario cta={service.cta} gases={{ formulario, urge: cual.urge }} />}
        />
    );
}
