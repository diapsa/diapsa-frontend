import Image from "next/image";
import Link from "next/link";
import Bandera from "../atoms/Bandera";
import mapa from "@/data/mapa-paises.json";
import presencia from "@/data/presencia-mexico.json";

/**
 * InicioMapa
 * El mapa de rutas de la portada, en lugar del globo en canvas (Emiliano,
 * 2026-12-24: "el mapa no me agrada, se traba mucho"; de dos propuestas eligió
 * esta, la plana, y pidió sumar Guatemala y Costa Rica).
 *
 * No hay nada que se pueda trabar: es componente de servidor, sin canvas, sin
 * JavaScript en el navegador, sin filtros ni máscaras animadas. La tierra es
 * una imagen aparte (public/images/mapa-paises.svg) y encima va un SVG ligero
 * con los países, las rutas y los nombres. Solo cambia la opacidad al pasar el
 * cursor, y con movimiento reducido, sin transición.
 *
 * Todo lo dibuja docs/designs/mapa-paises.py. Un país nuevo necesita su nombre
 * en data/presencia-mexico.json (y en docs/designs/mapa-mexico.py, que lo
 * escribe), su contorno en docs/designs/contornos-paises.json, su punto en
 * SITIOS de mapa-paises.py, su bandera en atoms/Bandera y su entrada en
 * ROTULOS. Los países chicos (r > 0) van ampliados dentro de un círculo en su propio lugar.
 */

type Pais = { cx: number; cy: number; r: number; d: string; islas?: string };
const FIGURAS = mapa.paises as Record<string, Pais>;
const PAISES = ["México", ...presencia.internacional].filter((p) => FIGURAS[p]);
const ESTADOS = presencia.estados.filter((e) => e.trabajamos).length;
const BASE = FIGURAS["México"];

/**
 * arco: cuánto se abre la ruta hacia el Atlántico (negativo, al Pacífico), en
 * abanico para que ninguna se cruce. x, y: el nombre; hasta: su línea guía;
 * menudo: va sin círculo, con punto chico y borde oscuro que lo separa del
 * vecino; corto: el nombre en celular, si completo no cabe sobre el mar.
 */
const ROTULOS: Record<string, { arco: number; x: number; y: number; hasta?: number; menudo?: boolean; derecha?: boolean; corto?: string }> = {
  Guatemala: { arco: 10, x: 296, y: 192, hasta: 337, menudo: true },
  "Costa Rica": { arco: 40, x: 314, y: 212, hasta: 361, menudo: true },
  "Panamá": { arco: 42, x: 334, y: 231, hasta: 390, menudo: true },
  Ecuador: { arco: 92, x: 365, y: 284 },
  "República Dominicana": { arco: 34, x: 496, y: 155, derecha: true, corto: "Rep. Dominicana" },
  Uruguay: { arco: 200, x: 547, y: 442, derecha: true },
  Argentina: { arco: 236, x: 402, y: 505, hasta: 441 },
  "España": { arco: 84, x: 684, y: 72, hasta: 711 },
};

// Los chicos al final: su círculo va encima del vecino.
const CAPAS = PAISES.map((p, i) => ({ p, i, f: FIGURAS[p] })).sort((a, b) => a.f.r - b.f.r);

// Al pasar por un país, en la lista o en el mapa, se atenúan las rutas y los
// nombres de los demás. Con México no: de ahí salen todas.
const CSS = PAISES.map((_, i) => {
  const pasa = `.mapa-p:has([data-pais="${i}"]:hover)`;
  return `${pasa} li[data-pais="${i}"]{color:#fc9f01}${i ? `${pasa} .mapa-p-p:not([data-pais="${i}"]){opacity:.25}` : ""}`;
}).join("");

const red = (v: number) => Math.round(v * 10) / 10;

/** Ruta desde Saltillo al centro del país, o a la orilla de su círculo. */
function ruta({ cx: x, cy: y, r }: Pais, arco: number) {
  const largo = Math.hypot(x - BASE.cx, y - BASE.cy);
  const cx = (x + BASE.cx) / 2 + ((y - BASE.cy) / largo) * arco;
  const cy = (y + BASE.cy) / 2 - ((x - BASE.cx) / largo) * arco;
  const k = r / Math.hypot(cx - x, cy - y);
  return `M${BASE.cx} ${BASE.cy}Q${red(cx)} ${red(cy)} ${red(x + (cx - x) * k)} ${red(y + (cy - y) * k)}`;
}

const GUIA = "#9db9c9";
const NOMBRE = "fill-white text-[19px] font-bold md:text-[15px]";
const GRUPO = "mapa-p-p transition-opacity duration-200 motion-reduce:transition-none";

