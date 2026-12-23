import Image from "next/image";
import clientsData from "@/data/clients.json";

/**
 * Clients
 * La barra de clientes de la portada: dos tiras de logotipos que corren en
 * sentidos opuestos sin fin.
 *
 * El error que tenía (2026-09-27): la tira medía lo mismo que la pantalla
 * (flex sin ancho propio) y la animación la movía la mitad de ESE ancho, no
 * la mitad de los logotipos; además el espacio entre logos era "gap", que
 * no se repite después del último. Al llegar al final saltaba hacia atrás.
 * Ahora la tira mide lo que miden sus logotipos (w-max), cada logo lleva su
 * propio margen a la derecha y la lista va dos veces, así desplazar -50%
 * cae exactamente donde empieza la copia y el giro no se nota.
 *
 * Los clientes sin archivo de logotipo todavía (logo en null) se muestran
 * con su nombre en letra blanca, en el mismo tamaño, hasta tener el logo.
 */

type Cliente = { name: string; logo: string | null };

const CLIENTES = clientsData.clients as Cliente[];

function Tira({ clientes, reversa = false, chica = false }: { clientes: Cliente[]; reversa?: boolean; chica?: boolean }) {
  const doble = [...clientes, ...clientes];
  return (
    <div className="relative overflow-hidden">
      <div className={`flex w-max ${reversa ? "clientes-reversa" : "clientes-avance"}`}>
        {doble.map((c, i) => (
          <div
            key={`${c.name}-${i}`}
            aria-hidden={i >= clientes.length}
            className={
              chica
                ? "relative mr-9 flex h-12 w-28 shrink-0 items-center justify-center sm:mr-11 sm:h-14 sm:w-36 lg:mr-14 lg:h-16 lg:w-44"
                : "relative mr-8 flex h-16 w-32 shrink-0 items-center justify-center sm:mr-12 sm:h-20 sm:w-40 md:mr-16 md:h-24 md:w-52 lg:mr-20 lg:h-28 lg:w-60"
            }
          >
            {c.logo ? (
              <Image src={c.logo} alt={`Logo de ${c.name}`} fill sizes="240px" className="object-contain px-2 brightness-0 invert sm:px-3 md:px-4" />
            ) : (
              <span
                className={`text-center font-extrabold uppercase leading-tight tracking-wide text-white ${
                  chica ? "text-sm sm:text-base lg:text-lg" : "text-lg sm:text-xl md:text-2xl lg:text-3xl"
                }`}
              >
                {c.name}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// La animación de las tiras, compartida por las dos presentaciones.
const ESTILOS = `
        @keyframes clientes-avance { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        @keyframes clientes-reversa { from { transform: translateX(-50%) } to { transform: translateX(0) } }
        .clientes-avance { animation: clientes-avance 45s linear infinite; }
        .clientes-reversa { animation: clientes-reversa 45s linear infinite; }
        @media (min-width: 768px) {
          .clientes-avance, .clientes-reversa { animation-duration: 70s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .clientes-avance, .clientes-reversa { animation: none; }
        }
`;

/**
 * compacto (2026-11-15, solo la portada): Clarity mostró que la portada se
 * abre y no se lee (8 % de tiempo activo). Ahí la barra va justo debajo de
 * "cómo empezar", así que el titular largo y el antetítulo sobran: queda la
 * línea de para quién trabajamos como título y los logotipos, con menos aire.
 * Metodología sigue usando la versión completa.
 */
export function Clients({ compacto = false }: { compacto?: boolean } = {}) {
  const invertidos = [...CLIENTES].reverse();
  const linea = "Plantas de energía, hidrocarburos, alimentos y manufactura que ya miden sus equipos con nosotros.";
  return (
    <section className={`flex w-full flex-col bg-white ${compacto ? "pt-8 lg:pt-12" : "pt-16 lg:pt-24"}`}>
      <style>{ESTILOS}</style>
      {compacto ? (
        <div className="mx-auto mb-6 w-full max-w-3xl px-6 text-center">
          <h2 className="text-xl font-extrabold leading-snug text-primary lg:text-2xl">{linea}</h2>
        </div>
      ) : (
        <div className="mx-auto mb-10 flex w-full max-w-4xl flex-col items-center gap-4 px-6 text-center">
          <span className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-secondary">
            <span className="h-px w-8 bg-secondary" aria-hidden="true" />
            Clientes satisfechos
            <span className="h-px w-8 bg-secondary" aria-hidden="true" />
          </span>
          <h2 className="text-3xl font-extrabold leading-tight text-primary lg:text-5xl">
            PASIÓN POR EL MONITOREO DE CONDICIÓN <span className="text-secondary">Y LA CONFIABILIDAD</span>
          </h2>
          <p className="max-w-2xl text-justify text-lg leading-relaxed text-tertiary sm:text-center">{linea}</p>
        </div>
      )}
      <div className="relative w-full space-y-4 bg-[repeating-linear-gradient(45deg,#003853_0px,#003853_10px,transparent_10px,transparent_15px),linear-gradient(135deg,#003853,#002e46)] py-8 bg-blend-multiply md:space-y-6 md:py-10">
        {/* Desvanecido en las orillas para que los logos entren y salgan suaves */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#002e46] to-transparent md:w-32" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#002e46] to-transparent md:w-32" aria-hidden="true" />
        <Tira clientes={CLIENTES} />
        <Tira clientes={invertidos} reversa />
      </div>
    </section>
  );
}

/**
 * ClientesTira (2026-12-21, solo la portada): una sola tira de logotipos
 * pegada al borde inferior del hero. El 2026-12-22 Emiliano pidió hacerla más
 * grande: los logotipos pasaron de 48 a 64 px de alto en escritorio. En los heros revisados de la
 * competencia los clientes van en la primera pantalla; aquí estaban después
 * de las tarjetas de "cómo empezar". Sustituye en la portada a la versión
 * compacta. Las orillas se desvanecen con máscara porque el fondo es la
 * foto del hero y no un color liso.
 */
export function ClientesTira() {
  return (
    <div className="relative border-t border-white/10 bg-primary/70 backdrop-blur-sm">
      <style>{ESTILOS}</style>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-4 lg:flex-row lg:items-center lg:gap-10 lg:py-5 2xl:max-w-[88rem] 2xl:px-10">
        <p className="shrink-0 text-xs font-bold uppercase tracking-widest text-white/75 lg:max-w-[11rem] lg:text-sm lg:leading-snug">Ya miden sus equipos con nosotros</p>
        <div className="min-w-0 flex-1 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <Tira clientes={CLIENTES} chica />
        </div>
      </div>
    </div>
  );
}
