import Image from "next/image";
import Link from "next/link";
import Bandera from "../atoms/Bandera";
import mapa from "@/data/diplomado-mapa.json";
import presencia from "@/data/presencia-mexico.json";

/**
 * InicioMapa
 * El mapa de los países donde opera DIAPSA, de vuelta en la portada
 * (Emiliano, 2026-12-23). El anterior (InicioPresencia) salió el 2026-11-15
 * porque traía un segundo formulario y tres cifras sin fuente; este lleva
 * solo el mapa y los países.
 *
 * Los países y los estados salen de data/presencia-mexico.json (lista de
 * Emiliano, 2026-09-28) y las coordenadas de data/diplomado-mapa.json. La
 * tierra es una imagen aparte (public/images/mapa-paises.svg, los mismos
 * puntos recortados a VISTA) para no cargar mil círculos en el HTML.
 */

const VISTA = { x: 20, y: 85, ancho: 760, alto: 600 };
const COORDS = mapa.paises as unknown as Record<string, [number, number]>;
const PAISES = ["México", ...presencia.internacional];
const ESTADOS = presencia.estados.filter((e) => e.trabajamos).length;

// De qué lado del punto va el nombre, para que no se encimen.
const DERECHA = new Set(["República Dominicana", "Uruguay"]);
const ARRIBA = new Set(["España"]);

const PUNTOS = PAISES.filter((p) => COORDS[p]).map((pais) => ({ pais, x: COORDS[pais][0] - VISTA.x, y: COORDS[pais][1] - VISTA.y }));
const BASE = PUNTOS[0];

/** Una curva suave de la base al país. */
function arco(x: number, y: number) {
  const alto = Math.hypot(x - BASE.x, y - BASE.y) * 0.22;
  return `M${BASE.x} ${BASE.y}Q${(BASE.x + x) / 2 + alto * 0.4} ${(BASE.y + y) / 2 - alto} ${x} ${y}`;
}

export default function InicioMapa() {
  return (
    <section
      className="w-full overflow-hidden py-12 text-white lg:py-16"
      style={{ background: "linear-gradient(135deg, #001526 0%, #002e46 55%, #0a4a78 100%)" }}
      aria-labelledby="inicio-mapa"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div>
          <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary">Dónde operamos</span>
          <h2 id="inicio-mapa" className="text-3xl font-extrabold leading-tight lg:text-4xl">
            TRABAJAMOS EN <span className="whitespace-nowrap text-secondary">{PAISES.length} PAÍSES</span>
          </h2>
          <p className="mt-4 text-justify text-lg leading-relaxed text-white/80">
            Salimos de nuestra base en Saltillo a plantas de {ESTADOS} estados de México y atendemos proyectos en otros {presencia.internacional.length} países.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {PAISES.map((p) => (
              <li key={p} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold ring-1 ring-white/20">
                <Bandera pais={p} />
                {p}
              </li>
            ))}
          </ul>
          <Link
            href="/contacto?motivo=servicios"
            prefetch={false}
            className="mt-7 inline-flex items-center gap-2 rounded-xs bg-secondary px-6 py-3 font-bold text-primary transition-colors hover:bg-white"
          >
            Cuéntanos dónde está tu planta
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-2xl" style={{ aspectRatio: `${VISTA.ancho} / ${VISTA.alto}` }}>
          <Image src="/images/mapa-paises.svg" alt="" fill unoptimized className="object-contain" />
          <svg viewBox={`0 0 ${VISTA.ancho} ${VISTA.alto}`} className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={`Mapa de los países donde opera DIAPSA: ${PAISES.join(", ")}`}>
            {PUNTOS.slice(1).map((p) => (
              <path key={p.pais} d={arco(p.x, p.y)} fill="none" stroke="#fc9f01" strokeOpacity={0.55} strokeWidth={2} strokeDasharray="2 7" strokeLinecap="round" />
            ))}
            {PUNTOS.map((p, i) => {
              const arriba = ARRIBA.has(p.pais);
              const derecha = DERECHA.has(p.pais);
              return (
                <g key={p.pais}>
                  <circle cx={p.x} cy={p.y} r={i === 0 ? 20 : 14} fill="#fc9f01" fillOpacity={0.25} />
                  <circle cx={p.x} cy={p.y} r={i === 0 ? 10 : 7} fill="#fc9f01" stroke="#fff" strokeWidth={2.5} />
                  {/* En celular el nombre no se alcanza a leer sobre el mapa: ahí basta la lista. */}
                  <text
                    x={arriba ? p.x : p.x + (derecha ? 20 : i === 0 ? -26 : -20)}
                    y={arriba ? p.y - 22 : p.y + 6}
                    textAnchor={arriba ? "middle" : derecha ? "start" : "end"}
                    className="hidden sm:block"
                    fontSize={19}
                    fontWeight={800}
                    fill="#fff"
                    stroke="#002338"
                    strokeWidth={5}
                    paintOrder="stroke"
                  >
                    {p.pais}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
