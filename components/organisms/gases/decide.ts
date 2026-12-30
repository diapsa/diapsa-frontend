import type { CondicionGases, RespuestaGases, ServiceGases } from "@/types/servicio";

type Cual = ServiceGases["cual"];

/** Qué contesta la página. Con "Ya mostró gases" nunca sale que basta la muestra. */
function cualRespuesta(t: CondicionGases[]): RespuestaGases {
  if (!t.length) return "vacio";
  if (t.includes("seco")) return "seco";
  if (t.includes("nada")) return "nada";
  if (t.includes("gases")) return t.length === 1 ? "otra" : "ambos";
  return t.includes("solo") && (t.includes("planta") || t.includes("horno")) ? "primero" : "monitor";
}

const enLista = (p: string[]) => (p.length < 2 ? p.join("") : `${p.slice(0, -1).join(", ")} y ${p[p.length - 1]}`);

/** La respuesta completa a lo que tocó: lo grande, sus razones, si es urgente y la nota que llega al formulario. */
export function decide(cual: Cual, tocadas: CondicionGases[]) {
  const id = cualRespuesta(tocadas);
  const respuesta = cual.respuestas[id];
  const hay = (c: CondicionGases) => tocadas.includes(c);
  const { razones, salvo, notas } = cual;
  const textos = [
    hay("gases") && razones.gases,
    hay("planta") ? razones.planta : hay("horno") && razones.horno,
    hay("solo") && razones.solo,
    respuesta.texto,
    id === "monitor" && (hay("solo") ? salvo.espera : salvo.cubre),
  ].filter((x): x is string => !!x);
  const lista = enLista(cual.opciones.filter((o) => hay(o.id) && o.nota).map((o) => o.nota!));
  const nota = id === "vacio" ? undefined : id === "seco" || id === "nada" ? notas[id] : `${notas.base.replace("{lista}", lista)} ${notas[id === "primero" ? "monitor" : id]}`;
  return { id, ...respuesta, textos, urge: hay("gases"), nota };
}

/** Las que se suman se suman; las que van solas sueltan a las demás. */
export function alTocar(cual: Cual, tocadas: CondicionGases[], id: CondicionGases): CondicionGases[] {
  if (tocadas.includes(id)) return tocadas.filter((x) => x !== id);
  const sola = (c: CondicionGases) => !!cual.opciones.find((o) => o.id === c)?.sola;
  return sola(id) ? [id] : [...tocadas.filter((x) => !sola(x)), id];
}
