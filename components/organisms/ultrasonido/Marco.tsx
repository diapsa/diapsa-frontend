import type { ReactNode, Ref } from "react";
import type { ClaveUltra, ServiceUltrasonido } from "@/types/servicio";
import Franjas from "./Franjas";

export const BOTON = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xs border-2 border-primary px-2 text-base font-bold leading-[1.1] max-lg:tracking-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-5";

/** La acción de cada opción, en marino. Mientras trabaja no pierde el foco. */
export function Accion({ children, alTocar, espera = false, ref }: { children: ReactNode; alTocar: () => void; espera?: boolean; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button ref={ref} type="button" aria-disabled={espera || undefined} onClick={() => !espera && alTocar()} className={`${BOTON} bg-primary text-white hover:bg-secondary hover:text-primary`}>
      {children}
    </button>
  );
}

interface Props {
  id: ClaveUltra;
  juego: ServiceUltrasonido["juego"];
  lectura: ReactNode;
  escena: ReactNode;
  barra: ReactNode;
  lado: ReactNode;
  /** El tablero ya está abierto y sin energía. */
  libranza?: boolean;
}

/**
 * El marco es el mismo en las tres opciones. En computadora, el dibujo a la
 * izquierda; en celular, la respuesta arriba del dibujo para ver las dos cosas
 * mientras se mueve el detector.
 */
export default function Marco({ id, juego, lectura, escena, barra, lado, libranza }: Props) {
  return (
    <div className="us-js grid border-2 border-primary max-lg:-mx-5 max-lg:border-x-0 sm:max-lg:-mx-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto]">
      <div id="us-respuesta" className="lg:col-start-2 lg:row-start-1">
        {lectura}
      </div>
      <div className="flex flex-col justify-end overflow-hidden bg-[#e8f1f8] max-lg:min-h-[calc(54.45vw+7.125rem)] lg:col-start-1 lg:row-span-2 lg:row-start-1">
        {escena}
        <div className="relative z-10 flex min-h-15 items-center gap-1.5 border-t-2 border-primary bg-white px-5 py-1.5 sm:px-6 lg:min-h-16 lg:gap-3 lg:px-5">{barra}</div>
      </div>
      <div className="border-primary bg-white px-5 py-4 sm:px-6 lg:col-start-2 lg:row-start-2 lg:border-l-2 lg:px-7 max-lg:border-t-2">{lado}</div>
      <div className="border-t-2 border-primary lg:col-span-2">
        <Franjas juego={juego} id={id} libranza={libranza} />
      </div>
    </div>
  );
}
