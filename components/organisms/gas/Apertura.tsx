import Link from "next/link";
import datos from "@/data/deteccion-gas.json";
import { SITE_CONFIG } from "@/lib/constants";
import { Recorte } from "./Acercamiento";
import { Carcasa, Guias } from "./Camara";
import css from "./gas.module.css";

const { apertura, migas, cta, juego } = datos;
const RUTAS = ["/", "/servicios"];

/* el acercamiento a la brida, en unidades de la instalación */
const VISTA = { x: 450, y: 4, w: 268, h: 201 };
const PANTALLA = { x: 466, y: 38, w: 160, h: 128 };
const M = 9;
const pct = (n: number, de: number) => `${(n / de) * 100}%`;

/** La misma brida, media en la cámara y media a simple vista. */
function Brida() {
  const { x, y, w, h } = PANTALLA;
  const marco = { left: pct(x - M - VISTA.x, VISTA.w), top: pct(y - M - VISTA.y, VISTA.h), width: pct(w + 2 * M, VISTA.w), height: pct(h + 2 * M, VISTA.h) };
  return (
    <a href="#fg-caja" aria-label={`${apertura.alt} ${juego.resalte}.`} className="group block focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white">
      <div className="relative aspect-[16/11] overflow-hidden rounded-xs lg:aspect-[4/3]">
        <div className="absolute inset-x-0 top-0 aspect-[4/3]">
          <Recorte cuadro={`${VISTA.x} ${VISTA.y} ${VISTA.w} ${VISTA.h}`} />
          <div className={`${css.llega} absolute`} style={marco}>
            <div className="absolute overflow-hidden" style={{ left: pct(M, w + 2 * M), top: pct(M, h + 2 * M), width: pct(w, w + 2 * M), height: pct(h, h + 2 * M) }}>
              <Recorte cuadro={`${x} ${y} ${w} ${h}`} gris nube="brida" viva />
              <span className="absolute inset-0 shadow-[inset_0_0_40px_rgba(11,21,27,.42)]" />
              <Guias w={w} h={h} />
            </div>
            <Carcasa w={w} h={h} className="absolute inset-x-0 top-0 h-auto w-full" />
            <p className="absolute bottom-full left-[8%] -mb-px whitespace-nowrap bg-secondary px-3 py-2 text-base font-bold leading-none text-primary lg:px-4 lg:py-2.5 lg:text-lg lg:leading-none">{apertura.camara}</p>
          </div>
        </div>
        <p className="absolute bottom-0 right-0 bg-primary px-3 py-2 text-base font-bold leading-none text-white lg:px-4 lg:py-2.5 lg:text-lg lg:leading-none">{apertura.vista}</p>
      </div>
    </a>
  );
}

/** El gas se va y a simple vista no se nota: la misma brida lo enseña de las dos maneras. */
export default function Apertura() {
  const boton = "inline-flex min-h-13 flex-1 items-center justify-center rounded-xs px-7 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none";
  return (
    <header className="relative w-full overflow-hidden bg-primary text-white">
      <div className="mx-auto max-w-7xl px-5 pb-5 pt-30 sm:px-6 md:pt-34 lg:grid lg:grid-cols-[minmax(0,1fr)_27rem] lg:items-center lg:gap-10 lg:pb-7 lg:pt-36 xl:grid-cols-[minmax(0,1fr)_33rem]">
        <div className="relative z-10">
          <nav aria-label="Migas de pan">
            <ol className="flex flex-wrap gap-x-2 text-sm font-medium text-white/90">
              {migas.map((m, i) => (
                <li key={m} className={`flex gap-x-2 ${RUTAS[i] ? "" : "max-sm:sr-only"}`}>
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {RUTAS[i] ? (
                    <Link href={RUTAS[i]} prefetch={false} className="transition-colors hover:text-secondary">
                      {m}
                    </Link>
                  ) : (
                    <span aria-current="page">{m}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-3 text-[clamp(1.6rem,8.6vw,4rem)] font-extrabold uppercase leading-none tracking-[-.045em] lg:mt-5 lg:text-[clamp(2.4rem,4.2vw,3.75rem)] lg:leading-[.96]">
            <span className="whitespace-nowrap">{apertura.titulo}</span> <span className="block text-secondary">{apertura.resalte}</span>
          </h1>
          <p className="mt-3 text-[1.375rem] font-extrabold leading-tight tracking-tight lg:mt-5 lg:text-[1.875rem] lg:leading-tight">
            {apertura.frase.split(/(?<=\.) /).map((f) => (
              <span key={f} className="block">
                {f}{" "}
              </span>
            ))}
          </p>
          <p className="mt-2 max-w-[33rem] text-pretty text-lg leading-snug text-white/90 lg:mt-3 lg:text-xl lg:leading-snug">{apertura.apoyo}</p>
          <div className="mt-4 flex max-w-[27rem] gap-3 lg:mt-7">
            <a href="#contacto" className={`${boton} bg-secondary text-primary hover:bg-white`}>
              {apertura.botones[0]}
            </a>
            <a href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(cta.whatsapp)}`} target="_blank" rel="noopener noreferrer" className={`${boton} border-2 border-white hover:bg-white hover:text-primary`}>
              {apertura.botones[1]}
            </a>
          </div>
        </div>
        <div data-despeja className="mx-auto w-full max-w-[33rem] max-lg:mt-5">
          <Brida />
          <p className="mt-2 text-right text-sm leading-none text-white/90">{apertura.rotulo}</p>
        </div>
      </div>
    </header>
  );
}
