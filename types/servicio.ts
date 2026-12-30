export interface Breadcrumb {
  label: string;
  link: string;
}

export interface ServiceHeader {
  title: string;
  subtitle: string;
  backgroundImage: string;
}

export interface FotoPunto {
  src: string;
  alt: string;
  /** "contener" para renders con fondo transparente; si falta, la imagen va a sangre. */
  ajuste?: "cubrir" | "contener";
  /** Fondo detrás de un render contenido: claro (degradado gris) u oscuro (azul marino). */
  fondo?: "claro" | "oscuro";
}

export interface ContentItem {
  id: string;
  title: string;
  content: string;
  /** Imagen que se muestra cuando este punto está seleccionado. */
  foto?: FotoPunto;
  /** Secuencia de fotos en carrusel en lugar de una sola foto (el paso a
      paso de un trabajo, como la alineación). Si viene, va antes que foto. */
  fotos?: FotoPunto[];
  /** Gráfico esquemático en lugar de foto, por clave: "paros". Tiene prioridad sobre foto. */
  grafico?: string;
  /** Escena 3D animada en lugar de foto: "vibracion-espectro" | "vibracion-semaforo".
      Tiene prioridad sobre grafico y foto; la foto queda de respaldo. */
  escena?: string;
}

export interface ServiceContent {
  title: string | null;
  subtitle: string | null;
  image: string | null;
  items: ContentItem[];
}

export interface RelatedProduct {
  name: string;
  description: string;
  image: string;
  link: string;
}

export interface RelatedProducts {
  title: string;
  subtitle: string;
  items: RelatedProduct[];
}

export interface FaqItem {
  question: string;
  answer: string;
  /** Para seguir leyendo, al final de la respuesta. */
  enlace?: { texto: string; href: string };
}

export interface GaleriaFoto {
  src: string;
  alt: string;
}

export interface ServiceInforme {
  /** Antetítulo de la ficha, ej. "Resumen de la ruta". */
  etiqueta: string;
  /** Encabezado, ej. "25 equipos evaluados". */
  titulo: string;
  /** Cuántos equipos salieron en cada nivel. La clave es la del semáforo. */
  resumen: { clave: string; etiqueta: string; total: number }[];
  /** Renglones de ejemplo, tal como salen en el informe. */
  filas: { equipo: string; componente: string; clave: string; estado: string; accion: string }[];
  nota: string;
}

export interface HojaInforme {
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  /** Datos del equipo, como el encabezado de la hoja. Sin identificar la planta. */
  datos: { etiqueta: string; valor: string }[];
  condicion: { clave: string; etiqueta: string };
  diagnostico: string;
  recomendaciones: string[];
  /** Encabezados de columna: una por muestra, en orden (aceite). */
  fechas?: string[];
  /** Un renglón por análisis, con tantos valores como fechas. `resaltar`
      marca por índice las celdas que el laboratorio señaló. */
  resultados?: { analisis: string; unidad?: string; limite: string; valores: string[]; resaltar?: number[] }[];
  /** La tabla de prioridades del reporte ejecutivo (tierras): nivel, qué
      puntos y qué hacer. `clave` es la del semáforo, para el color. */
  prioridades?: { nivel: string; clave: string; puntos: string; accion: string }[];
  /** Rótulos de cada bloque, si el servicio los nombra distinto. */
  etiquetas?: Partial<{
    condicion: string;
    diagnostico: string;
    recomendaciones: string;
    historial: string;
    prioridades: string;
  }>;
  evidencia?: GaleriaFoto[];
  nota: string;
}

export interface ResumenRuta {
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  cifras: { etiqueta: string; valor: string }[];
  /** Un renglón por estado, en el orden de la barra. `clave` del semáforo
      u "otro" para fuera de operación y no medido. */
  estados: { nombre: string; clave: string; total: number; texto: string }[];
  prioridades: string[];
  nota: string;
}

export interface ServiceEntregable {
  /** Hoja de informe dibujada en HTML (InformeMuestra) en lugar de las capturas. */
  muestra?: HojaMuestra;
  /** Antetítulo corto, ej. "El entregable". */
  etiqueta: string;
  titulo: string;
  descripcion: string;
  /** Qué trae el informe, un renglón por punto. Se muestra como lista. */
  contenido: string[];
  /** Imágenes de las páginas del informe, en orden. Se muestran dos.
      No aplican cuando el servicio entrega `resultado` en vez de informe. */
  paginas?: string[];
  altPaginas?: string;
  /** Cifra del sello flotante, ej. "3". */
  dato?: string;
  datoTexto?: string;
  /** Ficha del informe de una ruta: cuántos equipos salieron en cada nivel
      del semáforo y algunos renglones de ejemplo. Para los servicios que
      entregan una ruta completa en vez de una inspección suelta, y donde lo
      que hay que enseñar es cómo queda priorizada. Si viene, sustituye a la
      vitrina de páginas. */
  informe?: ServiceInforme;
  /** La hoja de un equipo tal como sale en el informe: condición,
      diagnóstico, recomendaciones, tabla de laboratorio y evidencia. Si
      viene, sustituye a las demás vitrinas. */
  hoja?: HojaInforme;
  /** La portada de una ruta: cifras, barra por estado y prioridades
      (diagnóstico integral). Si viene, sustituye a las demás vitrinas. */
  resumenRuta?: ResumenRuta;
  /** La alerta tal como llega al teléfono (sensores). Sustituye a las demás vitrinas. */
  alerta?: AlertaSensor;
  /** Dos o tres columnas de lo que se obtiene, ej. cumplimiento y seguridad. Sustituye a las demás vitrinas. */
  pilares?: { titulo: string; icono: "escudo" | "documento" | "ahorro" | "rayo"; items: string[] }[];
  /** Ficha con el antes y el después del equipo, para los servicios
      correctivos: ahí el entregable no es un informe de inspección sino la
      prueba de que el valor bajó. Si viene, sustituye a la vitrina de
      páginas. */
  resultado?: {
    etiqueta: string;
    equipo: string;
    estado: string;
    filas: { concepto: string; antes: string; despues: string }[];
    nota: string;
  };
  /** Captura de la misma inspección dentro de IDAP. Si existe, la vitrina
      ofrece las dos vistas, IDAP y PDF, y arranca en IDAP. */
  idap?: {
    src: string;
    alt: string;
    texto?: string;
    /** Tamaño natural de la captura, para que Next reserve el espacio. */
    ancho?: number;
    alto?: number;
    /** Encabezado del bloque. Si falta, "Así se ve la misma inspección en IDAP". */
    titulo?: string;
    /** Si viene, en lugar de la captura se muestra la recreación animada
        (EscenaIdap) abierta en esa disciplina. La captura queda de respaldo. */
    escena?: "term" | "vib" | "us";
    /** Fotografías térmicas reales para la pestaña de termografía de la escena. */
    imagenes?: { principal?: string; miniaturas?: string[]; visual?: string };
    /** Si viene, se muestra la inspección integral nueva (EscenaInspeccion, la
        de /servicios/idap) alternando el resumen y esta pestaña; tiene
        prioridad sobre `escena`. */
    inspeccion?: "termo" | "vib" | "ultra" | "aceite" | "elec";
  };
}

export interface ZonaSemaforo {
  /** bueno | observacion | precaucion | alarma */
  clave: string;
  etiqueta: string;
  /** Qué significa ese color y qué pasa cuando un equipo sale en él. */
  texto: string;
}

export interface ServicePorQue {
  /** El servicio ocurriendo: un analista tomando la muestra en campo. */
  foto: GaleriaFoto;
  /** Si es "sensores", en lugar de la foto va la escena "del sensor a tu
      teléfono"; la foto queda como imagen de espera. */
  escena?: "sensores" | "termicas" | "huella" | "dga" | "arco" | "calidad";
  pie?: string;
  /** Las tres preguntas que contesta una muestra, sin valores de
      laboratorio, y qué se hace si cada una sale mal. */
  preguntas: { pregunta: string; texto: string; siSaleMal?: string }[];
  /** Rótulo que va antes de `siSaleMal`; por omisión "Si sale mal". */
  rotuloSiSaleMal?: string;
  /** Sello destacado bajo la escena, ej. quién instala y analiza. */
  destacado?: { titulo: string; texto: string; insignia?: string };
  /** Cómo se toma la muestra, en fotos reales con una línea cada una. */
  comoSeHace?: { titulo: string; pasos: { foto: GaleriaFoto; texto: string }[] };
}


export interface ServiceTendencia {
  titulo: string;
  texto?: string;
  /** Qué equipo es, sin identificarlo, ej. "Chumacera de bomba de proceso". */
  equipo: string;
  /** Qué se grafica y en qué unidad. */
  medida: string;
  /** Muestras en orden cronológico. La clave es la del semáforo y es el
      color con el que el laboratorio calificó esa muestra. */
  muestras: { fecha: string; valor: number; codigo: string; clave: string }[];
  /** Índice de la primera muestra tomada después de la acción, y qué se hizo. */
  accion: { indice: number; texto: string };
  /** De dónde salen las cifras, para que se puedan auditar. */
  nota: string;
  /** Lo que costó atenderlo contra lo que habría costado la falla. Va dentro
      de la misma tarjeta: la serie sin el costo se queda en dato técnico. */
  estimado?: EstimadoFalla;
}

export interface ServiceSemaforo {
  titulo: string;
  subtitulo?: string;
  zonas: ZonaSemaforo[];
}

export interface ServiceTabla {
  titulo: string;
  subtitulo?: string;
  columnas: string[];
  /** Cada fila con tantas celdas como columnas. */
  filas: string[][];
  /** Clave del patrón espectral a dibujar en cada fila, en el mismo orden. */
  patrones?: string[];
  nota?: string;
}

