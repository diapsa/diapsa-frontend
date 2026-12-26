import Link from "next/link";

/**
 * RespaldoDron
 * Las cifras (las mismas de ServiceProof), la certificación y los casos, en una
 * franja corta. Aquí no van los logotipos de clientes: junto a fotos reales de
 * una planta se leerían como el nombre de su dueño.
 */

const CIFRAS = [
  ["+50,000", "fallas detectadas"],
  ["+1,500", "servicios realizados"],
  ["+20", "años de trayectoria"],
];

export default function RespaldoDron({ certificacion }: { certificacion?: string }) {
  return (
    <section className="w-full bg-primary py-10 text-white lg:py-12" aria-labelledby="dron-respaldo">
      <div className="mx-auto max-w-7xl gap-10 px-5 sm:px-6 lg:flex lg:items-center lg:justify-between">
        <div>
          <h2 id="dron-respaldo" className="text-[2.2rem] font-extrabold uppercase leading-[.98] tracking-[-.025em] lg:text-[2.4rem] xl:text-[2.75rem]">
            Lo que respalda <span className="block text-secondary">cada informe</span>
          </h2>
          <p className="mt-3 text-base font-semibold">{certificacion?.replace("ISO ", "ISO\u00a0")}</p>
          <Link href="/casos-exito" prefetch={false} className="mt-1 inline-flex min-h-11 items-center font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary">
            Ver casos de éxito
          </Link>
        </div>
        <dl className="mt-5 grid grid-cols-[auto_auto_auto] justify-between gap-x-4 lg:mt-0 lg:gap-x-10 xl:gap-x-14">
          {CIFRAS.map(([valor, texto]) => (
            <div key={texto} className="flex flex-col-reverse justify-end">
              <dt className="mt-1.5 max-w-[6rem] text-sm leading-tight lg:max-w-none lg:text-base">{texto}</dt>
              <dd className="text-[clamp(1.35rem,7vw,1.75rem)] font-extrabold leading-none tracking-tight text-secondary lg:text-[2.5rem] xl:text-[3.25rem]">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
