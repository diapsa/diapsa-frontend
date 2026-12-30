/**
 * La planta interactiva: los nueve equipos de la maqueta, qué
 * servicios revisan cada uno, y la foto y la frase de cada cruce.
 *
 * Los cruces salen de lib/equipos-condicion.ts (que a su vez salen de la
 * cobertura de cada servicio). Las frases están tomadas de los beneficios de
 * cada página de servicio. Cada cruce lleva su propia foto de campo.
 */
import { EQUIPOS_CONDICION } from "@/lib/equipos-condicion";
import { SERVICIOS_CONDICION } from "@/lib/bloques-inicio";

export type FotoPlanta = { src: string; alt: string; /** Encuadre en vertical. */ pos?: string; rotulo?: string };
export type ServicioDeEquipo = { slug: string; nombre: string; href: string; icono?: string; frase: string; foto: FotoPlanta };
export type EquipoPlanta = { id: string; nombre: string; corto: string; /** Cómo se dice en "Cotizar para...". */ para: string; /** Más corto, para que quepa en el botón. */ boton?: string; servicios: ServicioDeEquipo[] };

const S = "/images/servicios";
const G = "/images/gallery/campo";
const C = "/images/cursos";

const FRASES: Record<string, string> = {
  "vibraciones-mecanicas": "Desbalance, desalineación, holgura o rodamiento: el espectro dice cuál.",
  "alineacion-balanceo": "Se corrige en la base del equipo, sin sacar el acople ni el rotor.",
  "analisis-de-ultrasonido": "La falla se oye antes de que el equipo vibre o caliente.",
  "analisis-de-aceite": "Los metales en el aceite avisan primero.",
  "diagnostico-de-maquinaria": "Varias técnicas en la misma visita y un solo diagnóstico.",
  "termografia-infrarroja": "El punto caliente aparece antes de que la conexión falle.",
  "termografia-con-drones": "Se inspecciona desde el aire y en operación, sin andamios.",
  "calidad-de-energia": "Armónicos, factor de potencia y desbalance, medidos en tu planta.",
  "tierras-fisicas": "Cada punto medido contra su límite, con la planta en operación.",
  "arco-electrico": "Energía incidente, fronteras y EPP de cada tablero, con su etiqueta.",
};

type Cruce = FotoPlanta & { frase?: string };