export interface FlujoPaso {
  titulo: string;
  texto: string;
  /** Dibujo propio del paso (IlustracionPaso). Si los pasos lo traen, el
      flujo se pinta en tarjetas ilustradas en lugar de la línea de íconos. */
  ilustracion?: "revision" | "aviso" | "sitio" | "seguimiento" | "cierre";
}

export interface ServiceComparador {
  titulo: string;
  texto?: string;
  visual: GaleriaFoto;
  termica: GaleriaFoto;
  pie?: string;
}

export interface EstimadoFalla {
  titulo: string;
  texto?: string;
  /** Qué se está costeando, ej. "por equipo". Va en la línea de la diferencia. */
  unidad?: string;
  /** Dos escenarios, el mismo hallazgo atendido a tiempo y llevado a la falla,
      en ese orden. Sin `monto` en las partidas se comparan sin dinero, y
      `cierre` dice cómo queda el equipo, ej. "Equipo en marcha". */
  escenarios: { etiqueta: string; partidas: { texto: string; monto?: number }[]; cierre?: string }[];
  /** Cómo se nombra el escenario caro en la línea de cierre, ej. "dejar que
      falle". Si falta, se usa esa misma. */
  frase?: string;
  /** De dónde salen las cifras, para que el estimado se pueda discutir. */
  supuesto: string;
}

export interface ServiceMapaPuntos {
  /** Aviso visible en el encabezado de la muestra, ej. "Ejemplo con datos ilustrativos". */
  aviso?: string;
  etiqueta: string;
  titulo: string;
  texto: string;
  /** Un punto por cuadro, en el orden de la ruta. `valor` en ohms como texto,
      vacío si no se pudo medir. `clave`: cumple | observacion | falla. */
  puntos: { tipo: string; valor: string; clave: string; x?: number; y?: number }[];
  /** Zonas del plano esquemático, en porcentaje del marco. Si vienen, los
      puntos se dibujan encima con sus `x`, `y`; si no, en rejilla. */
  zonas?: { nombre: string; x: number; y: number; w: number; h: number }[];
  leyenda: { clave: string; texto: string }[];
  /** El punto que falló, explicado en una línea. */
  hallazgo?: { etiqueta: string; texto: string };
  nota: string;
}

export interface ServiceApartadoFotos {
  etiqueta: string;
  titulo: string;
  texto: string;
  /** Datos duros en fichas, ej. "Transformador de 1,000 kVA en carga". */
  datos?: string[];
  fotos: { src: string; alt: string; pie?: string }[];
  nota?: string;
}

export interface ServiceTecnicas {
  etiqueta: string;
  titulo: string;
  texto: string;
  items: {
    nombre: string;
    texto: string;
    equipos?: string;
    mide: string[];
    /** Se mide con la planta operando: va arriba, a lo ancho. */
    enOperacion?: boolean;
    /** Una línea para la tarjeta chica; si no viene, se usa `texto`. */
    resumen?: string;
    frecuencia?: string;
    entregable?: string;
    /** A la página de la disciplina, si existe. */
    enlace?: { href: string; texto: string };
    /** Esquema chico del problema (calidad de energía): armonicos, fp, desbalance, eventos. */
    grafico?: "armonicos" | "fp" | "desbalance" | "eventos";
    /** Qué provoca en la planta y cómo se corrige. Sustituyen a la lista de lo que se mide. */
    efecto?: string;
    correccion?: string;
    /** Un renglón del reporte, como ejemplo. `clave` es la del semáforo. */
    ejemplo?: { etiqueta: string; equipo: string; estado: string; clave: string; lineas: { k: string; v: string }[]; accion: string };
  }[];
  nota?: string;
  /** Rótulo del grupo de tarjetas chicas cuando hay una grande arriba. */
  segundoGrupo?: string;
}

export interface AlertaSensor {
  hora: string;
  origen: string;
  equipo: string;
  estado: { clave: "bueno" | "observacion" | "precaucion" | "alarma"; etiqueta: string };
  /** Valores relativos de la tendencia; el último es el que dispara la alerta. */
  tendencia: number[];
  que: string;
  acciones: string[];
  firma: string;
  /** Texto del círculo junto a la firma; por omisión "III". */
  insignia?: string;
  nota?: string;
}

export interface ServiceTendenciaIntervencion {
  etiqueta: string;
  titulo: string;
  texto: string;
  /** El punto que se grafica día por día. */
  punto: string;
  medida: string;
  eje: string;
  /** Estándar del punto (promedio de la línea base) y ancho de su banda, 0.2 = ±20 %. */
  base: number;
  banda: number;
  /** Un valor por día; `null` el día de la intervención, sin dato. */
  serie: { dia: string; valor: number | null }[];
  /** `etiqueta` es lo que se lee antes del texto; si falta, se usa `dia`. */
  intervencion: { dia: string; texto: string; etiqueta?: string };
  /** Medianas antes y después del punto graficado. */
  antes: number;
  despues: number;
  /** Todos los canales de la línea, antes y después, con el cambio en %. */
  canales: { nombre: string; antes: number; despues: number; cambio: number }[];
  /** Si viene, sustituye a la tabla de canales: tres resultados grandes. */
  resultados?: { cifra: string; texto: string; tono?: "bien" | "mal" }[];
  lectura: string;
  nota: string;
}


export interface ServiceTraduccion {
  etiqueta: string;
  titulo: string;
  texto: string;
  /** La visual propia del servicio. */
  tipo: "margen" | "reloj" | "escalera" | "calendario" | "tambores" | "etapas";
  cierre?: string;
  nota?: string;
}

export interface ServiceValor {
  etiqueta: string;
  titulo: string;
  texto: string;
  /** Título de cada columna: la falla sin aviso y con el sensor. */
  sin: string;
  con: string;
  /** Rótulo pequeño sobre cada columna; por omisión "Sin aviso" y "Con el sensor". */
  sinEtiqueta?: string;
  conEtiqueta?: string;
  /** Un renglón por concepto, con cómo se ve en cada columna. */
  filas: { concepto: string; sin: string; con: string }[];
  cierre: string;
}

export interface ServiceCobertura {
  etiqueta: string;
  titulo: string;
  /** Sin equipos, la sección muestra solo la norma y lo que encuentra. */
  equiposTitulo?: string;
  equipos?: string[];
  fallasTitulo?: string;
  /** Sin fallas ni equipos, la sección queda solo con la norma. */
  fallas?: string[];
  /** Fotos de los equipos donde aplica, con su crédito si no son propias. */
  fotos?: { nombre: string; src?: string; alt?: string; ilustracion?: string; credito?: string; fuente?: string }[];
  /** Cuando el servicio es obligatorio por norma: qué la exige y qué pide. */
  norma?: { etiqueta: string; titulo: string; texto: string; obligaciones: string[]; nota?: string };
}

export interface ServiceDiferencias {
  etiqueta: string;
  titulo: string;
  /** Pestañas con imagen, como el acordeón de puntos. */
  items: ContentItem[];
}

export interface ServiceCta {
  title: string;
  text: string;
  /** Mensaje prellenado para el enlace de WhatsApp. */
  whatsappMessage: string;
  /** Tres datos de contratación confirmados, ej. "Registro REPSE vigente". */
  datos?: string[];
}

