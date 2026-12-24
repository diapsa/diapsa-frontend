import Image from "next/image";
import Link from "next/link";
import Bandera from "../atoms/Bandera";
import mapa from "@/data/mapa-paises-a.json";
import presencia from "@/data/presencia-mexico.json";

/**
 * MapaPaisesA
 * Los países donde opera DIAPSA como una maqueta inclinada. Sustituye al globo,
 * que se trababa (Emiliano, 2026-12-24): aquí el navegador no calcula nada.
 * La perspectiva ya viene resuelta de docs/designs/mapa-paises-a.py, que
 * escribe la placa con la tierra (public/images/mapa-paises-a.svg) y las piezas,
 * los arcos y el lugar de cada ficha (data/mapa-paises-a.json).
 *
 * La lista de países sale de data/presencia-mexico.json. Un país nuevo
 * necesita su contorno en docs/designs/globo-paises.py, su renglón en FICHAS
 * del script y su bandera en atoms/Bandera.
 */

const NOMBRES = ["México", ...presencia.internacional];
const PAISES = mapa.paises.filter((p) => NOMBRES.includes(p.pais));
const ESTADOS = presencia.estados.filter((e) => e.trabajamos).length;

const pct = (v: number, total: number) => `${((100 * v) / total).toFixed(2)}%`;

// De qué lado del poste va la ficha, para que no se encimen.
const LADO: Record<string, string> = {
  centro: "-translate-x-1/2",
  der: "-translate-x-px",
  izq: "-translate-x-[calc(100%-1px)]",
};

// Al pasar por una ficha o su pieza se atenúan las demás, menos México, de
// donde sale el arco. Solo CSS.
const RESALTE = PAISES.slice(1)
  .map((_, i) => `#mapa:has([data-pieza="${i + 1}"]:hover) [data-pieza]:not([data-pieza="0"],[data-pieza="${i + 1}"])`)
  .join(",");

