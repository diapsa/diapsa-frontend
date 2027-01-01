import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/calidad-de-energia.json";
import PaginaServicio from "@/components/organisms/PaginaServicio";
import CuerpoEnergia from "@/components/organisms/energia/CuerpoEnergia";
import Formulario from "@/components/organisms/energia/Formulario";
import { metadataServicio, OG_CONDICION } from "@/lib/metadata-servicio";

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "energia">>;
const RUTA = "/servicios/monitoreo-condicion/calidad-de-energia";

export const metadata = metadataServicio(service, RUTA, OG_CONDICION);

export default function CalidadDeEnergiaPage() {
    // Al navegador viaja solo lo que usa el formulario, no todo el JSON.
    const { formulario, mensaje, plantas } = service.energia;
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoEnergia service={service} energia={service.energia} />}
            formulario={<Formulario cta={service.cta} energia={{ formulario, mensaje, plantas }} />}
        />
    );
}