export interface Servicio {
  id: string;
  slug: string;
  type: string;
  breadcrumbs: Breadcrumb[];
  header: ServiceHeader;
  content: ServiceContent;
  relatedProducts: RelatedProducts;
  /** Meta descripción para Google. Si falta, se usa header.subtitle
      (que también es el subtítulo visible del hero). */
  /** Título para Google si debe ser distinto del H1 (lleva la palabra clave principal). */
  seoTitle?: string;
  seoDescription?: string;
  /** Preguntas frecuentes. Si existen, la página las muestra y emite
      schema FAQPage (elegible para resultado enriquecido en Google). */
  faq?: FaqItem[];
  /** Llamado a la acción específico del servicio (banda tras el FAQ). */
  cta?: ServiceCta;
  /** Certificación a resaltar en la banda de cifras, ej. "Analistas Categoría III · ISO 18436-2". */
  certificacion?: string;
  /** Con qué colores sale calificado cada equipo y qué hacer en cada uno.
      Responde la pregunta que sigue al resultado: ¿y ahora qué hago? */
  semaforo?: ServiceSemaforo;
  /** La misma máquina muestra tras muestra, con la acción correctiva en
      medio: la prueba de que el programa funcionó (aceite). */
  tendencia?: ServiceTendencia;
  /** Sustituye al acordeón de puntos en la apertura: qué contesta una
      muestra y cómo se toma, con fotos reales (aceite). */
  porQue?: ServicePorQue;
  /** Fotos reales de campo; si existen, la página muestra la franja "DIAPSA en campo". */
  galeria?: GaleriaFoto[];
  /** Otro servicio que se compra junto con este. Va en las dos direcciones:
      si A apunta a B, B debe apuntar a A. */
  /** Una variante del servicio contada con fotos: otro equipo u otra
      técnica que no merece página propia pero sí verse (aceite: DGA). */
  apartadoFotos?: ServiceApartadoFotos;
  servicioRelacionado?: { href: string; etiqueta: string; titulo: string; texto: string; enlace: string };
  /** El informe que recibe el cliente: se enseña y se dice qué trae. */
  entregable?: ServiceEntregable;
  /** Diagramas a dibujar, por clave: "flujo-servicio". La curva P-F y los
      modos de falla viven en la guía del blog (types/guia.ts), no aquí. */
  diagramas?: string[];
  /** Textos de los cinco pasos del flujo, si el servicio los redacta a su
      manera. Los íconos se mantienen por posición. Si falta, se usan los
      de vibraciones. */
  flujo?: FlujoPaso[];
  /** Foto que acompaña a los puntos clave del servicio. */
  fotoPuntos?: GaleriaFoto;
  /** Si es verdadero, cierra con la pared de logotipos de clientes. */
  mostrarClientes?: boolean;
  /** Par visual y térmico de la misma escena (termografía). */
  comparador?: ServiceComparador;
  /** Diferenciador de tierras: todos los puntos de una ruta en una vista. */
  mapaPuntos?: ServiceMapaPuntos;
  /** Estudios eléctricos: las técnicas del programa, una tarjeta cada una,
      con un hallazgo de ejemplo. */
  tecnicas?: ServiceTecnicas;
  /** Sensores de vibración: un punto día por día con su estándar, la
      intervención y su efecto en toda la línea. */
  tendenciaIntervencion?: ServiceTendenciaIntervencion;
  /** "Qué nos hace diferentes": pestañas con imagen (monitoreo continuo). */
  diferencias?: ServiceDiferencias;
  /** Qué equipos se vigilan y qué fallas se detectan, en fichas. */
  cobertura?: ServiceCobertura;
  /** Grupos de bloques con video en bucle (VideosServicio). `lugar` dice qué
      sección reemplazan: el flujo del servicio o la cobertura. */
  videos?: GrupoVideos[];
  /** Primera parte reestructurada (IntroBeneficios) en lugar de ServicePuntos. */
  introBeneficios?: ServiceIntroBeneficios;
  /** Encabezado propio del flujo "Cómo trabajamos". */
  flujoEncabezado?: { titulo: string; texto: string };
  /** En qué se traduce, en dinero, con las cifras del visitante. */
  valor?: ServiceValor;
  /** Sin el esquema genérico de ahorro bajo los cinco pasos. */
  ocultarAhorro?: boolean;
  /** En qué se traduce, con una visual propia del servicio. */
  traduccion?: ServiceTraduccion;
  /** Cuerpo propio de Termografía con Drones, con fotos y clips propios (components/organisms/dron). */
  dron?: ServiceDron;
  /** Cuerpo propio de Alineación y Balanceo (components/organisms/balanceo). */
  balanceo?: ServiceBalanceo;
  /** Cuerpo propio de Cámaras Térmicas Fijas (components/organisms/termicas). */
  camaras?: ServiceCamaras;
  /** Cuerpo propio de Tierras Físicas (components/organisms/tierras). */
  tierras?: ServiceTierras;
  /** Cuerpo propio de Sensores de Vibración (components/organisms/sensores). */
  sensores?: ServiceSensores;
  /** Cuerpo propio de Análisis de Vibraciones (components/organisms/vibraciones). */
  vibraciones?: ServiceVibraciones;
  /** Cuerpo propio de Análisis de Aceite (components/organisms/aceite). */
  aceite?: ServiceAceite;
  /** Cuerpo propio de Arco Eléctrico (components/organisms/arco). */
  arcoElectrico?: ServiceArcoElectrico;
  /** Cuerpo propio de Análisis de Ultrasonido (components/organisms/ultrasonido). */
  ultrasonido?: ServiceUltrasonido;
  /** Cuerpo propio de Diagnóstico Integral (components/organisms/integral). */
  integral?: ServiceIntegral;
  /** Cuerpo propio de Calidad de Energía (components/organisms/energia). */
  energia?: ServiceEnergia;
  /** Cuerpo propio de Termografía Infrarroja (components/organisms/termografia). */
  termo?: ServiceTermo;
  /** Cuerpo propio de Sensores Acústicos (components/organisms/acusticos). */
  acusticos?: ServiceAcusticos;
  /** Cuerpo propio de Análisis de Gases Disueltos en Línea (components/organisms/gases). */
  gases?: ServiceGases;
  /** Cuerpo propio de Monitoreo Continuo, la portada de sus cinco páginas (components/organisms/continuo). */
  continuo?: ServiceContinuo;
  /** Cuerpo propio de Diagnóstico Remoto (components/organisms/remoto). */
  remoto?: ServiceRemoto;
  /** Las guías que cierran la página; sin ellas salen las de data/recursos-relacionados.json. `portada` solo si manda sobre la propia de la guía. */
  guias?: { slug: string; titulo: string; resumen: string; portada?: string }[];
  /** Si viene, las guías que sobran de las tres tarjetas salen debajo en una lista con este título. */
  guiasMas?: string;
}

export interface BloqueVideo {
  titulo: string;
  texto: string;
  /** Ruta sin extensión: se usan `${video}.mp4` y `${video}.jpg` (imagen fija). */
  video: string;
  descripcion: string;
  /** Pasos cortos numerados debajo del texto (opcional). */
  pasos?: string[];
}

export interface GrupoVideos {
  /** "tras-flujo": va debajo del flujo ilustrado, sin sustituirlo. */
  lugar: "flujo" | "tras-flujo" | "cobertura";
  etiqueta: string;
  titulo: string;
  texto?: string;
  fondo?: "blanco" | "gris";
  bloques: BloqueVideo[];
  /** Listas cortas en fichas debajo de los bloques (equipos, fallas). */
  listas?: { titulo: string; items: string[] }[];
}

export interface ServiceIntroBeneficios {
  beneficiosTitulo?: string;
  beneficios: { icono: "paro" | "gota" | "aire" | "rayo" | "fuego" | "documento" | "engrane" | "calendario"; titulo: string; texto: string; /** Paso de la ilustración animada (0 a 3) en el que esta tarjeta se ilumina. */ paso?: 0 | 1 | 2 | 3 }[];
  modalidades?: { titulo: string; texto: string; enlace?: string }[];
  /** `rotulo`: aviso corto sobre la foto, ej. "Imagen ilustrativa". */
  fotos: { src: string; alt: string; rotulo?: string }[];
  /** En lugar del carrusel de fotos, una ilustración animada propia del servicio. */
  ilustracion?: "alarma-a-correccion";
  idap: { titulo: string; texto: string; puntos: string[]; video: string; descripcionVideo: string; enlace: string };
  /** En lugar de la banda de IDAP, la muestra del informe de una línea por kilómetro (drones). */
  reporteLinea?: { etiqueta: string; titulo: string; texto: string; puntos: string[] };
}

/** Contenido de la hoja de informe de ejemplo (InformeMuestra). `punto` es el
    índice del renglón de `contenido` que resalta cada sección. */
export interface HojaMuestra {
  titulo: string;
  equipo: string;
  subtitulo: string;
  estado: { texto: string; color: string; punto: number };
  /** `rotulo`: aviso corto sobre cada imagen, ej. "Imagen ilustrativa" cuando es generada. */
  imagen?: { titulo: string; termica: string; visual: string; altTermica: string; altVisual: string; rotulo?: string; punto: number };
  lecturas: {
    titulo: string;
    unidad: string;
    max: number;
    nota?: string;
    punto: number;
    filas: { p: string; valor: number; ref: number; color: string }[];
  };
  escala?: { titulo: string; punto: number; niveles: { t: string; r: string; c: string }[] };
  hallazgo: { titulo: string; texto: string; punto: number };
  recomendacion: { titulo: string; texto: string; urgencia: string; punto: number };
}

/** Un clip corto y sin sonido, con la foto que se ve mientras llega. */
export interface ClipDeDron {
  src: string;
  poster: string;
  alt: string;
  pie?: string;
}

/** Termografía con Drones: todo con fotos reales, salvo lo que diga "Imagen ilustrativa". */
export interface ServiceDron {
  apertura: { frase: string; foto: GaleriaFoto; rotuloFoto: string; clip: ClipDeDron };
  comparador: {
    titulo: string;
    resalte: string;
    nota: string;
    /** Cada par viene alineado. `corte` es dónde empieza la línea y `encuadre` qué lado se conserva en celular, en porcentaje de la foto.
        La cámara usa dos paletas: `caliente` dice con qué color se ve lo más caliente en ese par. */
    pares: { id: string; nombre: string; frase: string; corte: number; encuadre: number; caliente: { color: string; nombre: string }; visual: GaleriaFoto; termica: GaleriaFoto }[];
  };
  vuelo: {
    titulo: string;
    resalte: string;
    pasos: { nombre: string; titulo: string; texto: string; encuadre: string; foto?: GaleriaFoto; clip?: ClipDeDron }[];
    aPie: { texto: string; enlace: string; href: string };
  };
  /** La hoja del parque solar sale de `entregable.muestra`. */
  informes: {
    titulo: string;
    resalte: string;
    texto: string;
    linea: {
      titulo: string;
      detalle: string;
      km: number;
      foto: GaleriaFoto;
      hallazgos: { km: number; torre: number; severidad: "Alta" | "Media" | "Baja"; falla: string; accion: string }[];
    };
  };
  donde: {
    titulo: string;
    resalte: string;
    /** La primera va en grande. */
    lugares: { nombre: string; fallas: string; foto: GaleriaFoto; encuadre: string; ilustracion?: boolean }[];
  };
}

export type ClaveCausa = "ejes" | "poleas" | "desbalance";
export type ClavePiezaBalanceo = "rotor" | "rodillo" | "tambor" | "ventilador" | "flecha" | "polea" | "volante" | "impulsor" | "cople";

