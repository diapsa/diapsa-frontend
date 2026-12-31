import datos from "@/data/seguridad-de-ductos.json";
import Precaucion from "../acusticos/Precaucion";

/** Lo urgente va antes que el dibujo y sin botón junto: si está pasando, aquí no se busca ni se cotiza. */
export default function Ahora() {
  const { fuerte, texto } = datos.ahora;
  return (
    <aside id="ahora" data-despeja aria-label={fuerte} className="w-full bg-[#fff0d3] py-3.5 text-primary">
      <div className="mx-auto flex max-w-7xl items-center gap-3.5 px-5 sm:px-6 lg:gap-5">
        <Precaucion className="h-10 w-10" />
        <p className="text-pretty text-lg leading-snug">
          <strong className="font-extrabold tracking-tight">{fuerte}</strong> {texto}
        </p>
      </div>
    </aside>
  );
}
