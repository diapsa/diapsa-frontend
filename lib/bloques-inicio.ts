import type { ApartadoBloque, TarjetaBloque } from "@/components/organisms/CarruselBloque";
import servicios from "@/data/servicios.json";
import menuCursos from "@/data/menu-cursos.json";
import { diaMes, fechaConNivel, galeriaDe, proximosGrupos } from "@/lib/cursos";
import type { Product } from "@/types/product";

/**
 * Los datos de los bloques con carrusel de la portada y de monitoreo de
 * condición: servicios, cursos y productos, cada uno con sus apartados.
 *
 * Nombres y descripciones salen del menú (data/servicios.json y
 * data/menu-cursos.json), para que el desplegable y las tarjetas digan lo
 * mismo. Las fotos de servicio salen de la imagen principal de cada página;
 * las de cursos, de las galerías reales de cada técnica.
 */

type EntradaMenu = { label: string; href: string; descripcion?: string; icono?: string };

// La imagen principal de cada servicio, por el final de su ruta.
const FOTOS: Record<string, string> = {
  "vibraciones-mecanicas": "/images/gallery/campo/vibracion-analista-motor.webp",
  "alineacion-balanceo": "/images/servicios/alineacion-balanceo/campo-analista-tablet.webp",
  "termografia-infrarroja": "/images/servicios/termografia-infrarroja/termograma-subestacion.jpg",
  // Faltaba, y la tarjeta salía en blanco en la portada (2026-12-18).
  "termografia-con-drones": "/images/servicios/termografia-con-drones/dron-parque-solar.webp",
  "calidad-de-energia": "/images/servicios/estudios-electricos/campo-transformador-seco.webp",
  "diagnostico-de-maquinaria": "/images/servicios/medicion-bomba-planta.webp",
  "analisis-de-ultrasonido": "/images/servicios/analisis-de-ultrasonido/acustica-en-planta.webp",
  "analisis-de-aceite": "/images/servicios/analisis-de-aceite/muestreo-motor-azul.webp",
  "tierras-fisicas": "/images/servicios/tierras-fisicas/registro-abierto.webp",
  "arco-electrico": "/images/servicios/analisis-de-aceite/dga-gabinete.webp",
  "camaras-termicas": "/images/servicios/termografia-infrarroja/campo-02.webp",
  "sensores-vibracion": "/images/servicios/sensores-vibracion/sensor-motor.webp",
  "sensores-acusticos": "/images/servicios/sensores-acusticos/campo-08.webp",
  "dga-en-linea": "/images/servicios/analisis-de-aceite/dga-transformador.webp",
  "diagnostico-remoto": "/images/gallery/campo/vibracion-aplicando-recomendaciones.webp",
  "diapsa-start": "/images/diapsa-start/medicion-tableros.webp",
  idap: "/images/idap/capturas/inspeccion-vibraciones.jpg",
  "deteccion-gas": "/images/deteccion-gas/campo/inspeccion-planta.webp",
  "diagnostico-situacional": "/images/diagnostico-situacional/levantamiento-campo-tarjeta.webp",
};

// Tarjetas cuya imagen es generada, no una foto nuestra: llevan su propio alt
// y el rótulo "Imagen ilustrativa".
const ILUSTRADAS: Record<string, string> = {
  "termografia-con-drones": "Ilustración de un dron con cámara térmica sobre un parque solar",
};

const slugDe = (href: string) => href.split("/").filter(Boolean).pop() ?? href;

function tarjeta(e: EntradaMenu): TarjetaBloque {
  const foto = FOTOS[slugDe(e.href)];
  const ilustracion = ILUSTRADAS[slugDe(e.href)];
  return {
    titulo: e.label,
    texto: e.descripcion,
    href: e.href,
    imagen: foto ? { src: foto, alt: ilustracion ?? `${e.label}: trabajo de DIAPSA en campo` } : undefined,
    rotulo: ilustracion ? "Imagen ilustrativa" : undefined,
  };
}

const [condicion, continuo, ...sueltos] = servicios as (EntradaMenu & { children?: EntradaMenu[] })[];
const hijosCondicion = condicion.children ?? [];
const porSlug = (slug: string) => hijosCondicion.find((s) => slugDe(s.href) === slug) as EntradaMenu;

