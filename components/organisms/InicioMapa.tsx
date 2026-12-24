import Link from "next/link";
import GloboPaises from "./GloboPaises";
import mapa from "@/data/diplomado-mapa.json";
import presencia from "@/data/presencia-mexico.json";

/**
 * InicioMapa
 * Los países donde opera DIAPSA, de vuelta en la portada (Emiliano,
 * 2026-12-23). El mapa anterior (InicioPresencia) salió el 2026-11-15 porque
 * traía un segundo formulario y tres cifras sin fuente; este lleva solo los
 * países, en un globo que los recorre (GloboPaises).
 *
 * Los países y los estados salen de data/presencia-mexico.json (lista de
 * Emiliano, 2026-09-28) y las coordenadas de data/diplomado-mapa.json. Un
 * país nuevo necesita coordenadas ahí, su bandera en atoms/Bandera y su
 * contorno en docs/designs/globo-paises.py.
 */

const COORDS = mapa.paises as unknown as Record<string, [number, number]>;
const NOMBRES = ["México", ...presencia.internacional];
const ESTADOS = presencia.estados.filter((e) => e.trabajamos).length;

// México se marca en la base, Saltillo; los demás, en su centro.
const PAISES = NOMBRES.filter((p) => COORDS[p]).map((pais) =>
  pais === "México"
    ? { pais, lon: -101, lat: 25.4 }
    : { pais, lon: Math.round(-1250 + 1.747 * COORDS[pais][0]) / 10, lat: Math.round(620 - 1.747 * COORDS[pais][1]) / 10 },
);

export default function InicioMapa() {
  return (
    <section
      className="w-full overflow-hidden py-12 text-white lg:py-14"
      style={{ background: "linear-gradient(135deg, #001526 0%, #002e46 55%, #063a60 100%)" }}
      aria-labelledby="inicio-mapa"
    >
      <GloboPaises
        paises={PAISES}
        accion={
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
        }
      >
        <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary">Dónde operamos</span>
        <h2 id="inicio-mapa" className="text-3xl font-extrabold leading-tight lg:text-4xl">
          TRABAJAMOS EN <span className="whitespace-nowrap text-secondary">{PAISES.length} PAÍSES</span>
        </h2>
        <p className="mt-4 text-justify text-lg leading-relaxed text-white/80">
          Salimos de nuestra base en Saltillo a plantas de {ESTADOS} estados de México y atendemos proyectos en otros {PAISES.length - 1} países.
        </p>
      </GloboPaises>
    </section>
  );
}
