import Image from "next/image";
import InicioIndustrias from "@/components/organisms/InicioIndustrias";
import ServiciosCondicion from "@/components/organisms/ServiciosCondicion";
import DoloresMonitoreo from "@/components/organisms/DoloresMonitoreo";
import GaleriaCampo from "@/components/organisms/GaleriaCampo";
import LoQueRecibes from "@/components/organisms/LoQueRecibes";
import DescargaRecurso from "@/components/organisms/DescargaRecurso";
import { leadMagnetsDe } from "@/lib/lead-magnets";
import galeria from "@/data/monitoreo-condicion-galeria.json";
import { SERVICIOS_CONDICION } from "@/lib/bloques-inicio";
import { EQUIPOS_CONDICION } from "@/lib/equipos-condicion";

/**
 * PaginaMonitoreo
 * El cuerpo de /servicios/monitoreo-condicion.
 *
 * Por qué este orden (2026-12-25): quien llega busca un servicio, así que
 * los diez van primero, a la vista y con un selector por equipo. Después el
 * problema en corto, cómo trabajamos, las fotos de campo, lo que se recibe y
 * las industrias. El formulario cierra la página (app/servicios/
 * monitoreo-condicion/page.tsx) y los botones bajan a él, sin sacar a nadie
 * a otra página.
 *
 * Sin porcentajes ni cifras de plantas: no había cómo sostenerlos.
 * Nombre y descripción corta salen del menú, para que la página y el
 * desplegable digan lo mismo.
 */



const PASOS = [
  {
    nombre: "Diagnóstico",
    foto: "/images/servicios/diagnostico-integral/campo-equipo-ruta.webp",
    alt: "Analistas de DIAPSA recorriendo los equipos de la planta",
    texto: "Levantamos el inventario de equipos críticos, su historial de fallas y su condición actual. Así sabemos por dónde empezar.",
  },
  {
    nombre: "Diseño",
    foto: "/images/servicios/sensores-vibracion/sensor-motor.webp",
    alt: "Punto de medición definido sobre la carcasa de un motor",
    texto: "Armamos el plan: qué técnica en cada equipo, en qué puntos y cada cuánto se mide, según qué tan crítico es.",
  },
  {
    nombre: "Detección",
    foto: "/images/servicios/diagnostico-integral/campo-bombas-medicion.webp",
    alt: "Analistas midiendo bombas en operación",
    texto: "Nuestros analistas miden en tu planta con los equipos en operación. No hace falta parar la producción.",
  },
  {
    nombre: "Decisión",
    foto: "/images/servicios/diagnostico-integral/termograma-motor.webp",
    alt: "Termograma de un motor con el punto caliente marcado",
    texto: "Cada hallazgo llega con su severidad y su recomendación. Lo crítico se avisa en el mismo recorrido, sin esperar el informe.",
  },
  {
    nombre: "Datos",
    foto: "/images/idap/chart.png",
    alt: "Histórico de inspecciones en IDAP, con los equipos por estado",
    texto: "Las mediciones quedan en IDAP, nuestra plataforma. Cada ruta se compara con la anterior y se ve hacia dónde va cada equipo.",
  },
];

const SI = [
  {
    texto: "Tienes equipos críticos cuya falla detiene la producción.",
    icono: <><circle cx="12" cy="12" r="3" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
  },
  {
    texto: "Has tenido paros no programados en el último año.",
    icono: <><circle cx="12" cy="12" r="8.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.5 9v6M14.5 9v6" /></>,
  },
  {
    texto: "Quieres gastar menos en refacciones y correctivos.",
    icono: <><path strokeLinecap="round" strokeLinejoin="round" d="M3 7l6 6 4-4 8 8" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h6v-6" /></>,
  },
  {
    texto: "Necesitas datos para justificar inversiones en tus equipos.",
    icono: <><path strokeLinecap="round" strokeLinejoin="round" d="M4 20V4M4 20h16" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 16v-4M12 16V8M16 16v-6" /></>,
  },
];

const NO = [
  {
    texto: "Tienes una falla activa hoy: eso es un correctivo, aunque te podemos ayudar a encontrar la causa.",
    icono: <path strokeLinecap="round" strokeLinejoin="round" d="M14.7 6.3a4 4 0 00-5.4 5.2L3.5 17.3a1.8 1.8 0 002.5 2.5l5.8-5.8a4 4 0 005.2-5.4l-2.6 2.6-2.3-.5-.5-2.3 2.6-2.6z" />,
  },
  {
    texto: "Tu operación no depende de maquinaria ni de sistemas eléctricos críticos.",
    icono: <><path strokeLinecap="round" strokeLinejoin="round" d="M3 21V10l5 3V10l5 3V6l8 4v11H3z" /><path strokeLinecap="round" d="M3 3l18 18" /></>,
  },
];

