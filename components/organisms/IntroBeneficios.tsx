import Image from "next/image";
import Link from "next/link";
import VideoBucle from "../atoms/VideoBucle";
import CarruselFotos from "../molecules/CarruselFotos";
import ReporteLinea from "./ReporteLinea";
import AlarmaACorreccion from "./AlarmaACorreccion";
import RobotEnBanda from "./RobotEnBanda";
import type { ServiceIntroBeneficios } from "@/types/servicio";

/**
 * IntroBeneficios
 * La primera parte de una página de servicio, reestructurada (Emiliano,
 * 2026-09-29): en lugar del acordeón de cuatro puntos, lo que ganas en
 * cuatro tarjetas con ícono junto a fotos de campo que se van cambiando, las dos formas de
 * contratarlo y una banda propia para IDAP con su video. "Dónde se aplica"
 * ya no va aquí porque tiene su sección con videos más abajo.
 *
 * Fondo claro con recursos en azul, como pidió Emiliano para esta página.
 */

const ICONOS: Record<string, React.ReactNode> = {
  paro: <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7.5 3v5.25c0 4.5-3.2 8.4-7.5 9.75-4.3-1.35-7.5-5.25-7.5-9.75V6L12 3zm-3 9l2 2 4-4" />,
  gota: <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.5c3 4 6 7.2 6 10.5a6 6 0 01-12 0c0-3.3 3-6.5 6-10.5zM9.5 14.5a2.5 2.5 0 002.5 2.5" />,
  aire: <path strokeLinecap="round" strokeLinejoin="round" d="M3 8h11a3 3 0 10-3-3M3 12h15a3 3 0 11-3 3M3 16h7" />,
  rayo: <path strokeLinecap="round" strokeLinejoin="round" d="M13 3L4.5 13.5H12L11 21l8.5-10.5H12L13 3z" />,
  fuego: <path strokeLinecap="round" strokeLinejoin="round" d="M12 21c-3.6 0-6-2.5-6-5.8 0-3.3 2.4-5.2 3.4-8.2.9 1.6 1.2 2.8 1.2 4 1.3-1.1 2.3-3.3 2.2-6.5 3 2.3 5.2 6 5.2 10.2 0 3.6-2.4 6.3-6 6.3z" />,
  documento: <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" />,
  engrane: <path strokeLinecap="round" strokeLinejoin="round" d="M12 9a3 3 0 100 6 3 3 0 000-6zM12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />,
  calendario: <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v13H4zM8 4v5M16 4v5M4 10.5h16M9 15l2 2 4-4" />,
};

// La tarjeta que corresponde al paso que va contando la ilustración animada
// (AlarmaACorreccion escribe data-fase en el contenedor). Las clases van
// completas, una por paso, para que Tailwind las encuentre.
const ENCENDIDA = [
  "group-data-[fase=0]/aac:-translate-y-1 group-data-[fase=0]/aac:shadow-xl group-data-[fase=0]/aac:ring-2 group-data-[fase=0]/aac:ring-secondary",
  "group-data-[fase=1]/aac:-translate-y-1 group-data-[fase=1]/aac:shadow-xl group-data-[fase=1]/aac:ring-2 group-data-[fase=1]/aac:ring-secondary",
  "group-data-[fase=2]/aac:-translate-y-1 group-data-[fase=2]/aac:shadow-xl group-data-[fase=2]/aac:ring-2 group-data-[fase=2]/aac:ring-secondary",
  "group-data-[fase=3]/aac:-translate-y-1 group-data-[fase=3]/aac:shadow-xl group-data-[fase=3]/aac:ring-2 group-data-[fase=3]/aac:ring-secondary",
];
const ICONO_ENCENDIDO = [
  "group-data-[fase=0]/aac:bg-secondary",
  "group-data-[fase=1]/aac:bg-secondary",
  "group-data-[fase=2]/aac:bg-secondary",
  "group-data-[fase=3]/aac:bg-secondary",
];

function Check() {
  return (
    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-black text-white" aria-hidden="true">
      ✓
    </span>
  );
}

