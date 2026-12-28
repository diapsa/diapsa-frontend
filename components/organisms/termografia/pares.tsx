import Image from "next/image";
import type { CSSProperties } from "react";

/**
 * Los pares reales: la foto y su termograma, puestos en el mismo lugar. Las
 * medidas dicen dónde cae el termograma sobre la foto, en por ciento de ella.
 * Lo que se ve no se tocó: solo se recortó y se taparon placas y etiquetas.
 */

const CARPETA = "/images/servicios/termografia-infrarroja/";

interface Medidas {
  foto: string;
  termica: string;
  ancho: number;
  alto: number;
  /** Izquierda, arriba, ancho y alto del termograma, en por ciento de la foto. */
  lugar: [number, number, number, number];
}

export const PARES = {
  contactor: { foto: "contactor-foto.webp", termica: "contactor-termica.webp", ancho: 1120, alto: 840, lugar: [0, 0, 100, 100] },
  bombas: { foto: "bombas-foto.webp", termica: "bombas-termica.webp", ancho: 1280, alto: 1120, lugar: [20.16, 23.64, 66.99, 67.56] },
  arrancadores: { foto: "arrancadores-foto.webp", termica: "arrancadores-termica.webp", ancho: 960, alto: 840, lugar: [18.06, 37.75, 77.37, 55.68] },
} satisfies Record<string, Medidas>;

export type ClavePar = keyof typeof PARES;

interface ParProps {
  cual: ClavePar;
  /** Describe las dos imágenes. */
  alt: string;
  sizes: string;
  /** Qué parte del termograma se ve: es un clip-path, por ejemplo "inset(0 40% 0 0)". Sin él, completo. */
  recorte?: string;
  preload?: boolean;
}

/** La foto con su termograma encima. El recorte dice cuánto se ve. */
export default function Par({ cual, alt, sizes, recorte = "inset(0 0 0 0)", preload }: ParProps) {
  const { foto, termica, ancho, alto, lugar }: Medidas = PARES[cual];
  const [left, top, width, height] = lugar.map((v) => `${v}%`);
  const caja: CSSProperties = { left, top, width, height, clipPath: recorte };
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: `${ancho} / ${alto}` }}>
      <Image src={CARPETA + foto} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" />
      <div className="absolute" style={caja}>
        <Image src={CARPETA + termica} alt="" fill sizes={sizes} preload={preload} className="object-fill" />
      </div>
    </div>
  );
}
