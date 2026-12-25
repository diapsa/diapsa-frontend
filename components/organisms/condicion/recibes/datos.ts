/**
 * El hallazgo que sigue Recibes en las tres entregas. Son datos de ejemplo
 * (el apartado lo dice a la vista); los rangos de aceleración son los del
 * informe integral de DIAPSA.
 */
export const HALLAZGO = {
  equipo: "Bomba de alimentación\u00a02",
  falla: "Daño en el rodamiento del lado acoplado",
  alarma: "Alarma en vibraciones",
  valor: "2.4\u00a0g",
  ruta: "Ruta\u00a05",
  acciones: ["Cambiar el rodamiento del lado acoplado", "Revisar la alineación al terminar"],
};

export type Entrega = "aviso" | "informe" | "historial";

export const ENTREGAS: { id: Entrega; corto: string; nombre: string; cuando: string; frase: string }[] = [
  { id: "aviso", corto: "Aviso", nombre: "Aviso inmediato", cuando: "Durante el recorrido", frase: "Si un equipo está en riesgo, no esperas el informe." },
  { id: "informe", corto: "Informe", nombre: "Informe de la ruta", cuando: "Al cerrar la ruta", frase: "Llévalo a gerencia. Elige un número para acercar." },
  { id: "historial", corto: "Historial", nombre: "Historial en línea", cuando: "Siempre, en IDAP", frase: "Cada ruta se compara con la anterior, equipo por equipo." },
];

/** Los cuatro puntos de la hoja, en el orden en que se leen. */
export const PUNTOS = [
  { nombre: "El equipo", frase: "Con su foto. Nadie va a la bomba equivocada." },
  { nombre: "La severidad", frase: "Un color y una prioridad. Sabes qué va primero." },
  { nombre: "La evidencia", frase: "El pico de la falla y el punto caliente, a la vista." },
  { nombre: "Las recomendaciones", frase: "Qué hacer y en qué orden. Sin interpretar gráficas." },
];

export const COLOR = { bueno: "#15803d", precaucion: "#ffd500", alarma: "#c81e1e" };

/** Aceleración en g por ruta. La ruta 5 es la del informe; la 6, la siguiente. */
export const RUTAS = [0.4, 0.5, 0.6, 1.3, 2.4, 0.4];