export default function IntroBeneficios({ intro }: { intro: ServiceIntroBeneficios }) {
  return (
    <div className="space-y-12 lg:space-y-16">
      {/* Lo que ganas, junto a la foto de campo */}
      <div data-aac={intro.ilustracion ? "" : undefined} className="group/aac grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-secondary">{intro.beneficiosTitulo ?? "Qué ganas"}</p>
          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {intro.beneficios.map((b) => (
              <li
                key={b.titulo}
                className={`rounded-xl bg-white p-5 ring-1 ring-primary/10 transition-all duration-500 hover:shadow-lg motion-reduce:transform-none ${b.paso !== undefined ? ENCENDIDA[b.paso] : ""}`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-full bg-primary/[0.07] text-primary transition-colors duration-500 ${b.paso !== undefined ? ICONO_ENCENDIDO[b.paso] : ""}`}>
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                    {ICONOS[b.icono] ?? ICONOS.paro}
                  </svg>
                </span>
                <p className="mt-3 text-base font-extrabold leading-snug text-primary">{b.titulo}</p>
                <p className="mt-1 text-sm leading-relaxed text-tertiary">{b.texto}</p>
              </li>
            ))}
          </ul>
          {/* Puntual o continuo */}
          {intro.modalidades && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {intro.modalidades.map((m, i, todas) => {
                // con un número impar, la última ocupa el renglón completo
                const ancho = todas.length % 2 === 1 && i === todas.length - 1 ? " sm:col-span-2" : "";
                const contenido = (
                  <>
                    <p className="text-sm font-extrabold text-primary">
                      {m.titulo}
                      {m.enlace && <span className="ml-1 text-secondary">→</span>}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-tertiary">{m.texto}</p>
                  </>
                );
                return m.enlace ? (
                  <Link key={m.titulo} href={m.enlace} className={`block rounded-xl border-2 border-dashed border-primary/15 p-4 transition-colors hover:border-secondary${ancho}`}>
                    {contenido}
                  </Link>
                ) : (
                  <div key={m.titulo} className={`rounded-xl border-2 border-dashed border-primary/15 p-4${ancho}`}>
                    {contenido}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {/* Fotos de campo que se van cambiando solas, o la ilustración
            animada del servicio si trae una */}
        {intro.ilustracion === "alarma-a-correccion" ? (
          <AlarmaACorreccion />
        ) : intro.ilustracion === "robot-banda" ? (
          <RobotEnBanda />
        ) : (
          <CarruselFotos
            fotos={intro.fotos}
            intervalo={3500}
            etiqueta="Fotografías de analistas de DIAPSA midiendo con ultrasonido en campo"
            className="aspect-[4/3] rounded-2xl shadow-[0_30px_70px_-35px_rgba(13,26,56,0.45)] lg:aspect-auto"
          />
        )}
      </div>

      {/* Drones: en lugar de IDAP, cómo se ve el informe de una línea por kilómetro */}
      {intro.reporteLinea ? (
      <div className="grid grid-cols-1 items-center gap-8 rounded-2xl bg-[#eef4fb] p-6 ring-1 ring-primary/10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12 lg:p-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-secondary">{intro.reporteLinea.etiqueta}</p>
          <p className="mt-2 text-2xl font-extrabold leading-tight text-primary">{intro.reporteLinea.titulo}</p>
          <p className="mt-2 text-justify text-base leading-relaxed text-tertiary">{intro.reporteLinea.texto}</p>
          <ul className="mt-5 space-y-2.5">
            {intro.reporteLinea.puntos.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm font-semibold text-primary">
                <Check />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <ReporteLinea />
      </div>
      ) : (
      /* Tus datos viven en IDAP */
      <div className="grid grid-cols-1 items-center gap-8 rounded-2xl bg-[#eef4fb] p-6 ring-1 ring-primary/10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12 lg:p-10">
        <div>
          <Image src="/images/idap/idap-logo.png" alt="IDAP" width={566} height={207} className="h-auto w-28" />
          <p className="mt-4 text-2xl font-extrabold leading-tight text-primary">{intro.idap.titulo}</p>
          <p className="mt-2 text-justify text-base leading-relaxed text-tertiary">{intro.idap.texto}</p>
          <ul className="mt-5 space-y-2.5">
            {intro.idap.puntos.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm font-semibold text-primary">
                <Check />
                {p}
              </li>
            ))}
          </ul>
          <Link href={intro.idap.enlace} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition-transform hover:scale-105">
            Conoce IDAP <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="overflow-hidden rounded-xl bg-white p-2 shadow-[0_30px_70px_-35px_rgba(13,26,56,0.45)] ring-1 ring-primary/10">
          <VideoBucle
            className="block aspect-[16/10] w-full rounded-lg object-cover"
            src={`${intro.idap.video}.mp4`}
            poster={`${intro.idap.video}.jpg`}
            descripcion={intro.idap.descripcionVideo}
          />
        </div>
      </div>
      )}
    </div>
  );
}
