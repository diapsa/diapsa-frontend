import type { Metadata } from "next";
import Link from "next/link";
import Hero from "@/components/organisms/Hero";
import InicioIndustrias from "@/components/organisms/InicioIndustrias";
import InicioBloques from "@/components/organisms/InicioBloques";
import { ClientesTira } from "@/components/organisms/Clients";
import GaleriaCampo from "@/components/organisms/GaleriaCampo";
import InicioMapa from "@/components/organisms/InicioMapa";
import InicioBlog from "@/components/organisms/InicioBlog";
import ContactForm from "@/components/organisms/ContactForm";
import AvisoCurso from "@/components/organisms/AvisoCurso";
import InicioResultados from "@/components/organisms/InicioResultados";
import { enlaceContacto } from "@/lib/contacto-opciones";
import DescargaRecurso from "@/components/organisms/DescargaRecurso";
import galeriaMonitoreo from "@/data/monitoreo-condicion-galeria.json";
import { getBlogs, getFeaturedSuccessCases } from "@/lib/api/posts";
import { getProducts } from "@/lib/api/products";
import { getCourses } from "@/lib/api/courses";
import { productosLocalesPortada } from "@/lib/productos-locales";
import { leadMagnetsDe } from "@/lib/lead-magnets";

// Se regenera cada hora: productos, casos y blog vienen del CMS.
export const revalidate = 3600;

const OG_IMAGE = "/images/og-images/og-image.jpg";

export const metadata: Metadata = {
  title: { absolute: "Mantenimiento predictivo industrial en México | DIAPSA" },
  description:
    "Medimos tus equipos en operación con vibraciones, termografía, ultrasonido y aceite, y te decimos qué intervenir, cuándo y por qué. Diagnóstico sin costo.",
  keywords: [
    "mantenimiento predictivo México",
    "mantenimiento predictivo Sudamérica",
    "mantenimiento predictivo",
    "monitoreo de condición",
    "servicios de mantenimiento",
    "termografía infrarroja industrial",
    "análisis de vibraciones",
    "ultrasonido industrial",
    "diagnóstico de maquinaria",
    "confiabilidad de equipos",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Grupo DIAPSA | Mantenimiento Predictivo Industrial",
    description:
      "Mantenimiento predictivo, monitoreo de condición y servicios de mantenimiento industrial para México y Sudamérica.",
    url: "/",
    type: "website",
    locale: "es_MX",
    siteName: "Grupo DIAPSA",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Grupo DIAPSA - Mantenimiento Predictivo Industrial",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@grupodiapsa",
    creator: "@grupodiapsa",
    title: "Grupo DIAPSA | Mantenimiento Predictivo Industrial",
    description:
      "Mantenimiento predictivo, monitoreo de condición y servicios de mantenimiento industrial para Mexico y Sudamérica.",
    images: [OG_IMAGE],
  },
};

