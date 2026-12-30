/** Medidas de la instalación en sus dos acomodos: a lo ancho en computadora y en dos niveles en celular. */
export type XY = [number, number];
export type Fuga = "sello" | "brida" | "valvula";
export type Acomodo = "ancho" | "alto";

/** En el orden en que se atienden. */
export const FUGAS: Fuga[] = ["sello", "brida", "valvula"];

interface Plano {
  w: number;
  h: number;
  /** La pantalla de la cámara. */
  pantalla: { w: number; h: number };
  /** Dónde espera la cámara al cargar. */
  inicio: XY;
  /** De dónde sale el gas y dónde se centra la cámara al hallarlo, para que se vea hacia dónde se va. */
  fugas: Record<Fuga, { sale: XY; mira: XY }>;
}

export const PLANO: Record<Acomodo, Plano> = {
  ancho: {
    w: 1240,
    h: 430,
    pantalla: { w: 230, h: 172 },
    inicio: [352, 266],
    fugas: {
      sello: { sale: [936, 262], mira: [940, 194] },
      brida: { sale: [632, 119], mira: [564, 108] },
      valvula: { sale: [218, 164], mira: [252, 164] },
    },
  },
  alto: {
    w: 720,
    h: 600,
    pantalla: { w: 216, h: 162 },
    inicio: [300, 188],
    fugas: {
      sello: { sale: [558, 462], mira: [548, 400] },
      brida: { sale: [464, 88], mira: [402, 92] },
      valvula: { sale: [121, 122], mira: [152, 142] },
    },
  },
};

export const MARCO = 9;
/** Qué tan al centro de la pantalla tiene que quedar el origen para darla por hallada. */
const CENTRO = 0.7;
/** Un toque a menos de esto de una fuga lleva la cámara a ella. */
const CERCA = 90;

export const sujeta = (a: Acomodo, [x, y]: XY): XY => {
  const { w, h, pantalla: p } = PLANO[a];
  const [mx, my] = [p.w / 2 + MARCO, p.h / 2 + MARCO];
  return [Math.min(w - mx, Math.max(mx, x)), Math.min(h - my, Math.max(my, y))];
};

/** La fuga que la cámara tiene al centro, si hay. */
export const enPantalla = (a: Acomodo, [x, y]: XY) => {
  const { pantalla: p, fugas } = PLANO[a];
  return FUGAS.find((f) => Math.abs(fugas[f].sale[0] - x) < (p.w / 2) * CENTRO && Math.abs(fugas[f].sale[1] - y) < (p.h / 2) * CENTRO);
};

export const cercaDe = (a: Acomodo, [x, y]: XY) => {
  const lejos = (f: Fuga) => Math.hypot(PLANO[a].fugas[f].sale[0] - x, PLANO[a].fugas[f].sale[1] - y);
  const [f] = [...FUGAS].sort((p, q) => lejos(p) - lejos(q));
  return lejos(f) < CERCA ? f : undefined;
};
