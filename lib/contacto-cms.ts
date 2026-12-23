import type { Motivo } from "@/lib/contacto-opciones";
import type { ContactFormType } from "@/types/contact";

/**
 * Lo que eligió el visitante, en la forma que el CMS acepta (2026-12-22).
 *
 * El CMS rechaza la solicitud completa si trae un campo que no conoce, un
 * asunto fuera de su lista o un mensaje de menos de 10 o más de 255
 * caracteres (app/Enums/ContactFormType.php en diapsa-cms). Los formularios
 * mandaban cosas que no pasaban y el contacto se perdía sin aviso: todo el de
 * /contacto, y en el de la portada los motivos "equipos", "proveedor" y
 * "otro" y la página de gas. Por eso la traducción vive aquí, en un solo
 * lugar, y los dos formularios la usan.
 *
 * - Servicios y cursos: formulario "main", cada selección en su campo.
 * - Equipos: también "main", porque es el único tipo sin tope para la lista de
 *   lo que pide. Cada equipo va como "Cotizar equipo: ...", para que en el CMS
 *   se lea como lo que es y la respuesta la dé una persona.
 * - Proveedor, otro o sin motivo: "general", con el motivo al inicio del
 *   mensaje.
 *
 * La palabra "cotizar" o "cotización" en equipos, proveedor y otro no es
 * adorno: el CMS no contesta solo lo que la trae (PrimerContacto::PIDE_PRECIO).
 * Sin ella, a un proveedor que ofrece "capacitación en vibraciones" le saldría
 * sola la respuesta de cursos con temario. No quitarla sin poner ese freno allá.
 */

const TOPE = 255;
const MINIMO_MAIN = 10;

/** Sin las llaves vacías: el CMS las guardaría como null y luego no deja editar el contacto. */
const sinVacios = (campos: Record<string, string>) => Object.fromEntries(Object.entries(campos).filter(([, v]) => v !== ""));

/** Corta en el tope sin partir un emoji: medio emoji deja ilegible toda la solicitud. */
const recortar = (t: string) => t.slice(0, TOPE).replace(/[\uD800-\uDBFF]$/, "");

const PREFIJO: Partial<Record<Motivo, string>> = {
  proveedor: "[Proveedor: no marcó cotización] ",
  otro: "[Otro motivo: no marcó cotización] ",
};

type Pedido = {
  motivo: Motivo | "";
  intereses: string[];
  mensaje: string;
  /** Datos extra que van al inicio del mensaje, como el perfil de la página de gas. */
  perfil?: string;
};

/** Cuántos caracteres puede escribir el visitante sin que el CMS rechace el mensaje. */
export function topeDeMensaje(motivo: Motivo | "", largoDelPerfil = 0): number {
  const prefijo = motivo ? (PREFIJO[motivo]?.length ?? 0) : 0;
  return TOPE - prefijo - (largoDelPerfil ? largoDelPerfil + 1 : 0);
}

export function paraElCms({ motivo, intereses, mensaje, perfil = "" }: Pedido): {
  form_type: ContactFormType;
  custom_fields: Record<string, string>;
} {
  const escrito = mensaje.trim();
  const lista = intereses.join(", ");

  if (motivo === "servicios" || motivo === "cursos" || motivo === "equipos") {
    // Un mensaje muy corto ("Urge") también se rechaza: se completa con su rótulo.
    const conMinimo = !perfil && escrito && [...escrito].length < MINIMO_MAIN ? `Mensaje: ${escrito}` : escrito;
    const equipos = intereses.length ? intereses.map((i) => `Cotizar equipo: ${i}`).join(", ") : "Cotizar equipo: por definir";
    return {
      form_type: "main",
      custom_fields: sinVacios({
        subject: motivo === "cursos" ? "cursos" : "servicios",
        coursesOfInterest: motivo === "cursos" ? lista : "",
        servicesOfInterest: motivo === "servicios" ? lista : motivo === "equipos" ? equipos : "",
        message: recortar([perfil, conMinimo].filter(Boolean).join(" ")),
        isProvider: "false",
        prefered_contact: "email",
      }),
    };
  }

  return {
    form_type: "general",
    custom_fields: sinVacios({
      message: recortar(`${motivo ? (PREFIJO[motivo] ?? "") : ""}${escrito}`.trim()),
      prefered_contact: "email",
    }),
  };
}
