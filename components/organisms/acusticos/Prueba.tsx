import type { ServiceAcusticos } from "@/types/servicio";
import { BotonOir, Escena } from "./controles";
import { ANTES, HOY } from "./datos";
import Trazo from "./Trazo";

/** La única prueba de la página: cómo sonaba y cómo suena. Con lo que se contesta "¿cómo lo sabes?". Los trazos dicen lo mismo sin sonido. */
export default function Prueba({ sabes, sonido }: { sabes: ServiceAcusticos["junta"]["hoja"]["sabes"]; sonido: ServiceAcusticos["sonido"] }) {
  const { botones, nombres, alt } = sabes;
  return (
    <div className="space-y-2">
      {[ANTES, HOY].map((s, k) => {
        const clave = `prueba:${k}`;
        return (
          <Escena key={clave} clave={clave} className="grid grid-cols-[10.5rem_minmax(0,1fr)] items-center gap-x-4">
            <BotonOir clave={clave} nombre={nombres[k]} que={s} textos={sonido} lleno={k === 1}>{botones[k]}</BotonOir>
            {/* sin JavaScript no hay botón: el trazo conserva su nombre */}
            <p className="au-sin hidden text-base font-bold leading-tight">{botones[k]}</p>
            <Trazo s={s} titulo={alt[k]} />
          </Escena>
        );
      })}
    </div>
  );
}
