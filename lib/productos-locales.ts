import datos from "@/data/productos-hikmicro.json";
import type { Product, ProductDetail } from "@/types/product";

/**
 * Productos que viven en el sitio y no en el CMS.
 *
 * Son las cámaras HIKMICRO que DIAPSA vende pero nadie ha dado de alta en
 * el CMS: las termográficas de mano (series B, M, G y SP) y, desde
 * 2026-12-21, la cámara acústica AI76 y las termográficas fijas. Los datos están en
 * data/productos-hikmicro.json, sacados de las fichas oficiales y, si no hay
 * ficha en PDF (datasheet vacío), de la lista oficial 2026Q1; las fotos
 * en public/images/productos/hikmicro/ y las fichas en PDF en
 * public/fichas/hikmicro/.
 *
 * Aquí se convierten a la misma forma que devuelve el CMS (Product para
 * los listados, ProductDetail para la ficha), para que el catálogo, la
 * ficha, el formulario de cotización y el sitemap los traten igual. Si un
 * día se dan de alta en el CMS, basta con borrar el JSON y este archivo.
 */

export const CATEGORIA_TERMOGRAFIA = { id: 0, slug: "camaras-termograficas", name: "Cámaras termográficas" };
/** Misma categoría que las HERTZINNO del CMS (mismo slug), para que salgan juntas. */
export const CATEGORIA_ACUSTICAS = { id: 0, slug: "camaras-acusticas", name: "Cámaras acústicas" };
export const CATEGORIA_FIJAS = { id: 0, slug: "camaras-termicas-fijas", name: "Cámaras térmicas fijas" };

/**
 * La categoría sale de la serie: así el JSON conserva la misma forma en
 * todos los productos. Lo que no esté aquí es cámara termográfica de mano.
 */
const CATEGORIA_POR_SERIE: Record<string, typeof CATEGORIA_TERMOGRAFIA> = {
  "Serie AI": CATEGORIA_ACUSTICAS,
  "Serie QF": CATEGORIA_FIJAS,
  "Serie TD": CATEGORIA_FIJAS,
  "Serie QD": CATEGORIA_FIJAS,
};
const categoriaDe = (p: { serie: string }) => CATEGORIA_POR_SERIE[p.serie] ?? CATEGORIA_TERMOGRAFIA;

/** Categorías que solo existen en el sitio: su página manda al catálogo filtrado. */
export const esCategoriaLocal = (slug: string) => slug === CATEGORIA_TERMOGRAFIA.slug || slug === CATEGORIA_FIJAS.slug;

/** Para quién es la asesoría, según lo que se vende (texto de la ficha para buscadores). */
const ESPECIALISTAS: Record<string, string> = {
  [CATEGORIA_ACUSTICAS.slug]: "especialistas en ultrasonido e imagen acústica",
  [CATEGORIA_FIJAS.slug]: "especialistas en termografía y monitoreo continuo",
};
const MARCA = { id: 0, slug: "hikmicro", name: "HIKMICRO" };

type Local = (typeof datos.productos)[number];

/**
 * Familias: modelos con el mismo cuerpo y la misma foto, que cambian en
 * resolución, enfoque o temperatura. Emiliano pidió (2026-09-28) que no
 * aparezcan tarjetas iguales, así que el catálogo muestra una tarjeta por
 * familia con sus versiones, y cada versión conserva su ficha.
 */
const FAMILIAS: { id: string; nombre: string; modelos: string[] }[] = [
  { id: "serie-b", nombre: "Serie B", modelos: ["B01S", "B10S", "B11S", "B20S", "B21LS"] },
  { id: "m11", nombre: "M11 y M11W", modelos: ["M11", "M11W"] },
  { id: "m20", nombre: "M20 y M20W", modelos: ["M20", "M20W"] },
  { id: "g41", nombre: "G41 y G41H", modelos: ["G41", "G41H"] },
  { id: "g61", nombre: "G61 y G61H", modelos: ["G61", "G61H"] },
  { id: "sp40", nombre: "SP40 y SP40H", modelos: ["SP40", "SP40H"] },
  { id: "sp60", nombre: "SP60 y SP60H", modelos: ["SP60", "SP60H"] },
];

function familiaDe(modelo: string) {
  const f = FAMILIAS.find((x) => x.modelos.includes(modelo));
  return f ? { id: f.id, nombre: f.nombre } : { id: modelo.toLowerCase(), nombre: modelo };
}