// Portada rehecha con el plan de septiembre (docs/designs/plan-home-2026-09.md)
// y recortada el 2026-11-15. Clarity de noviembre: la gente baja en promedio
// al 24 % de la página y solo el 8 % de su tiempo ahí es activo ("la abren y
// no la leen"). Eran quince franjas; quedan diez, con lo que vende primero:
// hero con clientes, resultados, servicios, cursos y equipos, industrias,
// mapa de países, fotos de campo, guías, el
// formulario y la línea de cobertura.
// Salen de la portada (los componentes siguen en el repo) las que repetían
// otra franja: InicioGas (ya es la diapositiva 3 del hero y una tarjeta de
// "Más servicios"), LoQueRecibes (vive en monitoreo de condición; cargaba
// una segunda escena 3D y cambiaba de alto cada 8 s), QuienesSomos (sus
// tres datos ya están en el hero, en el bloque de servicios y en el texto
// de las fotos de campo, y su carrusel repetía las fotos de campo),
// InicioPresencia (un segundo formulario antes del formulario final; sus
// tres cifras no llevan caso ni fuente a la vista, y los casos ya dan cifras
// medidas) e InicioDiplomado (el diplomado ya está
// en el hero y en el bloque de cursos).
// Tampoco va Reveal: escondía cada franja hasta que su borde entraba en
// pantalla y la mostraba con 0.7 s de fundido; en un desplazamiento rápido
// se veían huecos en blanco justo donde se esperaba leer.
export default async function Home() {
  // El CMS no debe poder tumbar la home: si alguna llamada falla, la página
  // carga igual y solo se omite la sección que dependía de esos datos.
  const [cases, blogs, productos, nombresCursos] = await Promise.all([
    getFeaturedSuccessCases().catch((error) => {
      console.error("[home] No se pudieron cargar los casos de éxito:", error);
      return [];
    }),
    getBlogs({ limit: 6 }).catch((error) => {
      console.error("[home] No se pudieron cargar las entradas de blog:", error);
      return [];
    }),
    getProducts({ per_page: 50 })
      .then((r) => r.data ?? [])
      .catch((error) => {
        console.error("[home] No se pudieron cargar los productos:", error);
        return [];
      }),
    // El nombre de cada curso en el CMS: el formulario de cursos de la portada
    // lo anota tal cual, que es como el CMS sabe qué temario mandar. Si falla,
    // el formulario usa el nombre del sitio y el contacto entra igual.
    getCourses({ per_page: 50 })
      .then((r): Record<string, string> => Object.fromEntries((r.data ?? []).map((c) => [c.slug, c.name])))
      .catch((error) => {
        console.error("[home] No se pudieron cargar los nombres de los cursos:", error);
        return {} as Record<string, string>;
      }),
  ]);

  return (
    <main>
      {/* El Hero queda fuera de Reveal a propósito: animar lo que ya está
          visible al cargar retrasa la primera impresión y penaliza el LCP. */}
      <Hero hrefMedicion={enlaceContacto("servicios", "Análisis de Vibraciones Mecánicas")} logos={<ClientesTira />} />
      {/* Ficha de esquina con el próximo curso abierto. Sale cuando el
          visitante ya bajó del hero, para no tapar sus pestañas. */}
      <AvisoCurso />

      {/* La prueba, pegada al hero (2026-12-21): las cifras de los casos
          destacados. Es la única franja de resultados de la portada. */}
      {cases.length > 0 && <InicioResultados casos={cases} />}

      {/* Aquí iba "cómo empezar" (InicioContacto). Se quitó el 2026-12-21 a
          petición de Emiliano: WhatsApp y la medición sin costo ya son los
          botones del hero, y las tarjetas que quedaban no se sostenían. */}

      {/* Servicios, cursos y equipos */}
      {/* A los equipos del CMS se suman los HIKMICRO, que viven en el sitio
          (Emiliano, 2026-12-21): las cámaras termográficas de mano, una
          tarjeta por familia, la térmica fija y la acústica. Las térmicas
          abren el bloque (el orden está en lib/bloques-inicio.ts). */}
      <InicioBloques
        nombresCursos={nombresCursos}
        productos={[...productos, ...productosLocalesPortada()]}
      />

      {/* El calendario de cursos, por correo, justo después del bloque de
          cursos (data/lead-magnets.json; se apaga ahí mismo). */}
      {leadMagnetsDe("/").map((r) => (
        <DescargaRecurso key={r.slug} id={r.slug} recurso={r} tono="oscuro" />
      ))}

      {/* Las industrias, con enlace a la página de cada una */}
      <InicioIndustrias />

      {/* Aquí iba el visor grande de casos (CasosDestacados). Se quitó el
          2026-12-23 a petición de Emiliano: repetía los casos y las cifras
          de la franja de resultados que va bajo el hero. En su lugar vuelve
          el mapa de países, ya sin formulario ni cifras propias. */}
      <InicioMapa />

      {/* Fotos reales de campo */}
      <GaleriaCampo
        sinPie
        prioridad={false}
        fotos={galeriaMonitoreo}
        texto="Somos un despacho de ingeniería dedicado al monitoreo de condición, con base en Saltillo y servicio en todo México y Sudamérica. Estas son mediciones reales de nuestros analistas, sin fotos de banco de imágenes."
      />

      {blogs.length > 0 && <InicioBlog entradas={blogs} />}

      <section id="contacto">
        <ContactForm />
      </section>

      {/* Cobertura regional, en corto. El enlace a análisis de vibraciones
          no es decorativo: es la consulta sin marca que más nos busca en
          Google y la home es la página con más autoridad del sitio. */}
      <section className="bg-gray-50 px-6 py-10">
        <p className="mx-auto max-w-4xl text-justify text-sm leading-relaxed text-tertiary sm:text-center">
          Grupo DIAPSA brinda servicios de mantenimiento industrial, monitoreo de condición,{" "}
          <Link
            href="/servicios/monitoreo-condicion/vibraciones-mecanicas"
            className="font-semibold text-primary underline decoration-secondary decoration-2 underline-offset-4 transition-colors hover:text-secondary"
          >
            análisis de vibraciones
          </Link>
          , diagnóstico de maquinaria y confiabilidad de activos a plantas en México y toda Sudamérica.
        </p>
      </section>
    </main>
  );
}
