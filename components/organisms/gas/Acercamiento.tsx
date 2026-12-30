import type { ReactNode } from "react";
import { Carcasa, Guias } from "./Camara";
import { MARCO, PLANO, type Fuga, type XY } from "./medidas";
import Nube from "./Nube";
import { COLOR, GRIS } from "./solidos";

/** Un pedazo de la instalación, a color o como lo ve la cámara. */
export function Recorte({ cuadro, gris, nube, viva, className = "" }: { cuadro: string; gris?: boolean; nube?: Fuga; viva?: boolean; className?: string }) {
  return (
    <svg viewBox={cuadro} preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 h-full w-full ${className}`} style={gris ? GRIS : COLOR} aria-hidden="true">
      <use href="#fg-ancho" />
      {nube && <Nube fuga={nube} acomodo="ancho" viva={viva} />}
    </svg>
  );
}

/** Un poco más bajo que la pantalla del juego: caben la pieza y hacia dónde se va el gas. */
const [w, h] = [PLANO.ancho.pantalla.w, 146];
/** Dónde se centra en cada pieza. */
const CENTRO: Record<Fuga, XY> = { sello: [938, 230], brida: [572, 108], valvula: [246, 170] };
export const cuadroDe = (f: Fuga) => `${CENTRO[f][0] - w / 2} ${CENTRO[f][1] - h / 2} ${w} ${h}`;

/** La pantalla de la cámara, detenida sobre una pieza. */
export default function Acercamiento({ children, dice, alt, className = "" }: { children: ReactNode; dice?: ReactNode; alt: string; className?: string }) {
  const lado = (n: number, de: number) => `${(n / de) * 100}%`;
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${w + 2 * MARCO} / ${h + 2 * MARCO}` }}>
      <div className="absolute overflow-hidden" style={{ inset: `${lado(MARCO, h + 2 * MARCO)} ${lado(MARCO, w + 2 * MARCO)}` }}>
        <div role="img" aria-label={alt} className="absolute inset-0">
          {children}
          <Guias w={w} h={h} />
        </div>
        {dice}
      </div>
      <Carcasa w={w} h={h} mango={false} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
