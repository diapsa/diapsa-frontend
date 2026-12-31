import Image from "next/image";
import Link from "next/link";
import comun from "../ductos.module.css";
import css from "./aviso.module.css";
import type { Dia } from "./tipos";

/** El lugar de ese día, con lo que se vería o con quien va a buscarlo. */
export default function Foto({ dia: { id, foto: f, enlace } }: { dia: Dia }) {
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
      <figcaption className="flex flex-wrap items-center justify-between gap-x-5 pt-2 text-base leading-snug">
        <span className="text-pretty py-0.5">{f.pie}</span>
        {enlace && (
          <Link
            href={enlace.href}
            className="-my-1 inline-flex min-h-11 items-center whitespace-nowrap font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {enlace.texto}
          </Link>
        )}
      </figcaption>
    </figure>
  );
}