/** Alineación y Balanceo: una sola historia, de la vibración a la ficha de resultado. */
export interface ServiceBalanceo {
  apertura: { frase: string; desmontada: { pregunta: string; enlace: string }; foto: GaleriaFoto };
  /** Qué tiene el equipo: las tres causas, con la falla y sin ella. */
  causas: {
    titulo: string;
    resalte: string;
    texto: string;
    items: {
      id: ClaveCausa;
      nombre: string;
      nota: string;
      confirma: string;
      /** El valor con la falla y la palabra que lo sustituye sin ella. */
      lectura: { que: string; falla: string; bien: string };
      alt: string;
    }[];
    rotulo: string;
    /** Renglón final, con su enlace. */
    pie: { pregunta: string; texto: string; enlace?: { texto: string; href: string } }[];
  };
  /** Cómo se corrige cada una, en el mismo orden. `recorte` es la parte del video que se enseña, en porcentaje; sin video va el dibujo del balanceo. */
  correccion: {
    titulo: string;
    resalte: string;
    items: { id: ClaveCausa; servicio: string; frase: string; texto: string; para: string; guia: { texto: string; href: string }; video?: { src: string; recorte: { x: number; y: number } }; descripcion: string }[];
    rotulo: string;
  };
  /** Dónde se balancea y qué piezas van a taller. */
  lugar: {
    titulo: string;
    resalte: string;
    base: { titulo: string; texto: string; puntos: string[]; alt: string };
    taller: { titulo: string; texto: string; puntos: string[]; alt: string };
    piezasTitulo: string;
    piezasTexto: string;
    /** `mandar` es lo que se pide para confirmar; `datos`, lo mismo en el mensaje de WhatsApp. */
    grupos: { titulo: string; prueba: boolean; mandar: string; datos: string; piezas: { id: ClavePiezaBalanceo; nombre: string; una: string; texto: string }[] }[];
    limite: string;
    /** Renglón final con enlace a otro servicio. */
    salida?: { pregunta: string; enlace: string; href: string };
  };
  prueba: {
    titulo: string;
    resalte: string;
    texto: string;
    ficha: { etiqueta: string; equipo: string; estado: string; principal: { concepto: string; antes: string; despues: string; unidad: string }; filas: { concepto: string; antes: string; despues: string }[]; rotulo: string; nota: string };
    foto: GaleriaFoto;
    puntos: { texto: string; enlace?: { texto: string; href: string } }[];
  };
  preguntasTitulo: { titulo: string; resalte: string };
}

export type ClaveEquipoTermico = "tablero" | "transformador" | "centro" | "motor" | "horno" | "banda" | "almacen" | "linea";

/** Una duda corta con su respuesta al pie de un apartado. */
export interface DudaAlPie {
  pregunta: string;
  texto: string;
  enlace?: { texto: string; href: string };
}

/** Un equipo que se puede elegir. `una` va en el botón y en el mensaje ("mi tablero"); `manda`, después de "Mándanos". */
export interface EquipoTermico {
  id: ClaveEquipoTermico;
  nombre: string;
  /** Para el botón, si el nombre es largo. */
  corto?: string;
  una: string;
  va: string;
  encuentra: string[];
  ojo: string;
  manda: string;
  rotuloCamara?: string;
  rotuloHallazgo?: string;
  guia?: { texto: string; href: string };
  /** Termograma real, solo donde lo hay. */
  campo?: { src: string; alt: string; pie: string };
}

/** Cámaras Térmicas Fijas: de lo que nadie ve entre dos rondas a la alerta que dice qué hacer. */
export interface ServiceCamaras {
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    foto: GaleriaFoto;
    pregunta: string;
    opciones: { texto: string; href: string }[];
    /** `camara`: lo que contesta la cámara fija, en dos renglones. */
    trazo: { ronda: string; nadie: string; siguiente: string; camara: [string, string] };
  };
  equipos: {
    titulo: string;
    resalte: string;
    texto: string;
    grupos: { titulo: string; material: boolean; equipos: EquipoTermico[] }[];
    rotuloCamara: string;
    rotuloHallazgo: string;
    rotulo: string;
    pie: DudaAlPie[];
  };
  /** Cámara sobre riel. Es el interruptor: sin este dato no existe nada de ella en la página, ni sus preguntas. */
  riel?: ServiceRiel;
  falla: {
    titulo: string;
    resalte: string;
    texto: string;
    tarde: { boton: string; titulo: string; texto: string; aviso: string };
    floja: { boton: string; titulo: string; texto: string; aviso: string };
    fases: string[];
    normal: string;
    separa: string;
    ejes: { tarde: string[]; floja: string[] };
    /** Temperatura de la fase que falla, en °C. */
    serie: number[];
    pie: DudaAlPie[];
    rotulo: string;
  };
  alerta: {
    titulo: string;
    resalte: string;
    texto: string;
    ficha: { hora: string; etiqueta: string; equipo: string; estado: string; de: string; a: string; tiempo: string; que: string; acciones: string[]; firma: string; rotulo: string };
    destinos: { id: "gente" | "plc"; titulo: string; texto: string; enlace?: { texto: string; href: string } }[];
    despues: { titulo: string; texto: string; enlace: { texto: string; href: string }; foto: GaleriaFoto };
  };
  cierre: { titulo: string; resalte: string; pasos: string[]; preguntas: string };
}

export interface ServiceRiel {
  /** En la primera pantalla, la opción de la banda se parte en dos: sus poleas o toda. */
  enApertura: { poleas: string; toda: { texto: string; href: string } };
  enBanda: { pregunta: string; enlace: string; href: string };
  enFalla: DudaAlPie;
  /** Cambia un paso del cierre; `paso` cuenta desde 0. */
  enCierre: { paso: number; texto: string };
  titulo: string;
  resalte: string;
  texto: string;
  /** `valor` es lo que dice el lector de pantalla: {k} y {n} se cambian por el rodillo y cuántos son. */
  control: { titulo: string; marcas: [string, string, string]; valor: string };
  alt: string;
  /** `loVe` y `noLoVe`: lo que se resalta y el resto de la frase. */
  quieta: { titulo: string; texto: string; loVe: [string, string]; noLoVe: [string, string]; cuando: string; conviene: string };
  sobreRiel: { titulo: string; texto: string; loVe: [string, string]; cuando: string; conviene: string; comprueba: string; limite: string };
  /** Lo que lleva el equipo y qué encuentra cada cosa. */
  lleva: { id: "termica" | "visible" | "microfono"; nombre: string; encuentra: string }[];
  pie: DudaAlPie[];
  cotizar: { boton: string; manda: string; mensaje: string };
  rotulo: string;
  /** Se suman al final de las preguntas frecuentes al cargar el servicio. */
  preguntas: FaqItem[];
}

export type ClavePuntoTierra = "tanque" | "registro" | "transformador" | "tablero" | "estructura" | "pararrayos";

/** Un punto que se elige. `una` va en el botón y en el mensaje ("mi tanque"). */
export interface PuntoTierra {
  id: ClavePuntoTierra;
  nombre: string;
  una: string;
  /** Lo que se lee en la lupa, junto al corte. */
  causa: string;
  /** Lo mismo ya corregido, si no basta con el de todos. */
  corregido?: string;
  /** Rótulo del electrodo enterrado. */
  electrodo: string;
  /** Lo que dice la medición con la falla y ya corregido. */
  medicion: [string, string];
  mide: string;
  falla: string;
  corrige: string;
  ojo?: string;
  /** Lo que se le pide a quien lee, después de "Mándanos". */
  manda: string;
  /** Lo que esa persona escribe en WhatsApp. */
  mensaje: string;
  campo?: GaleriaFoto & { pie: string };
  enlace?: { pregunta?: string; texto: string; href: string };
}

/** Tierras Físicas: una sola historia, la del registro B, de su tapa a volverlo a medir. */
export interface ServiceTierras {
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    enlace: { texto: string; href: string };
    pregunta: string;
    /** Sustituyen a la pregunta con uno abierto y con los dos. */
    otra: string;
    alAbrir: string;
    boton: string;
    tapar: string;
    a: { nombre: string; valor: string; estado: string; detalle: string };
    b: { nombre: string; valor: string; estado: string; detalle: string };
    rotulo: string;
    /** Hasta dónde se alcanza a ver sin la tapa, en dos renglones. */
    hastaAqui: string[];
  };
  puntos: {
    titulo: string;
    resalte: string;
    texto: string;
    botones: { falla: string; bien: string };
    /** Lo que se lee en la lupa cuando el camino ya está completo. */
    corregido: string;
    grupos: { titulo: string; pararrayos?: boolean; puntos: PuntoTierra[] }[];
    rotulo: string;
    pie: DudaAlPie;
  };
  medicion: {
    titulo: string;
    resalte: string;
    texto: string;
    /** Nombre de la perilla, para quien no ve el dibujo. */
    control: string;
    /** Qué dice la lectura según dónde está la estaca: lo que se resalta y el resto. */
    lecturas: Record<"parece" | "cerca" | "sube" | "plana" | "lejos", [string, string]>;
    rotulos: { registro: string; mueve: string; lejos: string[]; limite: string; regla: string; plana: string[]; valor: string };
    /** Lo que dice la pantalla del aparato cuando todavía no hay valor. */
    pantalla: { falsa: string; menos: [string, string]; cambia: string };
    ideas: DudaAlPie[];
    foto: GaleriaFoto & { pie: string };
    /** Lleva al apartado de la norma. */
    puente: string;
    rotulo: string;
  };
  norma: {
    titulo: string;
    resalte: string;
    texto: string;
    casos: { id: "inflamables" | "estatica"; titulo: string; texto: string }[];
    pararrayos: DudaAlPie;
    dictamen: DudaAlPie;
    /** `croquis.renglon` cuenta desde 0. */
    hoja: { subtitulo: string; nota: string; titulo: string; norma: string; renglones: string[]; croquis: { renglon: number; texto: string; href: string } };
    margen: [string, string][];
    enlace: { texto: string; href: string };
    aviso: string;
  };
  resultado: {
    titulo: string;
    resalte: string;
    texto: string;
    /** `clave`: cumple | falla. `x`, `y` en porcentaje del plano. */
    puntos: { tipo: string; valor: string; clave: string; x: number; y: number }[];
    zonas: { nombre: string; x: number; y: number; w: number; h: number }[];
    /** Los puntos en rojo, en el mismo orden en que vienen en `puntos`, y cuál se abre primero. */
    hallazgos: { nombre: string; valor: string; limite?: string; tiene: string; hacer: string; urge?: string; dibujo?: "tanque" | "pararrayos" | "quebrado" }[];
    abre: number;
    /** El punto que abre es el que se corrige y se vuelve a medir. */
    correccion: { boton: string; regresa: string; valor: string; estado: string; nota: string };
    plegable: string;
    reporte: { titulo: string; puntos: string[]; foto: GaleriaFoto };
    historial: { texto: string; enlace: { texto: string; href: string } };
    rotulo: string;
  };
  cuenta: {
    titulo: string;
    resalte: string;
    texto: string;
    puntos: { id: ClavePuntoTierra; nombre: string; uno: string; varios: string }[];
    /** Se lee en lugar del total mientras no hay ninguno. */
    enCero: string;
    sinContar: { boton: string; mensaje: string };
    pie: DudaAlPie[];
    preguntas: string;
  };
}

