import type { ServiceContinuo } from "@/types/servicio";
import Link from "next/link";

/** Sin botones que tocar, las seis respuestas en lista. */
export default function SinJs({ planta: p }: { planta: ServiceContinuo["planta"] }) {
  return (
    <>
      <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{p.sinJs}</h3>
      <ul className="mt-3 grid gap-5 text-lg leading-snug lg:grid-cols-2">
        {p.opciones.map(({ id, boton }) => {
          const r = p.respuestas[id];
          return (
            <li key={id} className="border-t-2 border-primary pt-3">
              {boton.join(" ")}
              <strong className="block text-2xl font-extrabold tracking-tight">{r.grande}</strong>
              {r.texto}
              {r.con?.map((c) => (
                <span key={c.nombre} className="mt-1 block">
                  {r.etiqueta}: {c.nombre}. {c.donde}{" "}
                  <Link href={c.href} prefetch={false} className="font-bold underline">
                    {c.enlace}
                  </Link>
                </span>
              ))}
              {r.nota}{" "}
              {r.notaEnlace && (
                <Link href={r.notaEnlace.href} prefetch={false} className="font-bold underline">
                  {r.notaEnlace.texto}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