const CRUCES: Record<string, Record<string, Cruce>> = {
  bomba: {
    "vibraciones-mecanicas": { src: `${G}/vibracion-motor-bomba-ruta.webp`, alt: "Analista de DIAPSA midiendo la vibración de un motor azul en una estación de bombeo", pos: "38% 50%" },
    "alineacion-balanceo": { src: `${C}/alineacion/alineacion-06.webp`, alt: "Práctica de alineación láser en un motor con su bomba, en un curso de DIAPSA", pos: "42% 72%" },
    "analisis-de-ultrasonido": { src: `${S}/analisis-de-ultrasonido/campo-bomba-alimentacion.webp`, alt: "Analista escuchando con ultrasonido una bomba de alimentación", pos: "62% 50%" },
    "analisis-de-aceite": { src: `${S}/analisis-de-aceite/carrusel/aceite-en-la-cubeta.webp`, alt: "Analista de DIAPSA tomando una muestra de aceite", pos: "45% 50%" },
    "termografia-infrarroja": { src: `${S}/termografia-infrarroja/campo-47.webp`, alt: "Analista de DIAPSA revisando la base de un equipo con cámara térmica", pos: "82% 50%", frase: "Rodamientos y acoplamientos también avisan con calor." },
    "diagnostico-de-maquinaria": { src: `${S}/diagnostico-integral/campo-ruta-bombas.webp`, alt: "Dos analistas de DIAPSA midiendo en un cuarto de bombas", pos: "72% 50%" },
  },
  ventilador: {
    "vibraciones-mecanicas": { src: `${G}/vibracion-ventilador-torre.webp`, alt: "Analista de DIAPSA midiendo el motor del ventilador de una torre de enfriamiento", pos: "78% 50%" },
    "alineacion-balanceo": { src: `${G}/vibracion-aplicando-recomendaciones.webp`, alt: "Analista de DIAPSA con la cuadrilla que corrige el montaje de un motor", pos: "24% 50%" },
    "diagnostico-de-maquinaria": { src: `${S}/diagnostico-integral/campo-ventilador-motor.webp`, alt: "Analistas de DIAPSA revisando el motor y la transmisión de un ventilador" },
  },
  compresor: {
    "analisis-de-ultrasonido": { src: `${S}/analisis-de-ultrasonido/campo-compresor.webp`, alt: "Analista escuchando con ultrasonido un compresor en operación", pos: "88% 50%" },
    "vibraciones-mecanicas": { src: `${G}/vibracion-maquina-proceso.webp`, alt: "Analista de DIAPSA midiendo una máquina de proceso", pos: "82% 50%" },
    "alineacion-balanceo": { src: `${S}/alineacion-balanceo/campo-analista-tablet.webp`, alt: "Analista de DIAPSA con la pantalla del equipo de alineación láser", pos: "62% 50%" },
    "analisis-de-aceite": { src: `${S}/analisis-de-aceite/carrusel/entre-las-tuberias.webp`, alt: "Analista de DIAPSA tomando una muestra de aceite entre las válvulas del equipo", pos: "62% 50%" },
    "diagnostico-de-maquinaria": { src: `${S}/diagnostico-integral/campo-unidad-hidraulica.webp`, alt: "Dos analistas de DIAPSA revisando una unidad en operación", pos: "68% 50%" },
  },
  reductor: {
    "analisis-de-aceite": { src: `${S}/analisis-de-aceite/carrusel/al-pie-del-equipo.webp`, alt: "Analista de DIAPSA tomando una muestra de aceite en altura", pos: "40% 50%" },
    "vibraciones-mecanicas": { src: `${G}/vibracion-punto-medicion.webp`, alt: "Analista de DIAPSA tomando la lectura de un punto de medición", pos: "48% 50%" },
    "alineacion-balanceo": { src: `${S}/alineacion-balanceo/campo-analista-equipo.webp`, alt: "Analista alineando la transmisión de una caja de engranes", pos: "40% 50%" },
    "diagnostico-de-maquinaria": { src: `${S}/diagnostico-integral/campo-equipo-ruta.webp`, alt: "Analistas de DIAPSA revisando un equipo con transmisión", pos: "78% 50%" },
  },
  tableros: {
    "termografia-infrarroja": { src: `${S}/termografia-infrarroja/campo-09.webp`, alt: "Termógrafo de DIAPSA inspeccionando un tablero abierto", pos: "42% 50%" },
    "calidad-de-energia": { src: `${S}/estudios-electricos/campo-analista-tablero.webp`, alt: "Analista midiendo la calidad de energía en un tablero", pos: "6% 50%" },
    "arco-electrico": { src: `${S}/termografia-infrarroja/campo-05.webp`, alt: "Analista de DIAPSA con capucha de protección contra arco eléctrico", pos: "46% 50%" },
    "analisis-de-ultrasonido": { src: `${S}/analisis-de-ultrasonido/analista-con-audifonos.jpg`, alt: "Analista de DIAPSA con audífonos midiendo ultrasonido", pos: "38% 50%", frase: "El efecto corona se detecta con el tablero cerrado." },
  },
  subestacion: {
    "termografia-infrarroja": { src: `${S}/termografia-infrarroja/termograma-subestacion.jpg`, alt: "Termograma de una subestación con sus aisladores", pos: "18% 50%" },
    "termografia-con-drones": { src: `${S}/termografia-con-drones/dron-linea.webp`, alt: "Ilustración de un dron junto a los aisladores de una torre de transmisión", pos: "36% 50%", rotulo: "Imagen ilustrativa" },
    "analisis-de-ultrasonido": { src: `${S}/analisis-de-ultrasonido/campo-camara-acustica-subestacion.webp`, alt: "Analista de DIAPSA apuntando una cámara acústica a los equipos de una subestación", pos: "62% 50%", frase: "Descargas parciales y efecto corona, ubicados por su sonido." },
    "calidad-de-energia": { src: `${S}/estudios-electricos/campo-transformador-seco.webp`, alt: "Analista de DIAPSA midiendo junto a un transformador", pos: "72% 50%" },
    "tierras-fisicas": { src: `${S}/tierras-fisicas/ruta-registros.webp`, alt: "Analista de DIAPSA recorriendo los registros de la red de tierras", pos: "66% 50%" },
    "arco-electrico": { src: `${S}/termografia-infrarroja/campo-65.webp`, alt: "Analista tomando datos en un tablero abierto", pos: "34% 50%" },
    "analisis-de-aceite": { src: `${S}/dga-en-linea/tanque-de-aceite-del-transformador.webp`, alt: "Transformador de potencia con su tanque de aceite en lo alto", pos: "80% 50%", frase: "Gases disueltos con el transformador en carga, sin desenergizar." },
  },
  vapor: {
    "analisis-de-ultrasonido": { src: `${S}/analisis-de-ultrasonido/campo-tuberia-vapor.webp`, alt: "Analista de DIAPSA midiendo con ultrasonido una tubería aislada de vapor", pos: "52% 50%", frase: "Cada fuga ubicada y ordenada por su nivel, para reparar primero la que más suena." },
    "termografia-infrarroja": { src: `${S}/termografia-infrarroja/campo-35.webp`, alt: "Analista revisando con cámara térmica un equipo de proceso", pos: "30% 50%", frase: "Aislamiento dañado y trampas de vapor fugando, a la vista." },
  },
  solar: {
    "termografia-con-drones": { src: `${S}/termografia-con-drones/dron-parque-solar.webp`, alt: "Ilustración de un dron con cámara térmica sobre un parque solar", pos: "34% 50%", rotulo: "Imagen ilustrativa", frase: "Celdas y módulos calientes, ubicados desde el aire." },
  },
  tierras: {
    "tierras-fisicas": { src: `${S}/tierras-fisicas/registro-abierto.webp`, alt: "Analista de DIAPSA abriendo un registro de tierras", pos: "50% 50%" },
  },
};

