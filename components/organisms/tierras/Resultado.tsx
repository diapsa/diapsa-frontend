import Image from "next/image";
import Link from "next/link";
import type { ServiceTierras } from "@/types/servicio";
import { CIFRAS, CON_LOGO } from "../balanceo/Prueba";
import Titulo from "../balanceo/Titulo";
import Marca from "./Marca";
import { DibujoPlano, lugarEnPlano } from "./plano";
import PlanoVivo from "./PlanoVivo";
import { EscenaHallazgo } from "./puntos";
import { DibujoCorreccion } from "./registros";

const LIGA = "font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary";

/**
 * Resultado
 * Lo que se recibe: el plano con cada punto en verde o en rojo. El registro B
 * es el rojo de la Nave 1: aquí se corrige y se vuelve a medir.
 */
export default function Resultado({ resultado, mostrarClientes }: { resultado: ServiceTierras["resultado"]; mostrarClientes?: boolean }) {
  const { puntos, zonas, hallazgos, correccion, abre, reporte, historial } = resultado;
  const rojos = puntos.filter((p) => p.clave === "falla");
  const plano = (formato: "ancho" | "alto") => <DibujoPlano formato={formato} puntos={puntos} zonas={zonas} sinLectura={hallazgos[3].valor} corregido={{ tipo: rojos[abre].tipo, valor: correccion.valor }} />;
  const lugares = { ancho: rojos.map((p) => lugarEnPlano(p, zonas, "ancho")), alto: rojos.map((p) => lugarEnPlano(p, zonas, "alto")) };

  return (
    <section id="resultado" className="w-full scroll-mt-16" aria-labelledby="tf-resultado">
      <div className="bg-primary py-10 text-white lg:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <Titulo id="tf-resultado" titulo={resultado.titulo} resalte={resultado.resalte} claro />
          <PlanoVivo
            resultado={{ texto: resultado.texto, hallazgos, abre, correccion, rotulo: resultado.rotulo }}
            total={puntos.length}
            lugares={lugares}
            ancho={plano("ancho")}
            alto={plano("alto")}
            dibujos={hallazgos.map((h) => (h.dibujo ? <EscenaHallazgo key={h.nombre} dibujo={h.dibujo} /> : <DibujoCorreccion key={h.nombre} valor={correccion.valor} />))}
          />
          <div className="mt-7 grid items-center gap-x-12 gap-y-6 border-t border-white/25 pt-7 lg:mt-8 lg:grid-cols-2 lg:pt-8">
            <Image src={reporte.foto.src} alt={reporte.foto.alt} width={1024} height={768} sizes="(min-width: 64rem) 592px, 100vw" className="h-56 w-full object-cover object-[50%_45%] sm:h-80 lg:order-2 lg:h-[21rem]" />
            <div>
              <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight lg:text-[2rem] lg:leading-tight">{reporte.titulo}</h3>
              <ul className="mt-3 space-y-2">
                {reporte.puntos.map((p) => (
                  <li key={p} className="flex gap-3 text-base leading-snug lg:text-lg lg:leading-snug">
                    <span className="mt-[.45em] h-2 w-2 shrink-0 bg-secondary" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-base leading-snug lg:text-lg lg:leading-snug">
                {historial.texto}{" "}
                <Link href={historial.enlace.href} prefetch={false} className={LIGA}>
                  {historial.enlace.texto}
                </Link>
              </p>
            </div>
          </div>
          <div className="mt-7 lg:mt-8">
            <details className="group border-t border-white/25">
              <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-2 text-base font-bold focus-visible:outline-3 focus-visible:outline-secondary lg:text-lg [&::-webkit-details-marker]:hidden">
                {resultado.plegable}
                <span aria-hidden="true" className="text-2xl font-extrabold leading-none text-secondary transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <ul className="grid gap-x-8 pb-4 text-base leading-tight sm:grid-cols-2 lg:grid-cols-3">
                {puntos.map((p, i) => (
                  <li key={i} className="flex items-center gap-2.5 border-t border-white/15 py-1.5">
                    <Marca cumple={p.clave === "cumple"} className="h-5 w-5" />
                    <span className="flex-1">
                      <span className="sr-only">{p.clave === "cumple" ? "Cumple: " : "No cumple: "}</span>
                      {p.tipo}
                    </span>
                    <span className="font-bold">{p.valor === "" ? hallazgos[3].valor : /\d/.test(p.valor) ? `${p.valor} Ω` : p.valor}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>

          <div className="flex flex-col gap-x-10 gap-y-4 border-t border-white/25 pt-6 lg:flex-row lg:items-center lg:justify-between">
            <dl className="flex justify-between gap-x-4 lg:justify-start lg:gap-x-12">
              {CIFRAS.map(([valor, texto]) => (
                <div key={texto} className="flex flex-col-reverse justify-end lg:flex-row-reverse lg:items-center lg:gap-3">
                  <dt className="mt-1 max-w-[6rem] text-sm leading-tight lg:mt-0 lg:text-base lg:leading-tight">{texto}</dt>
                  <dd className="text-[clamp(1.35rem,7vw,1.75rem)] font-extrabold leading-none tracking-tight text-secondary lg:text-[2.25rem]">{valor}</dd>
                </div>
              ))}
            </dl>
            <Link href="/casos-exito" prefetch={false} className={`${LIGA} self-start py-2 lg:self-auto`}>
              Ver casos de éxito
            </Link>
          </div>
        </div>
      </div>

      {mostrarClientes && (
        <div className="bg-white py-7 lg:py-8">
          <div className="mx-auto max-w-7xl px-5 sm:px-6">
            <p className="text-base font-bold text-primary lg:text-lg">Plantas que ya miden con nosotros</p>
            <ul className="mt-4 grid grid-cols-4 items-center gap-x-6 gap-y-5 sm:grid-cols-6 lg:grid-cols-9">
              {CON_LOGO.map((c) => (
                <li key={c.name} className="flex justify-center">
                  <Image src={c.logo} alt={c.name} width={120} height={40} className="h-8 w-auto max-w-full object-contain opacity-60 brightness-0 lg:h-9" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
