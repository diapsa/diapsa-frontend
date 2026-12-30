import Image from "next/image";
import datos from "@/data/deteccion-gas.json";
import AlAparecer from "../aceite/AlAparecer";
import Titulo from "../balanceo/Titulo";
import { NBSP } from "../ultrasonido/textos";
import { Recorte } from "./Acercamiento";
import { Carcasa, Guias } from "./Camara";
import type { Con } from "./decide";
import { MARCO, PLANO } from "./medidas";
import Pide from "./Pide";
import css from "./gas.module.css";

const { maneras } = datos;
type Opcion = (typeof maneras.opciones)[number];

/** El mismo pedazo de la instalación en las dos pantallas: la brida que fuga y hacia dónde se va el gas. */
const V = { x: 456, y: 40, w: 256, h: 142 };
const CUADRO = `${V.x} ${V.y} ${V.w} ${V.h}`;
const [X, Y] = PLANO.ancho.fugas.brida.sale;
const pct = (n: number, de: number) => `${((n / de) * 100).toFixed(2)}%`;

/** De dónde viene el sonido, con el color que le pone la cámara, y el rayo del láser hasta ahí. */
function Laser() {
  const rayo = `M${X - 74} ${V.y + V.h + 4}L${X} ${Y + 1}`;
  return (
    <svg viewBox={CUADRO} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="fg-punto">
          <stop offset="0" stopColor="#e01b00" stopOpacity=".96" />
          <stop offset=".3" stopColor="#ff5a00" stopOpacity=".94" />
          <stop offset=".48" stopColor="#ffd800" stopOpacity=".9" />
          <stop offset=".64" stopColor="#2fd25a" stopOpacity=".82" />
          <stop offset=".8" stopColor="#1583ff" stopOpacity=".7" />
          <stop offset="1" stopColor="#1546ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`translate(${X} ${Y})`}>
        <ellipse rx="29" ry="24" fill="url(#fg-punto)" className={css.punto} />
      </g>
      <path d={rayo} pathLength="1" className={css.rayo} stroke="#fff" strokeWidth="5.4" />
      <path d={rayo} pathLength="1" className={css.rayo} stroke="#d0021b" strokeWidth="2.8" />
      <circle cx={X} cy={Y} r="4.6" fill="#d0021b" stroke="#fff" strokeWidth="1.8" className={css.toca} />
    </svg>
  );
}

/** La pantalla de cada equipo, sobre la misma brida. */
function Pantalla({ o }: { o: Opcion }) {
  const laser = o.id === "laser";
  const [W, H] = [V.w + 2 * MARCO, V.h + 2 * MARCO];
  return (
    <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
      <div role="img" aria-label={o.alt} className="absolute overflow-hidden" style={{ inset: `${pct(MARCO, H)} ${pct(MARCO, W)}` }}>
        <Recorte cuadro={CUADRO} gris={!laser} nube={laser ? undefined : "brida"} viva />
        {laser ? <Laser /> : <span className="absolute inset-0 shadow-[inset_0_0_40px_rgba(11,21,27,.42)]" />}
        <Guias w={V.w} h={V.h} />
        {laser ? (
          <span className={`${css.aviso} absolute`} style={{ left: pct(X - V.x, V.w), bottom: pct(V.y + V.h - Y + 23, V.h) }}>
            <span className="relative block -translate-x-1/2 whitespace-nowrap bg-primary px-3 py-2 text-base font-bold leading-none text-white after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-x-8 after:border-t-8 after:border-x-transparent after:border-t-primary lg:px-4 lg:py-2.5 lg:text-xl lg:leading-none">{o.pantalla}</span>
          </span>
        ) : (
          <span className="absolute right-[7.5%] top-[11%] flex items-center gap-2 bg-[#0b151b] px-2.5 py-1.5 text-base font-bold leading-none text-white lg:px-3 lg:py-2 lg:text-lg lg:leading-none">
            <span className="h-3 w-3 rounded-full bg-[#ff4a3d]" />
            {o.pantalla}
          </span>
        )}
      </div>
      <Carcasa w={V.w} h={V.h} mango={false} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

function Manera({ o }: { o: Opcion }) {
  return (
    <li className="flex flex-col border-2 border-primary bg-white p-2.5 lg:p-4">
      <div className="mb-2 flex items-center justify-between gap-3 md:min-h-12 lg:mb-3.5 lg:min-h-15 xl:min-h-10">
        <h3 className="text-lg font-extrabold leading-tight tracking-tight lg:text-2xl lg:leading-tight">{o.nombre}</h3>
        {o.sello && <p className="shrink-0 bg-[#ffd21f] px-2.5 py-2 text-base font-extrabold leading-none lg:px-3.5 lg:py-2.5 lg:text-xl lg:leading-none">{o.sello}</p>}
      </div>
      <AlAparecer>
        <Pantalla o={o} />
      </AlAparecer>
      <p className="mt-3 text-[1.625rem] font-extrabold leading-[1.08] tracking-[-.03em] lg:mt-4 lg:text-[2rem] lg:leading-[1.06] xl:text-[2.5rem] xl:leading-[1.04]">{NBSP(o.grande)}</p>
      <p className="mt-1 text-pretty text-lg leading-snug">{o.texto}</p>
      <div className="mt-2.5 flex flex-1 flex-col justify-between gap-3 border-t-2 border-primary/20 pt-2.5 xl:flex-row xl:items-center xl:gap-6">
        <p className="text-pretty text-lg leading-snug">{o.conviene}</p>
        <Pide con={o.id as Con} className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-5 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {o.boton}
        </Pide>
      </div>
    </li>
  );
}

/**
 * Maneras
 * La misma brida que fuga, vista con cámara OGI y con láser TDLAS: qué da cada
 * una y a quién le conviene. El láser cuesta menos; que lo acepte un PPCIEM se
 * confirma antes.
 */
export default function Maneras() {
  const { foto, ppciem, duda } = maneras;
  return (
    <section id="maneras" aria-labelledby="fg-maneras" className="w-full scroll-mt-16 bg-[#dfe9f0] py-8 text-primary lg:py-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="fg-maneras" titulo={maneras.titulo} resalte={maneras.resalte} />
        <ul data-despeja className="mt-4 grid gap-3 max-sm:-mx-2.5 md:grid-cols-2 lg:mt-5 lg:gap-5">
          {maneras.opciones.map((o) => (
            <Manera key={o.id} o={o} />
          ))}
        </ul>
        <div data-despeja className="mt-2 flex flex-wrap items-baseline justify-between gap-x-8">
          <p className="text-base leading-snug">{maneras.rotulo}</p>
          <p className="text-lg leading-snug">
            {duda[0]}{" "}
            <Pide con="duda" className="inline-block py-1 font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
              {duda[1]}
            </Pide>
          </p>
        </div>
        <div data-despeja className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-2 md:items-center lg:mt-5 lg:grid-cols-[5fr_7fr] lg:gap-x-12">
          <div className="relative aspect-[3/2] overflow-hidden max-sm:-mx-2.5">
            <Image src={foto.src} alt={foto.alt} fill sizes="(min-width: 1280px) 31rem, (min-width: 768px) 48vw, 100vw" className="object-cover object-bottom" />
          </div>
          <div>
            <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-[-.025em] lg:text-[2rem] lg:leading-tight">{ppciem[0]}</h3>
            <p className="mt-1 text-pretty text-lg leading-snug">{ppciem[1]}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
