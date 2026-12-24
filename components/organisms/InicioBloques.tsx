import type { ReactNode } from "react";
import CarruselBloque from "@/components/organisms/CarruselBloque";
import InicioCursos from "@/components/organisms/InicioCursos";
import { APARTADOS_SERVICIOS, apartadosProductos, cursosPortada } from "@/lib/bloques-inicio";
import { getStorageUrl } from "@/lib/api/config";
import type { Product } from "@/types/product";

/**
 * InicioBloques
 * "Lo que hacemos" en la portada: tres bloques. Servicios (monitoreo de
 * condición, monitoreo continuo y más servicios) y productos (por categoría
 * del CMS) llevan sus apartados y un carrusel de tarjetas con foto; cursos
 * (2026-12-21) es un carrusel de cursos con su fecha y un formulario corto. Sustituye al navegador de 23 fichas con ícono,
 * que resultó complejo.
 *
 * Entre servicios y cursos va lo que mande la página en `entre`: hoy, el
 * monitoreo continuo (Emiliano, 2026-12-24: "hay que bajarlo a después de los
 * servicios tradicionales").
 *
 * Productos viene del CMS; si la llamada falla o no hay productos, ese
 * bloque simplemente no aparece.
 */

// 2026-11-15: menos aire entre bloques y la versión compacta del carrusel
// (Clarity: la portada se abre y no se lee; en celular cada bloque medía
// unos 1100 px, estimado por sus clases, y los tres juntos eran la mitad de la página).
type Props = {
  productos: Product[];
  /** Nombre de cada curso en el CMS, por slug, para que el formulario de cursos lo anote igual. */
  nombresCursos?: Record<string, string>;
  /** Franja que va entre los servicios y los cursos. */
  entre?: ReactNode;
};

export default function InicioBloques({ productos, nombresCursos, entre }: Props) {
  const bloqueProductos = apartadosProductos(productos, (ruta) => getStorageUrl(ruta) ?? ruta);

  return (
    <>
      <section id="servicios" className="w-full bg-gray-50 py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto mb-8 max-w-3xl text-center lg:mb-10">
            <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary">Lo que hacemos</span>
            <h2 className="mb-5 text-3xl font-extrabold text-primary lg:text-4xl">
              SERVICIOS, CURSOS <span className="text-secondary">Y EQUIPOS</span>
            </h2>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2">
              <svg className="h-4 w-4 shrink-0 text-secondary" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1l2.753 5.576 6.157.895-4.455 4.342 1.051 6.128L12 15l-5.506 2.941 1.051-6.128L3.09 7.471l6.157-.895L12 1z" />
              </svg>
              <span className="text-sm font-semibold text-white sm:text-base">
                Especialistas certificados <span className="text-secondary">Categoría 3</span> en cada disciplina
              </span>
            </div>
          </div>

          <CarruselBloque
            etiqueta="Servicios"
            titulo={<>Medimos, vigilamos y <span className="text-secondary">diagnosticamos</span></>}
            texto="Rutas con nuestros analistas, sensores en línea y servicios especializados, con tus equipos en operación."
            apartados={APARTADOS_SERVICIOS}
            href="/servicios"
            compacto
            fondo="/images/gallery/campo/vibracion-motor-grande.webp"
          />
        </div>
      </section>

      {entre}

      <section id="cursos-y-equipos" className="w-full bg-gray-50 py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col gap-12 lg:gap-14">
            <InicioCursos cursos={cursosPortada()} nombres={nombresCursos} />
            {bloqueProductos.length > 0 && (
              <CarruselBloque
                etiqueta="Productos"
                titulo={<>Los equipos que <span className="text-secondary">usamos en campo</span></>}
                texto="Te asesoramos en la selección para que compres el equipo que tu planta realmente necesita."
                apartados={bloqueProductos}
                href="/productos"
                compacto
                fondo="/images/servicios/sensores-acusticos/campo-00.webp"
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