/**
 * Promoción (Emiliano, 2026-09-28): en la compra de una cámara HIKMICRO
 * M30 o superior se incluye un curso de termografía gratis. Entran M30,
 * M31, M60 y todas las series G y SP; no entran la Serie B, M10, M11 ni M20.
 * Para terminar la promoción, vaciar esta lista.
 */
const CON_CURSO = ["M30", "M31", "M60", "G31", "G41", "G41H", "G61", "G61H", "SP40", "SP40H", "SP60", "SP60H", "SP120H"];
export const incluyeCurso = (modelo: string) => CON_CURSO.includes(modelo);

/** Datos extra que usa el catálogo para filtrar, ordenar y agrupar. */
export type Extra = {
  serie?: string;
  pixeles?: number;
  temp_max?: number;
  familia?: string;
  familia_nombre?: string;
  curso_gratis?: boolean;
};
export type ProductoCatalogo = Product & Extra;

/** Las versiones de la familia de un modelo, en orden (para la ficha). */
export function versionesLocales(slug: string) {
  const p = datos.productos.find((x) => x.slug === slug);
  if (!p) return [];
  const fam = familiaDe(p.model).id;
  const familia = datos.productos.filter((x) => familiaDe(x.model).id === fam);
  // Un modelo sin hermanos no tiene versiones que comparar (y la acústica y
  // la fija no traen los datos de abajo, que son de cámara de mano).
  if (familia.length < 2) return [];
  // Solo se muestran los datos que cambian entre versiones (y la resolución siempre)
  const DATOS = ["Resolución infrarroja", "Rango de temperatura", "Enfoque", "Cámara visual", "Wi-Fi"];
  const valor = (x: Local, et: string) => x.specifications.flatMap((g) => g.items).find((s) => s.label === et)!;
  const cambian = DATOS.filter((et, i) => i === 0 || new Set(familia.map((x) => valor(x, et).value)).size > 1);
  return familia.map((x) => ({
    slug: x.slug,
    model: x.model,
    datos: cambian.map((et) => {
      const s = valor(x, et);
      if (et === "Resolución infrarroja") return `${s.value} px`;
      if (et === "Cámara visual") return s.value === "No" ? "Sin cámara visual" : `Cámara visual de ${s.value}`;
      if (et === "Wi-Fi") return s.value === "No" ? "Sin Wi-Fi" : "Con Wi-Fi";
      if (et === "Enfoque") return `Enfoque: ${s.value.toLowerCase()}`;
      return s.value;
    }),
  }));
}

function aResumen(p: Local): ProductoCatalogo {
  return {
    id: p.id as unknown as number,
    slug: p.slug,
    model: p.model,
    name: p.name,
    short_description: p.short_description,
    availability_status: "available",
    featured: false,
    is_new: false,
    main_image: p.image,
    category: categoriaDe(p),
    brand: MARCA,
    featured_specs: p.specifications
      .flatMap((g) => g.items)
      .filter((s) => s.featured)
      .map((s) => ({ label: s.label, value: s.value, unit: s.unit })),
    serie: p.serie,
    // 0 en el JSON quiere decir "no aplica" (la cámara acústica no mide temperatura)
    pixeles: p.pixeles || undefined,
    temp_max: p.temp_max || undefined,
    familia: familiaDe(p.model).id,
    familia_nombre: familiaDe(p.model).nombre,
    curso_gratis: incluyeCurso(p.model),
  };
}

export function productosLocales(): ProductoCatalogo[] {
  return datos.productos.map(aResumen);
}

/**
 * Las cámaras térmicas de la portada, elegidas a mano: solo una por cada forma
 * de cámara. Con una tarjeta por familia salían ocho pistolas negras casi
 * iguales y parecían la misma (Emiliano, 2026-12-22). Las de cuerpo parecido van
 * separadas entre sí; los demás modelos siguen en el catálogo. "titulo" es para
 * las que representan a su serie completa.
 */
