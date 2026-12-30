import JsonLd, { createBreadcrumbSchema, createFaqSchema, createServiceSchema } from "@/components/atoms/JsonLd";
import CuerpoIdap from "@/components/organisms/idap/CuerpoIdap";
import { TEXTOS } from "@/components/organisms/idap/datos";
import Formulario from "@/components/organisms/idap/Formulario";
import GuiasRelacionadas from "@/components/organisms/GuiasRelacionadas";
import { conPortadas } from "@/lib/recursos";

const RUTA = "/servicios/idap";

/**
 * PaginaIdap
 * IDAP, el software de mantenimiento predictivo de DIAPSA. El cuerpo vive en
 * components/organisms/idap y todo el texto en idap/textos.json.
 */
export default function PaginaIdap() {
  const { apertura, faq, guias, schema, seoDescription } = TEXTOS;
  return (
    <main>
      <JsonLd data={createServiceSchema({ ...schema, description: seoDescription })} />
      <JsonLd
        data={createBreadcrumbSchema([
          { name: apertura.migas[0], url: "/" },
          { name: apertura.migas[1], url: "/servicios" },
          { name: apertura.migas[2], url: RUTA },
        ])}
      />
      <JsonLd data={createFaqSchema(faq)} />
      <CuerpoIdap />
      <section id="contacto" className="relative">
        {/* los enlaces de antes siguen llegando al formulario */}
        <span id="demo-idap" aria-hidden="true" className="absolute top-0" />
        <span id="contacto-idap" aria-hidden="true" className="absolute top-0" />
        <Formulario />
      </section>
      <GuiasRelacionadas articulos={conPortadas(guias)} />
    </main>
  );
}