export default function MapaPaisesA() {
  const base = PAISES[0];
  return (
    <section
      id="mapa"
      className="relative w-full overflow-hidden text-white"
      style={{ background: "radial-gradient(75% 85% at 52% 50%, #0b4a70 0%, rgba(8, 62, 95, .75) 50%, rgba(0, 38, 59, 0) 100%) #00263b" }}
      aria-labelledby="mapa-titulo"
    >
      <style>{`[data-pieza]{transition:opacity .2s}${RESALTE}{opacity:.35}`}</style>
      {/* Desde tableta el texto va sobre el Pacífico, debajo de México; el margen lo alinea con los demás apartados (max-w-7xl). */}
      <div className="relative mx-auto max-w-[1480px] md:pb-[165px] lg:pb-12 xl:pb-0">
        <div className="relative z-10 px-6 pt-12 md:absolute md:bottom-0 md:left-0 md:w-[372px] md:pt-0 md:pb-10 lg:w-[540px] lg:pb-9 xl:left-[max(0px,calc(50%-683px))] xl:w-[600px] xl:pb-11 xl:pl-16">
          <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary lg:mb-2">Dónde operamos</span>
          <h2 id="mapa-titulo" className="text-3xl font-extrabold leading-tight xl:text-4xl">
            TRABAJAMOS EN <span className="whitespace-nowrap text-secondary">{PAISES.length} PAÍSES</span>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/85 md:mt-3 md:text-base xl:text-lg">
            Salimos de nuestra base en Saltillo a plantas de {ESTADOS} estados de México y atendemos proyectos en otros {PAISES.length - 1} países.
          </p>
          <Link
            href="/contacto?motivo=servicios"
            prefetch={false}
            className="mt-7 inline-flex items-center gap-2 rounded-xs bg-secondary px-6 py-3 font-bold text-primary transition-colors hover:bg-white md:mt-5"
          >
            Cuéntanos dónde está tu planta
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* En pantallas chicas se recorta la orilla izquierda, que es puro mar. */}
        <div
          className="relative mt-8 -ml-[10%] w-[112%] md:mt-0 md:-ml-[9%] md:w-[110%] lg:ml-0 lg:w-full"
          style={{ aspectRatio: `${mapa.ancho} / ${mapa.alto}` }}
          role="img"
          aria-label={`Mapa de los países donde opera DIAPSA: ${PAISES.map((p) => p.pais).join(", ")}. La base está en Saltillo, México.`}
        >
          <Image
            src="/images/mapa-paises-a.svg"
            alt=""
            width={mapa.anchoPlaca}
            height={mapa.alto}
            unoptimized
            loading="lazy"
            className="absolute top-0 left-0 h-full max-w-none"
            style={{ width: pct(mapa.anchoPlaca, mapa.ancho) }}
          />

          <svg viewBox={`0 0 ${mapa.ancho} ${mapa.alto}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="mapa-cima" x1="0" y1="0" x2="0.25" y2="1">
                <stop offset="0" stopColor="#fbab2c" />
                <stop offset="1" stopColor="#ec8b00" />
              </linearGradient>
              {/* México, la base, va un tono más claro que los demás. */}
              <linearGradient id="mapa-base" x1="0" y1="0" x2="0.25" y2="1">
                <stop offset="0" stopColor="#ffcf73" />
                <stop offset="1" stopColor="#fc9f01" />
              </linearGradient>
              <linearGradient id="mapa-arco">
                <stop offset="0" stopColor="#ffe2b0" stopOpacity={0.35} />
                <stop offset="0.6" stopColor="#ffe2b0" />
              </linearGradient>
            </defs>
            {PAISES.map((p, i) => (
              <g key={p.pais} data-pieza={i} strokeLinejoin="round">
                <path d={p.sombra} fill="#8a4a00" stroke="#8a4a00" strokeWidth={0.6} />
                <path d={p.luz} fill="#b96800" stroke="#b96800" strokeWidth={0.6} />
                <path data-cima="" d={p.cima} fill={i ? "url(#mapa-cima)" : "url(#mapa-base)"} stroke="#ffd894" strokeWidth={0.8} />
              </g>
            ))}
            {/* Los estados de México con trabajo. */}
            <path className="max-sm:hidden" d={mapa.estados} stroke="#7a4100" strokeWidth={1} />
            <path className="max-sm:hidden" d={mapa.cabezas} stroke="#fff" strokeWidth={4.6} strokeLinecap="round" />
            {PAISES.map((p, i) =>
              p.arco ? <path key={p.pais} data-pieza={i} data-arco="" d={p.arco} fill="none" stroke="url(#mapa-arco)" strokeWidth={1.6} strokeLinecap="round" /> : null,
            )}
            {PAISES.map((p, i) => (
              <g key={p.pais} data-pieza={i}>
                <path d={`M${p.x} ${p.y}V${p.y - p.poste}`} stroke="#fff" strokeWidth={1.6} />
                <ellipse cx={p.x} cy={p.y} rx={i ? 3.6 : 5.5} ry={i ? 2.1 : 3.2} fill="#fff" stroke="#7a4100" strokeWidth={1} />
              </g>
            ))}
          </svg>

          <span
            className="pointer-events-none absolute -mt-[7px] -ml-[12px] h-[14px] w-[24px] animate-ping rounded-[50%] border-2 border-white [animation-duration:2.8s] motion-reduce:hidden"
            style={{ left: pct(base.x, mapa.ancho), top: pct(base.y, mapa.alto) }}
            aria-hidden="true"
          />

          {PAISES.map((p, i) => (
            <span
              key={p.pais}
              data-ficha
              data-pieza={i}
              aria-hidden="true"
              className={`absolute flex -translate-y-full items-center gap-1.5 rounded-[3px] xl:gap-2 bg-white p-[3px] font-bold whitespace-nowrap text-primary sm:py-1 sm:pr-2 sm:pl-1 xl:py-1.5 xl:pr-3 xl:pl-1.5 ${i ? "text-xs xl:text-[13px]" : "text-sm xl:text-base"} ${LADO[p.lado]}`}
              style={{ left: pct(p.x, mapa.ancho), top: pct(p.y - p.poste, mapa.alto) }}
            >
              <Bandera pais={p.pais} className="h-auto w-[18px] sm:w-5 xl:w-7" />
              <span className="hidden leading-tight sm:block">
                {p.pais}
                {i === 0 && <span className="block text-xs font-medium text-primary/80">Base en Saltillo</span>}
              </span>
            </span>
          ))}
        </div>

        {/* En celular los nombres no caben sobre el mapa: la lista es la leyenda. */}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 px-6 pt-7 pb-10 text-sm font-semibold sm:hidden">
          {PAISES.map((p) => (
            <li key={p.pais} className="flex items-center gap-2.5 leading-tight">
              <Bandera pais={p.pais} />
              {p.pais}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
