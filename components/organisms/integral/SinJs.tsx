import type { ClaveIntegral, ServiceIntegral } from "@/types/servicio";
import Hoja from "./Hoja";
import type { Dibujo } from "./Maquinas";
import { IconoTecnica, Signo } from "./signos";

/** Sin JavaScript no hay papeles que juntar: las tres máquinas se leen seguidas, lo que dijo cada técnica y la respuesta. */
export default function SinJs({ juego, dibujos }: { juego: ServiceIntegral["juego"]; dibujos: Record<ClaveIntegral, Dibujo> }) {
  return (
    <div className="mt-6 border-2 max-lg:-mx-3 border-primary bg-[#dfe9f0]">
      {juego.maquinas.map((m) => (
        <div key={m.id} className="px-3 pb-6 pt-4 not-first:border-t-2 not-first:border-primary lg:px-5">
          <h3 className="text-2xl font-extrabold tracking-tight">{m.nombre}</h3>
          <p className="text-base font-bold leading-snug">{m.rotulo ?? juego.ilustrativo}</p>
          {m.son && <p className="text-base leading-snug">{m.son}</p>}
          <ul className="my-3 grid gap-2 text-lg leading-snug">
            {m.reportes.map((r) => (
              <li key={r.tecnica} className="flex items-start gap-2">
                <IconoTecnica de={r.tecnica} className="h-6 w-6" />
                <Signo de={r.estado} className="h-6 w-6" />
                <span>
                  <strong>
                    {juego.tecnicas[r.tecnica]}: {juego.estados[r.estado]}.
                  </strong>{" "}
                  {r.dice}
                </span>
              </li>
            ))}
          </ul>
          <Hoja m={m} juego={juego} dibujo={dibujos[m.id]} />
        </div>
      ))}
    </div>
  );
}