export type ClaveEquipoSensor = "motor" | "bomba" | "ventilador" | "torre" | "compresor" | "reductor";

export interface EquipoSensor {
  id: ClaveEquipoSensor;
  nombre: string;
  /** Como lo diría el dueño: "mi motor". */
  mi: string;
  /** Dónde va el sensor y dónde no. */
  va: string;
  no: string;
  /** Qué se mide ahí en lugar de la falla. */
  porque: string;
  avisa: string[];
  ojo?: string;
  manda: string;
  enlace?: { texto: string; href: string };
}

/** Un ventilador, una semana: seis alarmas, el límite bien puesto y todo lo que hace falta para lograrlo. */
export interface ServiceSensores {
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    apoyo: string;
    dato: string;
    enlace: { texto: string; href: string };
    equipo: string;
    /** Lo que dicen las seis tarjetas: todas igual. */
    alarma: string;
    pregunta: string;
    invita: string;
    /** Abre de un jalón las seis; `boton`, las que falten. */
    todas: string;
    /** Qué era cada una: corto para la charola y completo al abrirla. */
    causas: Record<"arranque" | "carga", { corto: string; era: string }>;
    boton: string;
    otraVez: string;
    respuesta: string;
    pieza: string;
    cierre: string;
    rotulo: string;
  };
  limite: {
    titulo: string;
    resalte: string;
    texto: string;
    modos: { parejo: string; configurado: string };
    control: string;
    extremos: [string, string];
    /** Lo que invita a moverlo y lo que se lee después de intentarlo. */
    pista: [string, string];
    boton: string;
    /** Se lee mientras ese límite no alcance a ver la falla. */
    calla: string;
    listo: { cuenta: string; dice: string };
    aviso: { estado: string; que: string; hacer: string; firma: string };
    ideas: DudaAlPie[];
    norma: DudaAlPie;
    rotulo: string;
    puente: { antes: string; fin: string };
  };
  oferta: {
    titulo: string;
    resalte: string;
    texto: string;
    caja: string;
    respuestas: {
      pregunta: string;
      titulo: string;
      texto: string;
      lista?: string[];
      foto?: GaleriaFoto;
      /** Segunda foto, de cerca. */
      detalle?: GaleriaFoto;
      enlace?: { pregunta: string; texto: string; href: string };
    }[];
    dato: { cifra: string; texto: string };
    compra: DudaAlPie;
    entrada: string;
    puertas: { id: "no-tengo" | "ya-tengo"; titulo: string; fuerte: string; texto: string; boton: { texto: string; href?: string; mensaje?: string }; enlace?: DudaAlPie }[];
  };
  equipos: {
    titulo: string;
    resalte: string;
    texto: string;
    botones: { va: string; no: string };
    lista: EquipoSensor[];
    /** Lo que pasa con cualquier sensor mal puesto. */
    mal: string;
    rotulo: string;
    pie: DudaAlPie[];
  };
  /** Las cifras y la serie están en `tendenciaIntervencion`. */
  caso: {
    titulo: string;
    resalte: string;
    cambio: [string, string];
    leyenda: string;
    resultados: { cifra: string; texto: string; mal?: boolean }[];
    plegable: string;
    criterio: string;
    foto: GaleriaFoto;
    historial: DudaAlPie;
  };
  cierre: {
    titulo: string;
    resalte: string;
    preguntas: string;
  };
}

type Liga = { texto: string; href: string };

export type ClaveFallaVibracion = "desbalance" | "desalineacion" | "holgura" | "rodamiento" | "bandas" | "engranes" | "cavitacion";

/** Lo que alguien sospecha: si hay que comprar una pieza y qué se hace. Su huella sale de components/organisms/vibraciones/espectros.ts. */
export interface FallaVibracion {
  id: ClaveFallaVibracion;
  nombre: string;
  /** Después de "Sospecho" y de "Espectro con". */
  tiene: string;
  /** Si hay que comprar una pieza. */
  compra: string;
  hace: string;
  apoyo: string;
  enlace?: Liga;
  /** Qué deja en el espectro; va plegado. */
  ve: string;
  guia?: Liga;
}

/** Análisis de Vibraciones, contado desde el problema: no gastar en la pieza que no era y saber si el equipo puede esperar. */
export interface ServiceVibraciones {
  /** Cuando ya tocó una falla. {falla} se cambia por `tiene`. */
  formulario: { texto: string; nota: string };
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    apoyo: string;
    etiqueta: string;
    /** El caso y la pregunta. */
    pregunta: [string, string];
    opciones: { id: "cambia" | "mide"; boton: string; responde: string }[];
    sigue: string;
    alt: string;
    rotulo: string;
  };
  caso: {
    titulo: string;
    resalte: string;
    etiqueta: string;
    texto: string;
    /** Una idea por renglón. */
    resuelve: string[];
    /** Qué lo mostró, en un renglón partido por sus ligas. */
    pruebas: { texto: string; href?: string }[];
    frase: string;
    credito: string;
    letreros: Record<"sano" | "falla", string>;
    alt: string;
    rotulo: string;
  };
  fallas: {
    titulo: string;
    resalte: string;
    texto: string;
    pregunta: string;
    confirma: string;
    boton: string;
    rotulo: string;
    /** {falla} se cambia por `tiene`. */
    huella: Record<"abre" | "con" | "sana" | "titulo" | "confirma" | "rotulo", string>;
    lista: FallaVibracion[];
  };
  informe: {
    titulo: string;
    resalte: string;
    texto: string;
    hoja: string;
    cuenta: string;
    columnas: string[];
    /** `pieza` marca el único equipo que lleva una. */
    filas: { equipo: string; tiene: string; clave: "alarma" | "precaucion" | "bien"; estado: string; hacer: string; cuando: string; mientras?: string; pieza?: boolean }[];
    /** `leyenda`: la máquina medida y la sana. */
    medicion: { abre: string; titulo: string; leyenda: [string, string]; puntos: Remarcado[]; otros: string; norma: string };
    rotulo: string;
    foto: GaleriaFoto;
    quien: string;
    idap: Renglon;
    sensores: Renglon;
    cotiza: string;
    clientes: string;
  };
  carrusel: CarruselFotos;
  cierre: ServiceSensores["cierre"];
}

/** Lo que puede traer el aceite. Cada clave es un dibujo de components/organisms/aceite/Frasco.tsx. */
export type ClaveAceite = "bien" | "particulas" | "agua" | "metal" | "oxidado" | "otro" | "combustible" | "gases";

/** Análisis de Aceite, contado desde el problema: no tirar aceite que todavía sirve ni seguir con uno que ya no. */
export interface ServiceAceite {
  /** Junto al formulario, cuando ya tocó una opción. */
  formulario: { texto: string };
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    apoyo: string;
    /** Lo que dice la etiqueta sobre la foto, en dos renglones. */
    etiqueta: [string, string];
    sigue: string;
    foto: GaleriaFoto;
  };
  frasco: {
    titulo: string;
    resalte: string;
    texto: string;
    /** Rótulos de los dos renglones de cada respuesta. */
    aceite: string;
    equipo: string;
    confirma: string;
    boton: string;
    rotulo: string;
    /** `etiqueta` cuelga del frasco; `cambia` es la respuesta grande; `nota` llega al formulario y a WhatsApp. */
    lista: { id: ClaveAceite; nombre: string; etiqueta: string; cambia: string; aceite: string; equipo: string; enlace?: Liga; alt: string; nota: string }[];
  };
  caso: {
    titulo: string;
    resalte: string;
    etiqueta: string;
    texto: string;
    /** Una idea por renglón. */
    resuelve: string[];
    sirve: string;
    /** Las barras salen de la segunda columna de `tabla`. {n} es el número de muestra. */
    grafica: Record<"titulo" | "muestra" | "alarma" | "sube" | "baja" | "alt", string>;
    rotulo: string;
    tabla: { abre: string; columnas: string[]; filas: string[][]; pie: string };
  };
  informe: {
    titulo: string;
    resalte: string;
    texto: string;
    hoja: string;
    cuenta: string;
    /** Lo urgente va primero. */
    frascos: { caso: ClaveAceite; accion: string; equipo: string; tiene: string; hacer: string }[];
    rotulo: string;
    real: {
      abre: string;
      equipo: string;
      condicion: string;
      diagnostico: string;
      hacerTitulo: string;
      hacer: string[];
      historialTitulo: string;
      historial: string[];
      rotulo: string;
    };
    foto: GaleriaFoto;
    quien: string;
    aviso: string;
    idap: Renglon;
    cotiza: string;
    clientes: string;
  };
  carrusel: CarruselFotos;
  cierre: ServiceSensores["cierre"];
}

