import Image from "next/image";

/**
 * Ruta
 * Cómo trabajamos, en corto: una foto grande de un analista en planta y los
 * cinco pasos en una sola línea. Los pasos son los de la página actual, con
 * una frase cada uno.
 */
const PASOS = [
  { nombre: "Diagnóstico", texto: "Levantamos tus equipos críticos y su historial de fallas." },
  { nombre: "Diseño", texto: "Definimos qué técnica, en qué puntos y cada cuánto." },
  { nombre: "Detección", texto: "Medimos en tu planta con los equipos en operación." },
  { nombre: "Decisión", texto: "Cada hallazgo llega con su severidad y qué hacer." },
  { nombre: "Datos", texto: "Todo queda en IDAP y se compara ruta con ruta." },
];

export default function Ruta() {
  return (
    <section className="w-full bg-[#eef2f5]" aria-labelledby="ruta-titulo">
      <div className="lg:grid lg:min-h-[35rem] lg:grid-cols-2">
        <div className="relative h-[19rem] sm:h-[26rem] lg:h-auto">
          <Image
            src="/images/gallery/campo/vibracion-motor-grande.webp"
            alt="Analista de DIAPSA midiendo un motor grande en operación"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[48%_50%]"
          />
        </div>
        <div className="flex items-center px-6 py-10 lg:py-12 lg:pl-14 lg:pr-[max(1.5rem,calc(50vw-38.5rem))]">
          <div className="w-full max-w-xl">
            <h2 id="ruta-titulo" className="text-3xl font-extrabold leading-tight text-primary lg:text-4xl">
              DEL INVENTARIO <span className="block text-secondary">A LA DECISIÓN</span>
            </h2>
            <ol className="mt-6">
              {PASOS.map((p, i) => (
                <li key={p.nombre} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < PASOS.length - 1 && <span className="absolute bottom-0 left-[1.0625rem] top-9 w-0.5 bg-secondary" aria-hidden="true" />}
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-base font-extrabold text-white" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="pt-1">
                    <span className="block text-lg font-extrabold leading-tight text-primary">{p.nombre}</span>
                    <span className="mt-0.5 block text-base leading-snug text-[#4b5563]">{p.texto}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
