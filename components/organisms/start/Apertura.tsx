import Image from "next/image";
import Link from "next/link";
import datos from "@/data/diapsa-start.json";
import { SITE_CONFIG } from "@/lib/constants";

/** La pregunta y su respuesta en la misma vista: quién usa el equipo que se compró. */
export default function Apertura() {
  const { apertura: a, migas } = datos;
  const boton = "inline-flex min-h-13 flex-1 items-center justify-center rounded-xs px-7 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none";
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-30 sm:px-6 md:pt-34 lg:grid lg:grid-cols-[minmax(0,1fr)_29rem] lg:items-center lg:gap-x-12 lg:pb-9 lg:pt-38 xl:grid-cols-[minmax(0,1fr)_30rem]">
        <div>
          <nav aria-label="Migas de pan">
            <ol className="flex flex-wrap gap-x-2 text-sm font-medium text-white/90">
              {["/", "/servicios"].map((href, i) => (
                <li key={href} className="flex gap-x-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  <Link href={href} prefetch={false} className="transition-colors hover:text-secondary">
                    {migas[i]}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-3 text-[clamp(2rem,10.6vw,4rem)] font-extrabold uppercase leading-[.95] tracking-[-.045em] lg:mt-5 lg:text-[clamp(3.25rem,6.7vw,6.5rem)] lg:leading-[.94]">
            {a.titulo} <span className="text-secondary">{a.resalte}</span>
          </h1>
          <p className="mt-3 text-[1.5rem] font-extrabold leading-tight tracking-tight lg:mt-6 lg:text-[2.125rem] lg:leading-[1.15]">
            {a.frase.map((f) => (
              <span key={f} className="block text-balance">
                {f}{" "}
              </span>
            ))}
          </p>
          <p className="mt-2 max-w-[33rem] text-pretty text-lg leading-snug text-white/90 lg:mt-4 lg:text-xl lg:leading-snug">{a.apoyo}</p>
          <div className="mt-4 flex max-w-[27rem] gap-3 lg:mt-7">
            <a href="#contacto" className={`${boton} bg-secondary text-primary hover:bg-white`}>
              {a.botones.cotizar}
            </a>
            <a href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(a.whatsappMessage)}`} target="_blank" rel="noopener noreferrer" className={`${boton} border-2 border-white hover:bg-white hover:text-primary`}>
              {a.botones.whatsapp}
            </a>
          </div>
        </div>
        <figure data-despeja className="max-lg:-mx-5 max-lg:mt-5 sm:max-lg:mx-auto sm:max-lg:max-w-[40rem]">
          <div className="relative aspect-[16/10] lg:aspect-[788/716]">
            <Image src={a.foto.celular} alt={a.foto.alt} fill priority sizes="(min-width: 64rem) 1px, 100vw" className="object-cover lg:hidden" />
            <Image src={a.foto.src} alt={a.foto.alt} fill priority sizes="(min-width: 64rem) 30rem, 1px" className="object-cover max-lg:hidden" />
          </div>
          <figcaption className="mt-2.5 text-right text-sm leading-none text-white/90 max-lg:px-5 sm:max-lg:px-0">{a.rotulo}</figcaption>
        </figure>
      </div>
    </header>
  );
}