/** Los tableros que se tocan. Cada clave es un dibujo de components/organisms/arco/Gabinetes.tsx. */
export type ClaveTablero = "principal" | "distribucion" | "motores" | "contactos" | "transformador";
/** Cómo se viste quien lo abre: las mudas de components/organisms/arco/Persona.tsx. */
export type MudaArco = "algodon" | "careta" | "capucha" | "noSeAbre";
/** Los renglones de la etiqueta. Dónde se para cada quien sale de components/organisms/arco/Piso.tsx. */
export type RenglonEtiqueta = "energia" | "ropa" | "arco" | "limitada" | "restringida";

/** Con qué se abre un tablero, tal como está o con la protección más rápida. `nota` llega al formulario y a WhatsApp. */
export interface EstadoTablero {
  viste: MudaArco;
  energia: string;
  /** Hasta dónde llega la frontera de arco. */
  linea: string;
  respuesta: string;
  conQue: string;
  desde: string;
  /** Solo con la protección más rápida. */
  explica?: string;
  alt: string;
  nota: string;
}

/** Arco Eléctrico, contado desde el problema: que nadie abra un tablero adivinando. Los datos son ilustrativos. */
export interface ServiceArcoElectrico {
  /** Junto al formulario, cuando ya tocó un tablero. */
  formulario: { texto: string };
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    apoyo: string;
    /** La calcomanía en blanco: solo trae las preguntas. */
    etiqueta: { titulo: string; renglones: string[] };
    sigue: string;
    foto: GaleriaFoto;
  };
  tableros: {
    titulo: string;
    resalte: string;
    texto: string;
    primero: Remarcado;
    conQue: string;
    desdeDonde: string;
    placa: string;
    lineaArco: string;
    lineaDescarga: string;
    /** El interruptor, y lo que dice apagado y encendido. */
    ajuste: string;
    ajusteEstado: string[];
    /** A un lado del interruptor, antes de moverlo. */
    invita: string;
    /** Sin JavaScript, va después del nombre del tablero. */
    masRapida: string;
    rotulo: string;
    confirma: string;
    boton: string;
    /** Los letreros con guía del dibujo, por muda. */
    senas: Record<MudaArco, string[]>;
    /** Con `rapida` sale el interruptor; sin ella, `apunte`. */
    lista: { id: ClaveTablero; nombre: string; voltaje: string; normal: EstadoTablero; rapida?: EstadoTablero; apunte?: string }[];
  };
  etiqueta: {
    titulo: string;
    resalte: string;
    texto: string;
    advertencia: string;
    renglones: { id: RenglonEtiqueta; valor: string; nombre: string; fuerte: string; apoyo: string }[];
    fijos: string[];
    equipo: string;
    inicial: RenglonEtiqueta;
    alto: string;
    rotulo: string;
    vista: string;
  };
  estudio: {
    titulo: string;
    resalte: string;
    hoja: string;
    rotulo: string;
    cuenta: string;
    /** Lo urgente va primero. */
    acciones: { id: "ajustar" | "vestirse" | "algodon" | "noAbrir"; cuantos: number; accion: string; equipo: string; hacer: string }[];
    preguntan: string;
    respuestas: { pregunta: string; respuesta: string }[];
    tuyo: { titulo: string; texto: string };
    norma: string;
    idap: Renglon;
    cotiza: string;
    clientes: string;
  };
  carrusel: CarruselFotos;
  cierre: ServiceSensores["cierre"];
}

export type ClavePlantaEnergia = "media" | "media1mw" | "alta";
export type ClaveProblemaEnergia = "armonicos" | "potencia" | "desbalance" | "caida";
type Remarcado = { fuerte: string; texto: string };
/** Una liga dentro de un renglón, con lo que va antes y después. */
type Renglon = Liga & { antes: string; sigue: string };

/** Calidad de Energía, contada desde el problema: qué corregir primero y qué no comprar. Los números salen de components/organisms/energia/calculos.ts. */
export interface ServiceEnergia {
  /** WhatsApp, cuando ya tocó algo; le siguen las notas del formulario. */
  mensaje: string;
  plantas: { id: ClavePlantaEnergia; boton: [string, string]; mensaje: string }[];
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    texto: string;
    boton: string;
    /** En celular solo se ve lo segundo. */
    whatsapp: [string, string];
    herramienta: string;
    ejemplo: string;
    conexion: string;
    factor: string;
    /** Cada respuesta es título y apoyo; {p} es el porcentaje. */
    recibo: { nombre: string } & Record<"recargo" | "igual" | "bonificacion", [string, string]>;
    /** Solo a quien le toca 0.97 y trae entre 0.90 y 0.96. */
    minimo: string;
    codigo: { nombre: string } & Record<"mala" | "duda" | "noPide", [string, string]>;
    rotulo: string;
    ayuda: { pregunta: string; textos: string[] };
  };
  problema: {
    titulo: string;
    resalte: string;
    texto: string;
    decimos: string;
    /** `letrero` va en el dibujo, donde se nota; `mensaje` es como se anota en el formulario. */
    lista: { id: ClaveProblemaEnergia; boton: string; espera: string; porque: string; sabes: string; letrero: string; mensaje: string }[];
    medimos: string;
    cotiza: string;
    rotulo: string;
  };
  noches: {
    titulo: string;
    resalte: string;
    texto: string;
    control: string;
    recibo: Record<"nombre" | "que" | "bien", string>;
    codigo: Record<"nombre" | "que" | "bien" | "apenas" | "mal", string>;
    pista: string;
    remate: [string, string];
    final: Remarcado;
    /** Para la planta a la que el Código no le pide factor de potencia. */
    menos: string;
    rotulo: string;
  };
  informe: {
    titulo: string;
    resalte: string;
    hoja: string;
    planta: string;
    /** Para la planta a la que el Código no le pide factor de potencia ni armónicos. */
    menos: string;
    corrige: { titulo: string; lista: Remarcado[] };
    compra: Remarcado & { titulo: string };
    mediciones: {
      abre: string;
      recibo: string;
      semana: string;
      noche: string;
      columnas: string[];
      /** `desde`: está bien si alcanza su vara; si no, está bien si no se pasa. `referencia`: nadie lo pide, se compara. */
      filas: { que: string; donde: string; salio: string; pide: string; referencia?: boolean; valor: number; vara: number; max: number; desde?: boolean; estado: string }[];
      nota: string;
    };
    rotulo: string;
    foto: GaleriaFoto;
    semana: string;
    idap: Renglon;
    arco: Renglon;
    cotiza: string;
    clientes: string;
  };
  cierre: ServiceSensores["cierre"];
  /** Lo que se anota cuando ya tocó algo: solo las partes que puso. */
  formulario: { texto: string; notas: Record<"planta" | "factor" | "problema", string> };
}

export type ClaveEquipoTermo = "tablero" | "subestacion" | "transformador" | "motor" | "horno" | "trampa";
/** Un equipo de la planta, con lo que se decide al tener su informe. */
export interface EquipoTermo {
  id: ClaveEquipoTermo;
  nombre: string;
  decides: string;
  /** Cómo se anota en el formulario. */
  mensaje: string;
}

export type ClaveHallazgoTermo = "tablero3" | "tablero1" | "motor2";

/** Una foto del carrusel. `foto`: la misma escena sin cámara térmica; `esquina`, dónde va en chico para no tapar lo importante. */
export interface FotoCarrusel {
  src: string;
  /** Lo que se ve, sin diagnóstico. */
  pie: string;
  alt: string;
  foto?: { src: string; alt: string; esquina?: "abajo-izquierda" | "arriba-izquierda" };
}

/** Fotos reales de un servicio. `verFoto` y `verTermica` solo hacen falta si alguna trae su pareja térmica. */
export interface CarruselFotos {
  titulo: string;
  resalte: string;
  /** Nombre del carrusel para quien no lo ve. */
  etiqueta: string;
  anterior: string;
  siguiente: string;
  de: string;
  verFoto?: string;
  verTermica?: string;
  rotulo: string;
  fotos: FotoCarrusel[];
}

/** Termografía Infrarroja, contada desde el problema: qué se repara ya, qué se programa y qué puede esperar. Las temperaturas salen de components/organisms/termografia/hallazgos.tsx. */
export interface ServiceTermo {
  apertura: {
    titulo: string;
    resalte: string;
    frase: [string, string];
    texto: string;
    boton: string;
    /** En celular solo se ve lo segundo. */
    whatsapp: [string, string];
    datos: string[];
    control: string;
    /** Nombre del control para quien no ve la foto. */
    mueve: string;
    encontrada: [string, string];
    alt: string;
    rotulo: string;
  };
  paro: {
    titulo: string;
    resalte: string;
    texto: string;
    control: string;
    nose: string;
    /** La decisión y su porqué. {tablero3} y {tablero1} son sus diferencias, en °C. */
    respuestas: Record<ClaveHallazgoTermo | "nose", [string, string]>;
    hoja: string;
    contra: string;
    /** `seVe` es para quien no ve la imagen. */
    hallazgos: { id: ClaveHallazgoTermo; boton: string; seVe: string; nombre: string; accion: string; hacer: string; carga: string }[];
    color: string;
    rotulo: string;
    idap: Liga & { antes: string; sigue: string };
    quienPide: [string, string];
    boton: string;
    clientes: string;
  };
  equipos: {
    titulo: string;
    resalte: string;
    texto: string;
    lista: EquipoTermo[];
    rotulo: string;
    seguridad: Liga & { antes: string; despues: string };
    tambien: (Liga & { pregunta: string })[];
  };
  caso: {
    titulo: string;
    resalte: string;
    texto: string;
    resuelve: string;
    /** El que no trae foto va en dibujo. */
    pasos: { src?: string; pie: string; alt: string }[];
    rotulo: string;
  };
  carrusel: CarruselFotos;
  cierre: ServiceSensores["cierre"];
  /** Lo que trajo a quien llega: se anota en "Cuéntanos". {equipo} es el que eligió. */
  formulario: { pregunta: string; motivos: { boton: string; mensaje: string }[]; equipo: string; anotado: string };
}