export default function InicioMapa() {
  return (
    <section
      id="mapa"
      className="mapa-p relative w-full overflow-hidden bg-[#002338] py-12 text-white lg:flex lg:h-[540px] lg:flex-col lg:justify-center lg:py-0 xl:h-[560px] 2xl:h-[620px]"
      aria-labelledby="mapa-titulo"
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-6">
        <div className="pointer-events-auto lg:w-[300px] xl:w-[400px]">
          <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary">Dónde operamos</span>
          <h2 id="mapa-titulo" className="text-3xl font-extrabold leading-tight xl:text-4xl">
            TRABAJAMOS EN <span className="whitespace-nowrap text-secondary">{PAISES.length} PAÍSES</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 xl:text-lg">
            Salimos de nuestra base en Saltillo a plantas de {ESTADOS} estados de México y atendemos proyectos en otros {PAISES.length - 1} países.
          </p>
        </div>
      </div>

      {/* El mapa: en celular y tableta va entre el texto y la lista; en escritorio ocupa todo el fondo. */}
      <div className="relative my-6 aspect-[603/560] overflow-hidden md:aspect-[900/560] lg:absolute lg:inset-0 lg:my-0 lg:aspect-auto">
        <div className="absolute left-[-28.5%] top-0 aspect-[1240/560] w-[205.6%] md:left-[-8%] md:w-[137.8%] lg:left-[calc(50%-307px)] lg:h-full lg:w-auto xl:left-[calc(50%-300px)]">
          <Image src="/images/mapa-paises.svg" alt="" width={mapa.ancho} height={mapa.alto} unoptimized className="absolute inset-0 h-full w-full max-w-none" />
          <svg viewBox={`0 0 ${mapa.ancho} ${mapa.alto}`} className="absolute inset-0 h-full w-full" role="img" aria-label={`Mapa de los países donde opera DIAPSA, con rutas desde la base en Saltillo: ${PAISES.join(", ")}`}>
            <defs>
              {/* Las rutas salen tenues de Saltillo, donde se juntan, y llegan plenas. */}
              <radialGradient id="mapa-p-ruta" gradientUnits="userSpaceOnUse" cx={BASE.cx} cy={BASE.cy} r={150}>
                <stop stopColor="#fff" stopOpacity={0.5} />
                <stop offset="1" stopColor="#fff" />
              </radialGradient>
            </defs>
            {CAPAS.map(({ p, i, f }) => (
              <g key={p} data-pais={i}>
                {f.r > 0 && <circle cx={f.cx} cy={f.cy} r={f.r} fill="#001526" stroke="#fff" strokeWidth={1.4} />}
                <path d={f.d} fill="#fc9f01" stroke={ROTULOS[p]?.menudo ? "#002338" : "#fff"} strokeWidth={0.8} strokeLinejoin="round" />
                {f.islas && <path d={f.islas} fill="#fc9f01" />}
              </g>
            ))}
            {CAPAS.map(({ p, i, f }) => {
              const t = ROTULOS[p];
              if (!t) return null;
              return (
                <g key={p} data-pais={i} className={GRUPO}>
                  <path d={ruta(f, t.arco)} fill="none" stroke="url(#mapa-p-ruta)" strokeWidth={1.5} strokeLinecap="round" />
                  {!f.r && <circle cx={f.cx} cy={f.cy} r={t.menudo ? 2.2 : 3.4} fill="#fff" stroke="#002338" strokeWidth={t.menudo ? 1 : 1.4} />}
                  {t.hasta && <path d={`M${t.x + 6} ${t.y - 5}H${t.hasta}`} stroke={GUIA} strokeWidth={1} />}
                  <text x={t.x} y={t.y} textAnchor={t.derecha ? "start" : "end"} className={NOMBRE}>
                    {t.corto ? (
                      <>
                        <tspan className="max-md:hidden">{p}</tspan>
                        <tspan className="md:hidden">{t.corto}</tspan>
                      </>
                    ) : (
                      p
                    )}
                  </text>
                </g>
              );
            })}
            {/* La base */}
            <g data-pais={0}>
              <circle cx={BASE.cx} cy={BASE.cy} r={9} fill="#002338" />
              <circle cx={BASE.cx} cy={BASE.cy} r={5} fill="#fff" />
              <text x={188} y={162} className={`${NOMBRE} md:hidden`}>
                México
              </text>
              <path d="M258 156H284" stroke={GUIA} strokeWidth={1} className="md:hidden" />
              <g className="max-md:hidden">
                <path d={`M226 ${BASE.cy}H242`} stroke={GUIA} strokeWidth={1} />
                <text x={220} y={BASE.cy + 1} textAnchor="end" className="fill-white text-[19px] font-extrabold">
                  México
                </text>
                <text x={220} y={BASE.cy + 18} textAnchor="end" className="fill-[#d9e2e8] text-[14px] font-semibold">
                  Base en Saltillo
                </text>
              </g>
            </g>
          </svg>
        </div>
      </div>

      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-6">
        <div className="pointer-events-auto lg:w-[340px] xl:w-[430px]">
          <ul className="flex flex-wrap gap-x-4 gap-y-3 text-sm font-semibold md:max-w-[600px] lg:mt-5">
            {PAISES.map((p, i) => (
              <li key={p} data-pais={i} className="inline-flex items-center gap-2 transition-colors motion-reduce:transition-none">
                <Bandera pais={p} />
                {p}
              </li>
            ))}
          </ul>
          <Link
            href="/contacto?motivo=servicios"
            prefetch={false}
            className="mt-7 inline-flex items-center gap-2 whitespace-nowrap rounded-xs bg-secondary px-6 py-3 font-bold text-primary transition-colors hover:bg-white"
          >
            Cuéntanos dónde está tu planta
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
