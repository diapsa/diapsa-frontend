import Link from "next/link";
import type { ClaveUltra, ServiceUltrasonido } from "@/types/servicio";
import { NBSP } from "./textos";

/** Al pie del marco y siempre a la vista: cuánto cuesta la fuga y lo que toca a la seguridad. */
export default function Franjas({ juego: { aire, rodamiento, tablero }, id, libranza = false }: { juego: ServiceUltrasonido["juego"]; id: ClaveUltra; libranza?: boolean }) {
  return (
    <div className="flex items-center bg-[#fff0d3] px-5 py-3 text-base leading-snug lg:min-h-[4.75rem] lg:px-7">
      {id === "aire" && (
        <p className="text-pretty">
          <strong className="text-lg font-extrabold leading-snug tracking-tight lg:text-xl lg:leading-snug">{NBSP(aire.energia.fuerte)}</strong> {NBSP(aire.energia.texto)}{" "}
          <Link href={aire.energia.enlace.href} prefetch={false} className="font-bold underline decoration-secondary-dark decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:inline-block max-lg:py-2 lg:whitespace-nowrap">
            {aire.energia.enlace.texto}
          </Link>
        </p>
      )}
      {id === "rodamiento" && <p className="text-pretty text-lg font-extrabold leading-snug tracking-tight lg:text-xl lg:leading-snug">{NBSP(rodamiento.seguridad)}</p>}
      {id === "tablero" && libranza && <p className="text-pretty text-lg font-extrabold leading-snug tracking-tight lg:text-xl lg:leading-snug">{NBSP(tablero.enLibranza)}</p>}
      {id === "tablero" && !libranza && (
        <p className="text-pretty">
          <strong className="text-lg font-extrabold leading-snug tracking-tight">{NBSP(tablero.quien)}</strong> {NBSP(tablero.limite)}
        </p>
      )}
    </div>
  );
}
