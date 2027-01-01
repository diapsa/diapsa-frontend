export type Estado = "alarma" | "precaucion" | "observacion" | "bueno";

/** Aparte de textos.json para que otras páginas usen las figuras sin traerse todo ese archivo. */
export const ESTADOS: Record<Estado, string> = { alarma: "Alarma", precaucion: "Precaución", observacion: "Observación", bueno: "Bueno" };
