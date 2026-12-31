import Image from "next/image";
import Link from "next/link";
import comun from "../ductos.module.css";
import css from "./aviso.module.css";
import { DIAS, type Dia } from "./tipos";

/** El lugar de ese día, con lo que se vería o con quien va a buscarlo. */
export default function Foto({ dia }: { dia: Dia }) {
  const { id, foto: f } = dia;
  return (
    <figure key={id} className={comun.aparece}>
      <div className={css.foto}>
        <Image src={f.src} alt={f.alt} fill sizes="(min-width: 80rem) 46rem, (min-width: 64rem) 55vw, 100vw" style={{ objectPosition: f.lugar }} className="object-cover" />
        {f.sello && <p className={css.sello}>{f.sello}</p>}
        {f.lupa && (
          <div className={css.lupa}>
            <Image src={f.lupa.src} alt={f.lupa.alt} fill sizes="13rem" className="object-cover" />
          </div>
        )}
      </div>
      <figcaption className="grid">
        {DIAS.map((x) => x.id !== id && <Pie key={x.id} dia={x} molde />)}
        <Pie dia={dia} />
      </figcaption>
    </figure>
  );
}

/** Lo que se ve y a dónde leer más. `molde` solo aparta el lugar del pie más largo. */
const Pie = ({ dia: { foto, enlace }, molde }: { dia: Dia; molde?: boolean }) => (
  <div aria-hidden={molde || undefined} className={`col-start-1 row-start-1 flex flex-wrap content-start items-center justify-between gap-x-5 pt-2 text-base leading-snug ${molde ? "invisible" : ""}`}>
    <span className="text-pretty py-0.5">{foto.pie}</span>
    {enlace && (
      <Link
        href={enlace.href}
        prefetch={false}
        className="-my-1 inline-flex min-h-11 items-center whitespace-nowrap font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {enlace.texto}
      </Link>
    )}
  </div>
);
