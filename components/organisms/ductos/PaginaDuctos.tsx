import datos from "@/data/seguridad-de-ductos.json";
import JsonLd, { createBreadcrumbSchema, createFaqSchema, createServiceSchema } from "@/components/atoms/JsonLd";
import { getArticulosPorServicio } from "@/lib/recursos";
import GuiasRelacionadas from "../GuiasRelacionadas";
import CuerpoDuctos from "./CuerpoDuctos";
import Formulario from "./Formulario";

export const RUTA = "/servicios/seguridad-de-ductos";
export const PORTADA = "/images/og-images/og-image-seguridad-de-ductos.jpg";

/**
 * PaginaDuctos
 * Seguridad de ductos. No usa la plantilla de los demás servicios: el cuerpo
 * vive en esta carpeta, con los textos de cada apartado. Lo de buscadores, las
 * preguntas y el formulario están en data/seguridad-de-ductos.json, fuera
 * de data/servicios para que ninguna ruta por slug arme una copia de la página.
 */
export default function PaginaDuctos() {
  const { seo, migas, faq } = datos;
  return (
    <main>
      <JsonLd data={createServiceSchema({ ...seo.servicio, image: PORTADA })} />
      <JsonLd
        data={createBreadcrumbSchema([
          { name: migas[0], url: "/" },
          { name: migas[1], url: "/servicios" },
          { name: seo.servicio.name, url: RUTA },
        ])}
      />
      <JsonLd data={createFaqSchema(faq)} />
      <CuerpoDuctos />
      <section id="contacto">
        <Formulario />
      </section>
      <GuiasRelacionadas articulos={getArticulosPorServicio(RUTA)} />
    </main>
  );
}
