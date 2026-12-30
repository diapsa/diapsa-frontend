import datos from "@/data/deteccion-gas.json";
import Precaucion from "../acusticos/Precaucion";

/** Lo urgente va antes que el juego y sin botón junto: con una fuga activa no se busca ni se cotiza. */
export default function Huele() {
  const { fuerte, texto } = datos.huele;
  return (
    <aside id="huele" data-despeja aria-label={fuerte} className="w-full bg-[#fff0d3] py-3.5 text-primary lg:py-4">
      <div className="mx-auto flex max-w-7xl items-start gap-3.5 px-5 sm:px-6 lg:items-center lg:gap-5">
        <Precaucion className="h-10 w-10" />
        <p className="text-pretty text-lg leading-snug">
          <strong className="font-extrabold tracking-tight lg:block lg:text-xl lg:leading-snug">{fuerte}</strong> {texto}
        </p>
      </div>
    </aside>
  );
}
