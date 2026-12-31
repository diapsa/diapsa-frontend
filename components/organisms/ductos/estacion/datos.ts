import { CARPETA } from "../medidas";
import lugares from "../escena/lugares.json";
import type { Equipo } from "../memoria";
import type { Dibujo, Tecnica } from "./Dibujos";
import textos from "./textos.json";

export const T = textos;
export type Datos = { id: Equipo; nombre: string; letrero: string; fichas: string[]; dibujos: Dibujo[]; medido: string; grande: string; tecnicas: Tecnica[]; dice: string };
export const EQUIPOS = textos.equipos as Datos[];
export const FOTO = (id?: Equipo) => `${CARPETA}/estacion${id ? `-${id}` : ""}.webp`;

const PUNTOS = lugares.estacion as Record<Equipo, number[]> & { tubo: number[][] };
/** Medio ancho del círculo que rodea a cada equipo, en por ciento del ancho del dibujo, y de qué lado lleva su letrero. */
const AROS: Record<Equipo, [radio: number, lado: 1 | -1]> = { ventilador: [13.4, -1], aceite: [9, 1], aire: [8.2, 1], tablero: [9.2, -1] };

/** Dónde queda cada equipo en el dibujo de 8:5, en por ciento: su centro, su círculo y la altura de su letrero, montado en la orilla. */
export const lugar = (id: Equipo) => {
  const [x, y] = PUNTOS[id];
  const [r, lado] = AROS[id];
  return { x, y, r, alto: y + lado * r * 1.6 };
};

/** El gas entra a la unidad y sale de ella: entre estas dos x va por dentro y no se dibuja, para no pasar encima de quien mide la bomba. */
const [ENTRA, SALE] = [38, 45.5];
const antes = PUNTOS.tubo.findIndex(([x]) => x > ENTRA);
const despues = PUNTOS.tubo.findIndex(([x]) => x > SALE);
const [[x0, y0], [x1, y1]] = PUNTOS.tubo.slice(despues - 1, despues + 1);
export const TUBOS = [PUNTOS.tubo.slice(0, antes), [[SALE, y0 + ((y1 - y0) * (SALE - x0)) / (x1 - x0)], ...PUNTOS.tubo.slice(despues)]].map((t) => t.map((p) => p.join(",")).join(" "));
