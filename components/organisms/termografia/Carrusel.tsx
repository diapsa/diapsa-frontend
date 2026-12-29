import type { CarruselFotos } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import TiraFotos from "./TiraFotos";

/** Fotos reales de la gente en planta. Lo usan Termografía, donde se alternan con las térmicas, y Vibraciones. */
export default function Carrusel({ carrusel }: { carrusel: CarruselFotos }) {
  return (
    <section id="fotos" className="w-full scroll-mt-16 overflow-x-clip bg-primary py-9 text-white lg:py-11 lg:[&_h2]:text-[2.5rem] xl:[&_h2]:text-[2.7rem] [&_h2>span]:block" aria-labelledby="tm-fotos-t">
      <TiraFotos carrusel={carrusel}>
        <Titulo id="tm-fotos-t" titulo={carrusel.titulo} resalte={carrusel.resalte} claro />
      </TiraFotos>
    </section>
  );
}