const PORTADA: { modelo: string; titulo?: string; detalle: string }[] = [
  // Fijas
  { modelo: "QF310", detalle: "384 × 288 px, hasta 650 °C" },
  { modelo: "TD2H67H1", detalle: "Con enfriamiento, para ambientes de hasta 200 °C" },
  { modelo: "TD2A37T y TD2A67T", detalle: "Enfoca sola, hasta 640 × 512 px" },
  { modelo: "TD2C68E", detalle: "Para componentes pequeños, 640 × 512 px" },
  { modelo: "QF610", detalle: "640 × 512 px, hasta 650 °C" },
  { modelo: "TD2A67H1 y TD2A67H2", detalle: "640 × 512 px, hasta 1800 °C" },
  { modelo: "QD610", detalle: "±1 °C entre 0 y 150 °C, 640 × 512 px" },
  // De mano
  { modelo: "SP60", titulo: "Serie SP", detalle: "De 480 × 360 a 1280 × 1024 px" },
  { modelo: "BX20", detalle: "ATEX e IECEx, zonas 2 y 22" },
  { modelo: "Pocket2", detalle: "Cabe en la bolsa, 256 × 192 px" },
  { modelo: "G61", titulo: "Serie G", detalle: "De 384 × 288 a 640 × 480 px" },
  { modelo: "Mini3", detalle: "Para Android por USB-C, 384 × 288 px" },
  { modelo: "B20S", titulo: "Serie B", detalle: "Sin enfocar, hasta 256 × 192 px" },
];

/** Para el bloque de equipos de la portada: las de PORTADA y lo que no es cámara térmica (la acústica). */
export function productosLocalesPortada(): (ProductoCatalogo & { detalle?: string })[] {
  const todos = productosLocales();
  const termicas = PORTADA.map(({ modelo, titulo, detalle }) => {
    const p = todos.find((x) => x.model === modelo);
    if (!p) throw new Error(`La portada pide la cámara ${modelo} y no está en data/productos-hikmicro.json`);
    return { ...p, model: titulo ?? p.model, detalle };
  });
  return [...termicas, ...todos.filter((p) => p.category?.slug === CATEGORIA_ACUSTICAS.slug)];
}

export function productoLocal(slug: string): ProductDetail | null {
  const p = datos.productos.find((x) => x.slug === slug);
  if (!p) return null;
  // Relacionados: una versión de cada otra familia de la misma serie (o de las fijas)
  const fam = familiaDe(p.model).id;
  const vistas = new Set([fam]);
  // Se empieza por los que siguen a este, para que ninguna fija se quede sin salir.
  const i = datos.productos.indexOf(p);
  const cercanos = [...datos.productos.slice(i + 1), ...datos.productos.slice(0, i)]
    .filter((x) => {
      const f = familiaDe(x.model).id;
      // Las fijas son pocas por serie: se relacionan entre todas.
      const cerca = categoriaDe(p) === CATEGORIA_FIJAS ? categoriaDe(x) === CATEGORIA_FIJAS : x.serie === p.serie;
      if (!cerca || vistas.has(f)) return false;
      vistas.add(f);
      return true;
    })
    .slice(0, 4);
  // Las de serie única (Pocket2, Mini3) se relacionan con las de mano de la portada.
  const hermanos = cercanos.length > 0
    ? cercanos
    : PORTADA.flatMap(({ modelo }) => datos.productos.filter((x) => x.model === modelo && x !== p && categoriaDe(x) === categoriaDe(p))).slice(0, 4);
  return {
    id: p.id as unknown as number,
    slug: p.slug,
    model: p.model,
    name: `${p.name} HIKMICRO ${p.model}`,
    short_description: p.short_description,
    description: p.description,
    availability_status: "available",
    featured: false,
    is_new: false,
    category: categoriaDe(p),
    subcategory: null,
    brand: MARCA,
    series: { id: 0, slug: p.serie.toLowerCase().replace(/\s+/g, "-"), name: p.serie },
    images: [{ id: 0, url: p.image, alt: `${p.name} HIKMICRO ${p.model}`, type: "main" }],
    specifications: p.specifications,
    documents: !p.datasheet ? [] : [{ id: 0, type: "datasheet", name: `Ficha técnica ${p.model} (inglés)`, url: p.datasheet, language: "en" }],
    related_products: hermanos.map((h) => ({
      id: h.id as unknown as number,
      slug: h.slug,
      model: h.model,
      name: h.name,
      short_description: h.short_description,
      main_image: h.image,
      category: categoriaDe(h),
      brand: MARCA,
    })),
    seo: {
      title: `${p.name} HIKMICRO ${p.model}`,
      description: `${p.short_description} Cotízala con DIAPSA, con asesoría y capacitación de ${ESPECIALISTAS[categoriaDe(p).slug] ?? "especialistas en termografía"}.`,
    },
  };
}