/** Una respuesta con su liga. */
interface RespuestaAcustica {
  titulo: string;
  texto: string;
  liga: Liga;
}

/** Sensores Acústicos, contada desde el problema: si se apaga, cuándo te enteras y con qué llegas a la junta. */
export interface ServiceAcusticos {
  /** `mudo`: lo que se lee si el navegador no puede sonar. */
  sonido: { simulado: string; mudo: string; detener: string };
  apertura: {
    titulo: string;
    resalte: string;
    frase: [string, string];
    texto: string;
    boton: string;
    whatsapp: string;
    respaldo: {
      pregunta: string;
      opciones: Record<"no" | "si", string>;
      falta: string;
      /** Lo que se lee en el lugar vacío, antes de contestar y si no hay otro. */
      lugar: { falta: string; no: string };
      respuestas: Record<"no" | "si", RespuestaAcustica>;
      alt: string;
      rotulo: string;
    };
  };
  cambio: {
    titulo: string;
    resalte: string;
    texto: string;
    control: string;
    meses: string[];
    prueba: string;
    /** `cuanto`: uno y varios meses. */
    hoy: { nombre: string; cuanto: [string, string]; dice: string; texto: string };
    /** `texto`, con {mes}. */
    oye: { nombre: string; dice: string; texto: string; bandera: string };
    /** Para lector de pantalla, con {mes} y {cuanto}. */
    lee: string;
    limite: [string, string];
    rotulo: string;
  };
  junta: {
    titulo: string;
    resalte: string;
    texto: string;
    /** La hoja que se lleva a la junta. `antes` es lo que hoy se puede contestar; {mes} es el que se movió arriba. */
    hoja: {
      nombre: string;
      desde: { pregunta: string; antes: string; respuesta: string };
      crece: { pregunta: string; antes: string; respuesta: string; cuenta: string; dias: [string, string]; alt: string };
      hacemos: { pregunta: string; antes: string; respuesta: string; texto: string };
      sabes: { pregunta: string; antes: string; botones: [string, string]; nombres: [string, string]; alt: [string, string] };
      pie: string;
    };
    /** La segunda parte habla del sonido: sin botones no se lee. */
    rotulo: [string, string];
    quien: RespuestaAcustica;
    boton: string;
    seguridad: [string, string];
  };
  cierre: ServiceSensores["cierre"];
  formulario: { pregunta: string; motivos: { boton: string; mensaje: string }[]; anotado: string; urgente: string };
}

export type ClaveUltra = "aire" | "rodamiento" | "tablero";

/** Un punto donde se escucha. `x` es su lugar en el recorrido, de 0 a 100. */
interface PuntoUltra {
  id: string;
  nombre: string;
  x: number;
  nivel: number;
}
/** Con dos partes en `respuesta`, la primera va en naranja. */
export interface EstadoUltra {
  respuesta: string[];
  apoyo: string;
}
export interface FugaUltra extends PuntoUltra {
  /** Sin él, ahí no hay fuga. */
  hacer?: string;
}
export interface PuertaUltra extends PuntoUltra {
  oye: string;
}
/** Un motor después de cada disparo de grasa. */
export interface DisparoUltra extends EstadoUltra {
  disparos: number;
  nivel: number;
  enlace?: Liga;
  /** Después de la liga. */
  sigue?: string;
  /** Lo que pidió el rodamiento, cuando ya se sabe. */
  pide?: string;
}
export interface MotorUltra {
  id: "motor3" | "motor8";
  nombre: string;
  calendario: number;
  estados: DisparoUltra[];
  nota: string;
}
export interface RenglonUltra {
  id: "tablero" | "motor8" | "motor3" | "conexion" | "manguera" | "filtro";
  donde: string;
  hacer: string;
  cuando: string;
  listo: boolean;
  /** Al volver a medir, en lugar de `cuando`. */
  sigue: string;
}

/** Análisis de Ultrasonido, contado desde lo que la planta ya avisa y nadie oye. Los niveles son ilustrativos. Cada `nota` llega al formulario y a WhatsApp. */
export interface ServiceUltrasonido {
  formulario: { texto: string };
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    apoyo: string;
    ruido: { quita: string; pregunta: string; listo: string; senales: { id: ClaveUltra; nombre: string }[]; alt: string; altListo: string };
    foto: GaleriaFoto;
  };
  juego: {
    titulo: string;
    resalte: string;
    texto: string;
    rotulo: string;
    decibeles: string;
    oir: string;
    callar: string;
    recreado: string;
    sinSonido: string;
    otraVez: string;
    boton: string;
    confirma: string;
    aire: {
      nombre: string;
      corto: string;
      siguiente: string;
      control: string;
      entre: string;
      puntos: FugaUltra[];
      /** Uno por cada fuga encontrada, de ninguna a todas. */
      estados: (EstadoUltra & { id: string })[];
      sube: string;
      energia: Remarcado & { enlace: Liga };
      seguridad: string;
      alt: string;
      nota: string;
    };
    rodamiento: {
      nombre: string;
      corto: string;
      disparo: string;
      otroMas: string;
      elige: string;
      normal: string;
      grafica: string;
      calendario: string;
      pide: string;
      disparos: string;
      seguridad: string;
      motores: MotorUltra[];
      alt: string;
    };
    tablero: {
      nombre: string;
      corto: string;
      siguiente: string;
      control: string;
      placa: string;
      puertas: PuertaUltra[];
      /** Antes de oírla, ya oída y en la libranza. */
      estados: (EstadoUltra & { id: string })[];
      limite: string;
      quien: string;
      /** En lugar de las dos anteriores, cuando ya se abrió. */
      enLibranza: string;
      abre: string;
      sinEnergia: string;
      pasos: string[];
      alt: string;
      altLibranza: string;
      nota: string;
    };
  };
  lista: {
    titulo: string;
    resalte: string;
    texto: string;
    hoja: string;
    rotulo: string;
    vistas: { id: "hoy" | "despues"; boton: string; cuenta: string }[];
    tachado: string;
    /** En el orden en que se atienden. */
    renglones: RenglonUltra[];
    cierre: string;
    quien: string;
    idap: Renglon;
    cotiza: string;
    clientes: string;
  };
  carrusel: CarruselFotos;
  cierre: ServiceSensores["cierre"];
}

export type ClaveIntegral = "bomba" | "reductor" | "motor";
export type TecnicaIntegral = "aceite" | "ultrasonido" | "vibraciones" | "termografia";
/** "bueno" es como viene escrito en la ficha real; en los ejemplos se dice "bien". */
export type EstadoIntegral = "bien" | "bueno" | "observacion" | "precaucion" | "alarma";
export type DecisionIntegral = "atender" | "programar" | "vigilar" | "bien";

/** Lo que llega de una técnica. */
export interface ReporteIntegral {
  tecnica: TecnicaIntegral;
  estado: EstadoIntegral;
  dice: string;
  /** En qué error se cae si solo se lee este: lo que harías y lo que falta. */
  solo: string;
  /** Lo mismo en dos o tres palabras, ya con los demás. */
  junto: string;
}

export interface MaquinaIntegral {
  id: ClaveIntegral;
  nombre: string;
  corto: string;
  /** Etiqueta de la pestaña cuando los datos son de una ficha real. */
  real?: string;
  junta: string;
  /** Por qué son tres y no cuatro. */
  son?: string;
  /** En lugar de `ilustrativo`, al pie de la mesa. */
  rotulo?: string;
  /** Foto real, en lugar del dibujo. */
  foto?: string;
  /** En el orden en que normalmente se ve la falla. */
  reportes: ReporteIntegral[];
  respuesta: [string, string];
  /** Cuál de los dos renglones es la respuesta y va subrayado: 0 o 1. */
  subraya: number;
  decision: DecisionIntegral;
  urgencia: string;
  hacer: string;
  porque: string;
  /** `{ve}` se cambia por lo que toca de `ve`. */
  alt: string;
  ve: Partial<Record<TecnicaIntegral, string>> & { juntos: string };
  nota: string;
}

/** Las que piden algo, con su número en el tablero. */
export interface PideIntegral {
  n: number;
  tipo: "ventilador" | "bomba" | "motor" | "compresor" | "reductor";
  nombre: string;
  hacer: string;
}

/** Diagnóstico Integral, contado desde los reportes que no coinciden. Los ejemplos son ilustrativos; el motor es una ficha real. Cada `nota` llega al formulario y a WhatsApp. */
export interface ServiceIntegral {
  formulario: { texto: string };
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    apoyo: string;
    papeles: { invita: string; rotulo: string; etiqueta: string };
    foto: GaleriaFoto;
  };
  juego: {
    titulo: string;
    resalte: string;
    texto: string;
    pregunta: string;
    invita: string;
    contesta: string;
    separa: string;
    /** `{maquina}` se cambia por el nombre corto de la siguiente. */
    sigue: string;
    estados: Record<EstadoIntegral, string>;
    tecnicas: Record<TecnicaIntegral, string>;
    rotulos: { urgencia: string; hacer: string; porque: string };
    ilustrativo: string;
    seguridad: { fuerte: string; texto: string };
    boton: string;
    confirma: string;
    maquinas: MaquinaIntegral[];
  };
  lista: {
    titulo: string;
    resalte: string;
    texto: string;
    rotulo: string;
    alt: string;
    /** El último es el de las que están bien: trae `cuantas` en lugar de máquinas. */
    grupos: { id: DecisionIntegral; nombre: string; maquinas?: PideIntegral[]; cuantas?: number; hacer?: string }[];
    cierre: string;
    quien: string;
    idap: Renglon;
    cotiza: string;
    clientes: string;
  };
  carrusel: CarruselFotos;
  cierre: ServiceSensores["cierre"];
}

