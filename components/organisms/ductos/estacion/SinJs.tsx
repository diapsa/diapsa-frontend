import { DibujoFicha } from "./Dibujos";
import { EQUIPOS, FOTO, T } from "./datos";

/** Sin botones que tocar: la estación a color y los cuatro equipos con sus tres fichas y cómo se corta la cadena. */
export function EstacionSinJs() {
  return (
    <>
      {/* dentro de noscript, next/image no aporta nada: basta la imagen */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={FOTO()} alt={T.lector.completa} width={1720} height={1075} loading="lazy" className="mt-4 h-auto w-full max-w-3xl bg-[#ccd7de]" />
      <ul className="mt-6 grid gap-x-8 gap-y-7 text-lg leading-snug lg:grid-cols-2">
        {EQUIPOS.map((e) => (
          <li key={e.id} className="border-t-2 border-primary pt-3">
            <h3 className="text-xl font-extrabold tracking-tight">{e.nombre}</h3>
            <ol className="mt-2 grid gap-1.5">
              {e.fichas.map((f, n) => (
                <li key={f} className="flex items-center gap-3 bg-[#edf3f6] px-3 py-2 font-bold leading-tight">
                  <span className="w-10 shrink-0">
                    <DibujoFicha de={e.dibujos[n]} />
                  </span>
                  {f}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xl font-extrabold tracking-tight">{e.grande}</p>
            <p className="mt-1">
              {T.mide}: {e.tecnicas.map((t) => T.tecnicas[t]).join(", ")}.
            </p>
            <p>
              {T.dice}: {e.dice}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-snug">{T.rotulo}</p>
    </>
  );
}