// Resumen general y tres ideas clave de cada apartado (texto de la portada).
const INFO: Record<string, { descripcion: string; puntos: string[] }> = {
  condicion: {
    descripcion:
      `Rutas periódicas en las que nuestros analistas miden tus equipos con ellos en operación. Son ${hijosCondicion.length} servicios para maquinaria rotativa y sistemas eléctricos, y cada hallazgo llega con su severidad y la recomendación de qué hacer.`,
    puntos: ["Medición sin detener la producción", "Informe por ruta e historial en IDAP", "Analistas certificados Categoría 3"],
  },
  continuo: {
    descripcion:
      "Sensores y cámaras fijas que vigilan tus equipos críticos las 24 horas y avisan en cuanto la condición cambia. Para los activos que no pueden esperar a la siguiente ruta.",
    puntos: ["Aviso en cuanto algo cambia", "Los datos llegan a IDAP", "Instalación y puesta en marcha incluidas"],
  },
  mas: {
    descripcion:
      "Lo que completa el programa: arrancar el monitoreo desde cero con DIAPSA START, la plataforma IDAP, la detección de fugas de gas para la ASEA y el diagnóstico situacional de toda la planta.",
    puntos: ["Arranque paso a paso", "Cumplimiento del PPCIEM", "Una referencia del estado de tus activos"],
  },
  "Vibraciones mecánicas": {
    descripcion:
      "De la primera ruta a la certificación: formación técnica para aprender a medir y administrar espectros, taller para resolver casos reales y certificación ISO 18436-2 en Categorías I y II.",
    puntos: ["Práctica con equipos instalados", "Instructores que trabajan en campo", "Certificación ISO 18436-2"],
  },
  "Termografía infrarroja": {
    descripcion:
      "Inspección con cámara infrarroja en sistemas eléctricos y mecánicos, de la formación a la certificación ISO 18436-7, y un curso especial para inspeccionar plantas fotovoltaicas.",
    puntos: ["Práctica con imágenes reales", "Certificación ISO 18436-7", "Fotovoltaica conforme a IEC TS 62446-3"],
  },
  "Ultrasonido pasivo": {
    descripcion:
      "Detectar por sonido fugas de aire, gas y vapor, rodamientos dañados y descargas eléctricas: formación, taller y certificación para especialistas y analistas.",
    puntos: ["Fugas de aire, gas y vapor", "Subestaciones, tableros y transformadores", "Rodamientos antes de que fallen"],
  },
  "Confiabilidad y gestión": {
    descripcion:
      "Para quien dirige el programa: el diplomado en confiabilidad operativa, criticidad y frecuencia de inspección, mantenimiento proactivo, informes técnicos y mantenimiento explicado para directivos.",
    puntos: ["Diplomado de 60 horas en vivo", "Criticidad y frecuencia de inspección", "Informes que llevan a una decisión"],
  },
};

const ICONOS_CURSOS: Record<string, string> = {
  "Vibraciones mecánicas": "vibraciones",
  "Termografía infrarroja": "termografia",
  "Ultrasonido pasivo": "ultrasonido",
  "Confiabilidad y gestión": "certificado",
};

/** Cursos de la portada con foto fija, en vez de la que les toca de la galería. */
const FOTOS_CURSOS: Record<string, { src: string; alt: string }> = {
  "talleres-de-aprendizaje-practico-de-termografia": {
    src: "/images/diagnostico-situacional/termografia-tablero.webp",
    alt: "Especialista revisando un tablero eléctrico con cámara termográfica",
  },
};

/** Los dos frentes de monitoreo de condición, para su propia página. */
export const APARTADOS_CONDICION: ApartadoBloque[] = [
  {
    id: "rotativa",
    nombre: "Maquinaria rotativa",
    icono: "vibraciones",
    tarjetas: ["vibraciones-mecanicas", "alineacion-balanceo", "analisis-de-ultrasonido", "analisis-de-aceite", "diagnostico-de-maquinaria"].map(
      (s) => tarjeta(porSlug(s)),
    ),
  },
  {
    id: "electricos",
    nombre: "Sistemas eléctricos",
    icono: "electricos",
    tarjetas: ["termografia-infrarroja", "termografia-con-drones", "calidad-de-energia", "tierras-fisicas", "arco-electrico"].map((s) => tarjeta(porSlug(s))),
  },
];

/** Cuántos servicios hay en los dos frentes: se cuenta, no se escribe a mano. */
export const TOTAL_CONDICION = APARTADOS_CONDICION.reduce((n, a) => n + a.tarjetas.length, 0);

/** El bloque de servicios de la portada. */
export const APARTADOS_SERVICIOS: ApartadoBloque[] = [
  { id: "condicion", nombre: condicion.label, href: condicion.href, icono: "diagnostico", ...INFO.condicion, tarjetas: hijosCondicion.map(tarjeta) },
  { id: "continuo", nombre: continuo.label, href: continuo.href, icono: "camaras", ...INFO.continuo, tarjetas: (continuo.children ?? []).map(tarjeta) },
  { id: "mas", nombre: "Más servicios", href: "/servicios", icono: "start", ...INFO.mas, tarjetas: sueltos.map(tarjeta) },
];