/** Lo que se puede tocar en "¿Cuál transformador lo necesita?". Las dos últimas van solas. */
export type CondicionGases = "planta" | "solo" | "gases" | "horno" | "seco" | "nada";
export type RespuestaGases = "vacio" | "monitor" | "primero" | "otra" | "ambos" | "nada" | "seco";
export type DibujoGases = "vacio" | "monitor" | "muestra" | "ambos" | "seco";

/** Un mes del ejemplo: lo que pasa adentro del tanque y lo que sabe cada quien. */
export interface MesGases {
  nombre: string;
  corto: string;
  marca?: "muestra" | "aviso";
  /** En partes por millón. */
  etileno: number;
  acetileno: number;
  /** Cuántos gases se pintan en el aceite, de 0 a 80. */
  puntos: number;
  /** Qué tan caliente está la conexión, de 0 a 4. */
  calor: number;
  grande: [string, string];
  sin: { papel: string; sello: EstadoIntegral; dice: string; texto: string };
  con: { sello: EstadoIntegral; dice: string; texto: string };
  alt: string;
}

/** Análisis de Gases Disueltos en Línea, contado desde el hueco entre dos muestras. El ejemplo es ilustrativo. */
export interface ServiceGases {
  formulario: { texto: string };
  apertura: {
    titulo: string;
    resalte: string;
    frase: string;
    apoyo: string;
    hojas: { etiqueta: string; invita: string; rotulo: string; sabes: string; noSabes: string; sr: { sabes: string; noSabes: string } };
    alt: string;
  };
  calendario: {
    titulo: string;
    resalte: string;
    texto: string;
    control: string;
    anterior: string;
    siguiente: string;
    marcas: Record<"muestra" | "aviso", string>;
    margen: string;
    tanque: string;
    gases: { etileno: string; acetileno: string; unidad: string };
    sin: string;
    con: string;
    /** En qué mes empieza, contando desde cero. */
    abre: number;
    meses: MesGases[];
    /** Lo que se lee en voz alta con cada mes; las llaves se cambian por sus textos. */
    lee: string;
    limite: [string, string];
    rotulo: string;
  };
  aviso: {
    titulo: string;
    resalte: string;
    barra: { que: string; cuando: string; equipo: string; estado: string };
    cambio: { titulo: string; grande: string; serie: number[]; dias: [string, string]; alt: string };
    puede: { titulo: string; grande: string; texto: string; alt: string };
    hacer: { titulo: string; pasos: string[] };
    confirma: { fuerte: string; texto: string };
    urge: { fuerte: string; texto: string };
    rotulo: string;
  };
  cual: {
    titulo: string;
    resalte: string;
    texto: string;
    /** `nota` es lo que llega al formulario; `sola`, que al tocarla se sueltan las demás. */
    opciones: { id: CondicionGases; boton: string; nota?: string; sola?: boolean }[];
    razones: Record<"gases" | "planta" | "horno" | "solo", string>;
    respuestas: Record<RespuestaGases, { grande: string; texto?: string; boton: string; dibujo: DibujoGases; enlace?: { texto: string; href: string } }>;
    salvo: { cubre: string; espera: string };
    urge: string;
    /** `{lista}` se cambia por lo que tocó. */
    notas: { base: string } & Record<"monitor" | "otra" | "ambos" | "nada" | "seco", string>;
    alt: Record<DibujoGases, string>;
    confirma: [string, string];
    idap: Renglon;
    clientes: string;
  };
  fotos: { titulo: string; resalte: string; lista: { src: string; alt: string }[] };
  cierre: ServiceSensores["cierre"];
}

/** Lo que se toca en la planta: cinco equipos y la puerta de quien ya tiene sensores. */
export type EquipoContinuo = "bomba" | "tablero" | "transformador" | "banda" | "respaldo" | "tengo";

export interface RespuestaContinuo {
  grande: string;
  texto: string;
  /** Antes de tocar nada no hay con qué vigilar todavía. */
  etiqueta?: string;
  con?: { nombre: string; donde: string; enlace: string; href: string }[];
  nota?: string;
  notaEnlace?: { texto: string; href: string };
  /** Lo que se lee sobre el dibujo: qué se mide y cuánto. */
  lectura?: [string, string][];
  boton?: string;
}

/** Monitoreo Continuo, contado desde los días en que la ruta no pasa: qué vigilar siempre, con qué y qué no. Los ejemplos son ilustrativos. */
export interface ServiceContinuo {
  formulario: { texto: string };
  apertura: { titulo: string; resalte: string; frase: [string, string]; apoyo: string; botones: [string, string]; dia: string; otros: string; rotulo: string; alt: string };
  planta: {
    titulo: string;
    resalte: string;
    texto: string;
    grupo: string;
    ver: string;
    opciones: { id: EquipoContinuo; boton: [string, string] }[];
    respuestas: Record<EquipoContinuo | "vacio", RespuestaContinuo>;
    /** Antes de tocar nada, las cinco páginas a la vista y con el mismo tamaño. */
    directo: { titulo: string; enlaces: { texto: string; href: string }[] };
    espera: string;
    criterio: [string, string];
    limite: [string, string];
    rotulo: string;
    alt: Record<EquipoContinuo | "vacio", string>;
    sinJs: string;
  };
  /** Lo que llega al formulario, y las opciones que ya van marcadas ahí. */
  notas: Record<EquipoContinuo, { nota: string; interes: string[] }>;
  aviso: {
    titulo: string;
    resalte: string;
    texto: string;
    antes: { titulo: string; que: string; duda: string };
    despues: { titulo: string } & Record<"es" | "grave" | "hacer" | "quien", string>;
    /** Sin elegir, y en los que no traen el suyo, se ve el de la bomba. */
    casos: Partial<Record<EquipoContinuo, CasoContinuo>> & { bomba: CasoContinuo };
    grave: [string, string];
    dato: string;
    rotulo: string;
    /** Cuando lo elegido no lleva sensor y el aviso es de otro equipo. */
    rotuloOtro: string;
    lee: string;
  };
  campo: {
    titulo: string;
    resalte: string;
    idap: { texto: string; enlace: string; href: string; fin: string };
    clientes: string;
    fotos: { src: string; pie: string; alt: string }[];
  };
  cierre: ServiceSensores["cierre"];
}

export interface CasoContinuo {
  equipo: string;
  cuando: string;
  valor: string;
  estado: "Precaución" | "Crítico";
  es: string;
  grave: string;
  hacer: string;
  quien: string;
}

/** Las cinco alarmas de la noche, por el equipo que avisa. */
export type AlarmaRemoto = "arranque" | "despegado" | "tablero" | "ventilador" | "par";
/** Lo que quien lee ya tiene instalado. */
export type TieneRemoto = "sensores" | "camaras" | "dos" | "nada";

export interface AlarmaNoche {
  id: AlarmaRemoto;
  hora: string;
  equipo: string;
  origen: string;
  midio: string;
  /** Primera línea de la respuesta, según lo que haya elegido. */
  si: string;
  no: string;
  grande: string;
  como: string;
  hizo: string;
  sello: string;
  tono: "nadie" | "visita" | "manana" | "llamada";
  lector: string;
  /** Lo que se rotula en la gráfica chica sobre el dibujo. */
  trazo: { mide: string; marcas: string[] };
  /** Las tres fases del tablero, como las ve la cámara. */
  fases?: string[];
  telefono?: string;
}

export interface OpcionTiene {
  id: TieneRemoto;
  nombre: string;
  grande: string;
  texto: string;
  boton?: string;
  enlaces?: { texto: string; href: string }[];
  /** Lo que llega escrito al formulario y a WhatsApp. */
  mensaje: string;
  whatsapp: string;
}

/** Diagnóstico Remoto, contado como una noche de guardia: quién abre cada alarma y qué se hace con ella. Los ejemplos son ilustrativos. */
export interface ServiceRemoto {
  apertura: {
    titulo: string;
    resalte: string;
    frase: string[];
    apoyo: string;
    dato: string;
    botones: { cotizar: string; whatsapp: string };
    whatsappMessage: string;
    rotulo: string;
    lector: string;
  };
  guardia: {
    titulo: string;
    resalte: string;
    texto: string;
    rotulo: string;
    horas: string;
    pregunta: string;
    si: string;
    no: string;
    siguiente: string;
    cierre: string;
    repetir: string;
    etiquetas: { como: string; hizo: string };
    alarmas: AlarmaNoche[];
    final: { grande: string; texto: string; boton: string; enlace: { texto: string; href: string }; lector: string };
    anuncio: { elegida: string; respuesta: string };
  };
  caso: {
    titulo: string;
    resalte: string;
    rotulo: string;
    pasos: { dia: string; titulo: string; texto: string }[];
    espera: string;
    resultado: { antes: string; despues: string; unidad: string; lector: string };
    grafica: {
      normal: string;
      limite: string;
      aviso: string;
      llamada: string;
      cambio: string;
      unidad: string;
      dia: string;
      base: number;
      banda: number[];
      tope: number;
      /** Un valor por día; `null` el día del cambio, sin dato. */
      serie: (number | null)[];
      hitos: { aviso: number; llamada: number; cambio: number; comprueba: number };
      lector: string;
    };
    nota: string;
  };
  oferta: {
    titulo: string;
    resalte: string;
    columnas: { titulo: string; texto: string; foto: { src: string; alt: string } }[];
    idap: { texto: string; enlace: string; href: string };
    tienes: { pregunta: string; grupo: string; opciones: OpcionTiene[] };
    clientes: string;
  };
  cierre: ServiceSensores["cierre"];
  sinJs: string;
}
