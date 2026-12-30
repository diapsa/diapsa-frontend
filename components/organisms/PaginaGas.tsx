import datos from "@/data/deteccion-gas.json";
import JsonLd, { createBreadcrumbSchema, createFaqSchema, createServiceSchema } from "@/components/atoms/JsonLd";
import CuerpoGas from "@/components/organisms/gas/CuerpoGas";
import Formulario from "@/components/organisms/gas/Formulario";
import GuiasRelacionadas from "@/components/organisms/GuiasRelacionadas";
import { getArticulosPorServicio } from "@/lib/recursos";

const RUTA = "/servicios/deteccion-gas";

/**
 * PaginaGas
 * Detección de fugas de gas. No usa la plantilla de los demás servicios porque
 * su formulario pregunta el área y el PPCIEM; el cuerpo vive en
 * components/organisms/gas y todo el texto en data/deteccion-gas.json.
 */
export default function PaginaGas() {
  const { seo, migas, faq } = datos;
  return (
    <main>
      <JsonLd data={createServiceSchema({ ...seo.servicio, image: "/images/og-images/og-image-gas.jpg" })} />
      <JsonLd
        data={createBreadcrumbSchema([
          { name: migas[0], url: "/" },
          { name: migas[1], url: "/servicios" },
          { name: seo.servicio.name, url: RUTA },
        ])}
      />
      <JsonLd data={createFaqSchema(faq)} />
      <CuerpoGas />
      <section id="contacto">
        <Formulario />
      </section>
      <GuiasRelacionadas articulos={getArticulosPorServicio(RUTA)} />
    </main>
  );
}
