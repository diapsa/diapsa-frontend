import datos from "@/data/deteccion-gas.json";

const { toca, notas, cta } = datos;

export type Base = "aldia" | "atrasado" | "sin" | "planta";
/** Con qué se busca, si ya lo dijo. */
export type Con = "ogi" | "laser" | "duda";
export interface Eleccion {
  base?: Base;
  /** También quiere un punto con vigilancia; puede ir solo. */
  punto: boolean;
  con?: Con;
}
type Clave = keyof typeof toca.respuestas;

/** Lo que contesta la página a lo elegido, y lo que llega al formulario y a WhatsApp. */
export function decide({ base, punto, con }: Eleccion) {
  const clave = (base && punto ? `${base}+punto` : (base ?? (punto ? "punto" : "vacio"))) as Clave;
  const { grande, boton } = toca.respuestas[clave];
  const junta = (n: typeof notas.formulario) => {
    if (!base && !con) return punto ? n.punto : undefined;
    return [base ? n[base] : con && n.solo[con], base && con && n.con[con], punto && n.tambien].filter(Boolean).join(" ");
  };
  return {
    clave,
    grande,
    boton,
    texto: base ? toca.respuestas[base].texto : punto ? "" : toca.respuestas.vacio.texto,
    /* las tres del sector hidrocarburos dibujan rondas cada tres meses */
    salvedad: base && base !== "planta" ? toca.salvedad : undefined,
    vigila: punto ? toca.vigila : undefined,
    alt: [toca.alt[base ?? (punto ? "punto" : "vacio")], base && punto && toca.alt.punto].filter(Boolean).join(" "),
    ppciem: toca.opciones.find((o) => o.id === base)?.ppciem,
    nota: junta(notas.formulario),
    whatsapp: junta(notas.whatsapp) ?? cta.whatsapp,
  };
}