/** De qué renglones de EQUIPOS_CONDICION sale cada equipo de la maqueta. */
const ORIGEN: { id: string; nombre: string; corto: string; para: string; boton?: string; de: string[] }[] = [
  { id: "bomba", nombre: "Motor y bomba", corto: "Motor y bomba", para: "mi motor y bomba", de: ["bombas", "motores"] },
  { id: "compresor", nombre: "Compresor", corto: "Compresor", para: "mi compresor", de: ["compresores"] },
  { id: "reductor", nombre: "Reductor", corto: "Reductor", para: "mi reductor", de: ["reductores"] },
  { id: "ventilador", nombre: "Ventilador", corto: "Ventilador", para: "mi ventilador", de: ["ventiladores"] },
  { id: "vapor", nombre: "Aire y vapor", corto: "Aire y vapor", para: "mis líneas de aire y vapor", boton: "aire y vapor", de: ["vapor"] },
  { id: "tableros", nombre: "Tableros", corto: "Tableros", para: "mis tableros", de: ["tableros"] },
  { id: "subestacion", nombre: "Subestación y transformador", corto: "Subestación", para: "mi subestación", de: ["subestaciones", "transformadores"] },
  { id: "solar", nombre: "Techo solar", corto: "Techo solar", para: "mi techo solar", de: ["solares"] },
  { id: "tierras", nombre: "Red de tierras", corto: "Tierras", para: "mi red de tierras", de: [] },
];

export const EQUIPOS_PLANTA: EquipoPlanta[] = ORIGEN.map(({ id, nombre, corto, para, boton, de }) => {
  const revisan = new Set(de.flatMap((d) => EQUIPOS_CONDICION.find((e) => e.id === d)?.servicios ?? []));
  if (id === "tierras") revisan.add("tierras-fisicas");
  const cruces = CRUCES[id];
  const servicios = Object.keys(cruces)
    .filter((slug) => revisan.has(slug))
    .flatMap((slug) => {
      const s = SERVICIOS_CONDICION.find((x) => x.slug === slug);
      if (!s) return [];
      const { frase, ...foto } = cruces[slug];
      return [{ slug, nombre: s.titulo, href: s.href, icono: s.icono, frase: frase ?? FRASES[slug], foto }];
    });
  return { id, nombre, corto, para, boton, servicios };
});

/**
 * Los diez servicios en franjas, con una foto que no se repite en la planta.
 * `foco`: qué parte de la foto (de 0 a 100, a lo ancho) queda al centro con la
 * franja cerrada.
 */
const FOTO_FRANJA: Record<string, FotoPlanta & { foco: number }> = {
  "vibraciones-mecanicas": { src: `${G}/vibracion-motor-vertical.webp`, alt: "Analista de DIAPSA midiendo la vibración de un motor vertical", pos: "62% 28%", foco: 62 },
  "alineacion-balanceo": { src: `${S}/alineacion-balanceo/campo-sensores-acople.webp`, alt: "Sensores láser montados a los dos lados de un acoplamiento", pos: "50% 38%", foco: 36 },
  "analisis-de-ultrasonido": { src: `${S}/analisis-de-ultrasonido/campo-valvulas.webp`, alt: "Analista de DIAPSA midiendo con ultrasonido entre las válvulas de una planta", pos: "48% 50%", foco: 46 },
  "analisis-de-aceite": { src: `${S}/analisis-de-aceite/carrusel/motor-vertical.webp`, alt: "Analista de DIAPSA tomando una muestra de aceite de un motor", pos: "60% 75%", foco: 66 },
  "diagnostico-de-maquinaria": { src: `${S}/diagnostico-integral/campo-bombas-medicion.webp`, alt: "Dos analistas de DIAPSA midiendo una línea de bombas", pos: "44% 50%", foco: 42 },
  "termografia-infrarroja": { src: `${S}/termografia-infrarroja/campo-06.webp`, alt: "Termógrafo de DIAPSA inspeccionando un tablero con cámara térmica", pos: "34% 50%", foco: 45 },
  "termografia-con-drones": { src: `${G}/dron-caldera-vertical.webp`, alt: "Especialista con el dron antes de revisar una caldera", pos: "50% 33%", foco: 78 },
  "calidad-de-energia": { src: `${S}/estudios-electricos/campo-motor-bomba.webp`, alt: "Analista midiendo en la caja de conexiones de una planta", pos: "62% 50%", foco: 66 },
  "tierras-fisicas": { src: `${S}/tierras-fisicas/medicion-registro.webp`, alt: "Analista de DIAPSA midiendo en un registro de tierras", pos: "50% 50%", foco: 50 },
  "arco-electrico": { src: `${S}/termografia-infrarroja/campo-63.webp`, alt: "Analista de DIAPSA con traje completo contra arco eléctrico", pos: "50% 50%", foco: 45 },
};

export const FRANJAS = SERVICIOS_CONDICION.map((s) => ({
  slug: s.slug,
  nombre: s.titulo,
  texto: s.texto ?? "",
  href: s.href,
  foto: FOTO_FRANJA[s.slug],
}));
