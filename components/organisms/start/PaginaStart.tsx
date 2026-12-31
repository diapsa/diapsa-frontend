import datos from "@/data/diapsa-start.json";
import JsonLd, { createBreadcrumbSchema, createFaqSchema, createServiceSchema } from "@/components/atoms/JsonLd";
import GuiasRelacionadas from "@/components/organisms/GuiasRelacionadas";
import { getArticulosPorServicio } from "@/lib/recursos";
import CuerpoStart from "./CuerpoStart";
import Formulario from "./Formulario";

export const RUTA = "/servicios/diapsa-start";

/** DIAPSA START. Todo el texto vive en data/diapsa-start.json. */
export default function PaginaStart() {
  const { migas, servicio, seoDescription, faq, guias } = datos;
  /* las tres que siguen a esta historia, en su orden */
  const articulos = getArticulosPorServicio(RUTA)
    .filter((a) => guias.includes(a.slug))
    .sort((a, b) => guias.indexOf(a.slug) - guias.indexOf(b.slug));
  return (
    <main>
      <JsonLd data={createServiceSchema({ ...servicio, description: seoDescription, image: datos.apertura.foto.src })} />
      <JsonLd
        data={createBreadcrumbSchema([
          { name: migas[0], url: "/" },
          { name: migas[1], url: "/servicios" },
          { name: migas[2], url: RUTA },
        ])}
      />
      <JsonLd data={createFaqSchema(faq)} />
      <CuerpoStart />
      <section id="contacto">
        <Formulario />
      </section>
      <GuiasRelacionadas articulos={articulos} />
    </main>
  );
}