export default function PaginaMonitoreo() {
  return (
    <>
      {/* 1. Lo que viene a buscar: los diez servicios, por equipo */}
      <ServiciosCondicion servicios={SERVICIOS_CONDICION} equipos={EQUIPOS_CONDICION} />

      {/* 2. El problema, en corto */}
      <section className="w-full bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary">
              Lo que duele
            </span>
            <h2 className="text-3xl font-extrabold text-primary lg:text-4xl">
              ¿TE SUENA <span className="text-secondary">FAMILIAR?</span>
            </h2>
            <p className="mt-4 text-justify text-lg text-tertiary sm:text-center">
              Depende de dónde estás. Elige lo que se parece más a tu planta.
            </p>
          </div>
          <DoloresMonitoreo />
        </div>
      </section>

      {/* 3. Cómo trabajamos: las cinco D */}
      <section className="relative w-full overflow-hidden bg-primary py-14 lg:py-20">
        <div className="pointer-events-none absolute left-1/3 top-1/4 h-150 w-150 rounded-full bg-secondary/8 blur-3xl" />
        <div className="relative z-10 mx-auto max-w-7xl px-6">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary">
              Cómo trabajamos
            </span>
            <h2 className="mb-4 text-3xl font-extrabold text-white lg:text-4xl">
              DEL INVENTARIO <span className="text-secondary">A LA DECISIÓN</span>
            </h2>
            <p className="text-justify text-lg text-white/70 sm:text-center">
              El mismo método para cualquier técnica y cualquier planta, en cinco pasos.
            </p>
          </div>
          <ol className="relative -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-3 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
            {/* La línea que une los cinco pasos */}
            <span className="pointer-events-none absolute left-[10%] right-[10%] top-5 hidden h-0.5 bg-gradient-to-r from-secondary/20 via-secondary to-secondary/20 lg:block" aria-hidden="true" />
            {PASOS.map((p, i) => (
              <li key={p.nombre} className="group relative flex w-[72vw] max-w-[17rem] shrink-0 snap-start flex-col lg:w-auto lg:max-w-none">
                <span className="relative z-10 mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-black text-primary shadow-lg ring-4 ring-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-1 flex-col overflow-hidden rounded-sm border border-white/10 bg-white/5 transition-colors group-hover:border-secondary/60">
                  <div className="relative h-36 overflow-hidden">
                    <Image
                      src={p.foto}
                      alt={p.alt}
                      fill
                      sizes="(min-width: 1024px) 20vw, 272px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/20 to-transparent" />
                    <h3 className="absolute bottom-3 left-4 text-lg font-bold text-white">{p.nombre}</h3>
                  </div>
                  <p className="flex-1 p-5 text-sm leading-relaxed text-white/75">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Fotos de campo: la prueba de que medimos nosotros */}
      <GaleriaCampo
        sinPie
        fotos={galeria}
        texto="Nuestros analistas en planta con vibraciones, termografía, ultrasonido, aceite y calidad de energía. Mediciones reales, sin fotos de banco de imágenes."
      />

      {/* 5. Lo que recibes */}
      <LoQueRecibes informe="#reporte-de-ejemplo" />

      {/* Un reporte de ejemplo, por correo (data/lead-magnets.json) */}
      {leadMagnetsDe("/servicios/monitoreo-condicion").map((r) => (
        <div key={r.slug} id="reporte-de-ejemplo" className="scroll-mt-24">
          <DescargaRecurso recurso={r} interes="Monitoreo de condición" />
        </div>
      ))}

      {/* 6. En qué industrias */}
      <InicioIndustrias />

      {/* 7. Para quién es */}
      <section className="w-full bg-gray-50 py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto mb-8 max-w-3xl text-center">
            <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-secondary">Para quién es</span>
            <h2 className="text-3xl font-extrabold text-primary lg:text-4xl">
              ¿ES PARA <span className="text-secondary">TU PLANTA?</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Sí */}
            <div className="flex flex-col overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-black/5">
              <div className="relative h-28 sm:h-32">
                <Image
                  src="/images/servicios/diagnostico-integral/campo-ventilador-motor.webp"
                  alt="Motor y ventilador de proceso en operación, medidos por DIAPSA"
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent" />
                <div className="absolute bottom-4 left-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  <h3 className="text-xl font-extrabold text-white">Es para ti si…</h3>
                </div>
              </div>
              <ul className="flex flex-1 flex-col gap-3 p-5">
                {SI.map((s) => (
                  <li key={s.texto} className="flex items-center gap-4 text-sm leading-relaxed text-tertiary">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                        {s.icono}
                      </svg>
                    </span>
                    <span>{s.texto}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* No */}
            <div className="flex flex-col overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-black/5">
              <div className="relative h-28 sm:h-32">
                <Image
                  src="/images/servicios/diagnostico-integral/termograma-acoplamiento.webp"
                  alt="Termograma de un acoplamiento con una falla ya activa"
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent" />
                <div className="absolute bottom-4 left-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-primary shadow-lg">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </span>
                  <h3 className="text-xl font-extrabold text-white">No es para ti si…</h3>
                </div>
              </div>
              <ul className="flex flex-col gap-3 p-5">
                {NO.map((s) => (
                  <li key={s.texto} className="flex items-center gap-4 text-sm leading-relaxed text-tertiary">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-primary/60">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                        {s.icono}
                      </svg>
                    </span>
                    <span>{s.texto}</span>
                  </li>
                ))}
              </ul>
              <div className="mx-5 mb-5 mt-auto flex flex-col gap-4 rounded-sm bg-primary p-5 text-white sm:flex-row sm:items-center">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
                  </svg>
                </span>
                <p className="flex-1 text-sm leading-relaxed text-white/85">
                  <strong className="text-white">¿No estás seguro?</strong> Con una llamada corta sobre tu operación te decimos si el monitoreo es la herramienta correcta.
                </p>
                <a href="#contacto" className="shrink-0 rounded-full bg-secondary px-5 py-2 text-center text-sm font-bold text-primary transition-colors hover:bg-white">
                  Platiquemos
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