/** El bloque de cursos de la portada, un apartado por técnica. */
export const APARTADOS_CURSOS: ApartadoBloque[] = (menuCursos as { titulo: string; href?: string; items: EntradaMenu[] }[]).map(
  (col) => ({
    id: slugDe(col.titulo.toLowerCase().replace(/\s+/g, "-")),
    nombre: col.titulo,
    href: "/cursos#catalogo",
    icono: ICONOS_CURSOS[col.titulo],
    ...INFO[col.titulo],
    tarjetas: col.items.map((c, i) => {
      // Si el curso no tiene galería propia (el diplomado), usa las fotos
      // de los demás cursos de su columna.
      const propias = galeriaDe(slugDe(c.href));
      const fotos = propias.length ? propias : col.items.flatMap((o) => galeriaDe(slugDe(o.href)));
      const foto = fotos.length ? fotos[i % fotos.length] : undefined;
      return {
        titulo: c.label === "Formación técnica" || c.label === "Taller práctico" || c.label.startsWith("Certificación")
          ? `${c.label} en ${col.titulo.toLowerCase()}`
          : c.label,
        texto: c.descripcion,
        href: c.href,
        imagen: FOTOS_CURSOS[slugDe(c.href)] ?? foto,
      };
    }),
  }),
);

/** Un curso en el carrusel de la portada (components/organisms/InicioCursos). */
export type CursoPortada = {
  slug: string;
  titulo: string;
  tecnica: string;
  href: string;
  imagen?: { src: string; alt: string };
  /** Del próximo grupo, si lo hay: "25 al 28 de enero de 2027 (Categoría I)". */
  fecha?: string;
  dia?: string;
  mes?: string;
};

/**
 * Los cursos de la portada: primero los que tienen grupo por venir, del más
 * cercano al más lejano, y luego los demás en el orden del menú. Es una
 * función y no una constante porque las fechas dependen del día: se llama al
 * armar la página (que se rehace cada hora) y un grupo que ya pasó se cae solo.
 */
export function cursosPortada(): CursoPortada[] {
  const vistos = new Set<string>();
  const lista: { curso: CursoPortada; inicio?: string }[] = [];
  for (const a of APARTADOS_CURSOS) {
    for (const t of a.tarjetas) {
      const slug = slugDe(t.href);
      if (vistos.has(slug)) continue;
      vistos.add(slug);
      const g = proximosGrupos(slug)[0];
      lista.push({
        curso: { slug, titulo: t.titulo, tecnica: a.nombre, href: t.href, imagen: t.imagen, ...(g ? { fecha: fechaConNivel(g), ...diaMes(g) } : {}) },
        inicio: g?.inicio,
      });
    }
  }
  const conFecha = lista.filter((x) => x.inicio).sort((x, y) => x.inicio!.localeCompare(y.inicio!));
  return [...conFecha, ...lista.filter((x) => !x.inicio)].map((x) => x.curso);
}

// Las categorías que abren el bloque de equipos (Emiliano, 2026-12-22: primero
// las térmicas fijas y luego las de mano). Las demás siguen en el orden en que
// llegan del CMS.
const PRIMERO_EQUIPOS = ["camaras-termicas-fijas", "camaras-termograficas"];
const lugar = (id: string) => (PRIMERO_EQUIPOS.includes(id) ? PRIMERO_EQUIPOS.indexOf(id) : PRIMERO_EQUIPOS.length);

/** El bloque de productos, un apartado por categoría (del CMS y del sitio). */
export function apartadosProductos(productos: (Product & { detalle?: string })[], urlImagen: (ruta: string) => string): ApartadoBloque[] {
  const grupos = new Map<string, ApartadoBloque>();
  for (const p of productos) {
    const cat = p.category;
    const id = cat?.slug ?? "otros";
    if (!grupos.has(id))
      grupos.set(id, {
        id,
        nombre: cat?.name ?? "Otros",
        // Al catálogo filtrado, no a la página de categoría del CMS: ahí no
        // salen los equipos que viven en el sitio (HIKMICRO).
        href: `/productos?categoria=${id}`,
        icono: id.includes("acust") ? "acusticos" : id.includes("termograf") ? "termografia" : id.includes("termic") ? "camaras" : "sensores-vibracion",
        tarjetas: [],
      });
    grupos.get(id)!.tarjetas.push({
      titulo: [p.model, p.name].filter(Boolean).join(" · "),
      texto: [p.brand?.name, p.detalle].filter(Boolean).join(" · "),
      href: `/productos/${id}/${p.slug}`,
      imagen: p.main_image ? { src: urlImagen(p.main_image), alt: p.name } : undefined,
      contener: true,
    });
  }
  // sort es estable: dentro de cada lugar se conserva el orden de llegada
  return [...grupos.values()].sort((a, b) => lugar(a.id) - lugar(b.id));
}
