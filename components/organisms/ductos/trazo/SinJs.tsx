import { cartel } from "./medidas";
import { EVENTOS, TEXTOS as T } from "./tipos";

/** Sin botones que tocar, los cuatro eventos con sus dos maneras de enterarse. */
export function TrazoSinJs() {
  return (
    <>
      {/* dentro de noscript, next/image no aporta nada: basta la imagen */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cartel("excava-vigilancia")} alt={EVENTOS[0].vigilancia.alt} width={1280} height={800} loading="lazy" className="mt-4 h-auto w-full max-w-3xl border-2 border-primary bg-white" />
      <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{T.sinJs}</h3>
      <ul className="mt-3 grid gap-5 text-lg leading-snug lg:grid-cols-2">
        {EVENTOS.map((v) => (
          <li key={v.id} className="border-t-2 border-primary pt-3">
            <strong className="block text-xl font-extrabold tracking-tight">{v.boton.join(" ")}</strong>
            {T.modo.patrulla}: {v.patrulla.grande} {v.patrulla.texto}
            <span className="mt-1 block">
              {T.modo.vigilancia}: {v.vigilancia.grande} {T.etiquetas.quien}: {v.vigilancia.quien.join(" ")} {T.etiquetas.llega}: {v.vigilancia.llega} {T.etiquetas.hace}: {v.vigilancia.hace}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
