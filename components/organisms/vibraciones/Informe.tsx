import Image from "next/image";
import Link from "next/link";
import type { ServiceVibraciones } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Sello from "../sensores/sellos";
import Clientes from "../termografia/Clientes";
import Espectro, { Leyenda } from "./Espectro";
import { nivel } from "./espectros";
import EscalaIso from "./EscalaIso";

type Datos = ServiceVibraciones["informe"];

const ConLiga = ({ r }: { r: Datos["idap"] }) => (
  <p>
    {r.antes}
    <Link href={r.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
      {r.texto}
    </Link>
    {r.sigue}
  </p>
);

/** La medición que respalda el único cambio de pieza. Va plegada y siempre en el HTML. */
function Medicion({ medicion }: { medicion: Datos["medicion"] }) {
  const grafica = { falla: "informe", titulo: medicion.titulo } as const;
  return (
    <details className="group border-t-2 border-primary">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 text-lg font-extrabold leading-tight tracking-tight transition-colors hover:bg-primary/5 focus-visible:outline-3 focus-visible:outline-primary lg:px-6 [&::-webkit-details-marker]:hidden">
        {medicion.abre}
        <span className="text-2xl leading-none text-secondary-dark transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="items-center gap-x-10 px-4 pb-5 pt-2 lg:px-6 xl:grid xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[50rem] max-sm:-mx-2.5 max-sm:w-auto">
          <Leyenda dice={medicion.leyenda} />
          <div className="mt-2 hidden md:block">
            <Espectro {...grafica} />
          </div>
          <div className="mx-auto mt-2 max-w-[29rem] md:hidden">
            <Espectro {...grafica} forma="alta" />
          </div>
        </div>
        <div className="max-xl:mt-4">
          <EscalaIso valor={nivel("informe")} />
          <ul className="mt-4 divide-y divide-primary/20 border-t border-primary/20 text-lg leading-snug">
            {medicion.puntos.map((p) => (
              <li key={p.fuerte} className="py-2.5">
                <strong className="font-extrabold">{p.fuerte}</strong> {p.texto}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-sm leading-snug text-gray-600 xl:col-span-2">
          {medicion.otros} <span className="lg:block">{medicion.norma}</span>
        </p>
      </div>
    </details>
  );
}

/** Con qué se queda: primero lo urgente, qué hacer y si puede esperar. */
export default function Informe({ informe, mostrarClientes }: { informe: Datos; mostrarClientes?: boolean }) {
  const { columnas, foto } = informe;
  return (
    <section id="informe" className="w-full scroll-mt-16 bg-white py-9 text-primary max-lg:[&_h2]:text-balance" aria-labelledby="vb-informe">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="vb-informe" titulo={informe.titulo} resalte={informe.resalte} />
        <p className="mt-2 text-lg leading-snug lg:text-xl lg:leading-snug">{informe.texto}</p>

        <div data-despeja className="mt-4 border-2 border-t-[10px] border-primary lg:mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-0.5 px-4 pb-3 pt-2.5 lg:px-6">
            <h3 id="vb-hoja" className="text-xl font-extrabold leading-tight tracking-tight lg:text-2xl">{informe.hoja}</h3>
            <p className="text-base font-semibold leading-snug lg:text-lg">{informe.cuenta}</p>
          </div>
          <table aria-labelledby="vb-hoja" className="w-full text-left">
            <thead className="max-lg:sr-only">
              <tr>
                {columnas.map((c) => (
                  <th key={c} scope="col" className="px-3 pb-1.5 text-base font-semibold text-gray-600 first:pl-6 last:pr-6">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {informe.filas.map((f) => (
                <tr key={f.equipo} className={`border-t border-primary/20 max-lg:block max-lg:px-4 max-lg:py-3.5 *:lg:px-3 *:lg:py-2.5 ${f.pieza ? "bg-[#fff1d6] shadow-[inset_10px_0_0_#fc9f01]" : ""}`}>
                  <th scope="row" className="font-normal max-lg:block lg:w-[25%] lg:!pl-6">
                    <span className="flex items-center gap-3">
                      <Sello clase={f.clave} className="h-8 w-8 lg:h-9 lg:w-9" />
                      <span className="sr-only">{f.estado}. </span>
                      <span className="flex flex-wrap items-baseline gap-x-2 text-base leading-tight lg:block">
                        <strong className="text-lg font-extrabold leading-tight lg:block">{f.equipo}</strong> <span className="text-gray-600">{f.tiene}</span>
                      </span>
                    </span>
                  </th>
                  <td className="text-balance text-[1.375rem] font-extrabold leading-[1.15] tracking-[-.02em] max-lg:mt-2 max-lg:block lg:w-[37%] lg:text-2xl lg:leading-[1.15]">{f.hacer}</td>
                  <td className="text-lg font-bold leading-snug max-lg:mt-1 max-lg:block lg:!pr-6">
                    <span className={f.clave === "alarma" ? "inline-block bg-[#c81e1e] px-2.5 py-0.5 font-extrabold text-white" : undefined}>{f.cuando}</span>
                    {f.mientras && <span className="mt-0.5 block text-base font-medium leading-snug">{f.mientras}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Medicion medicion={informe.medicion} />
        </div>
        <p className="mt-2 text-sm leading-snug text-gray-600">{informe.rotulo}</p>

        <div data-despeja className="mt-5 grid items-center gap-x-8 gap-y-4 lg:grid-cols-[23.75rem_minmax(0,1fr)_auto]">
          <Image src={foto.src} alt={foto.alt} width={1200} height={800} sizes="(min-width: 64rem) 380px, 92vw" className="h-[12.5rem] w-full object-cover object-[45%_40%] md:max-lg:h-[22rem]" />
          <div className="space-y-2.5 text-pretty text-base leading-snug lg:text-lg lg:leading-snug">
            <p className="text-xl font-extrabold leading-snug tracking-tight lg:text-[1.375rem] lg:leading-snug">{informe.quien}</p>
            <ConLiga r={informe.idap} />
            <ConLiga r={informe.sensores} />
          </div>
          <a
            href="#contacto"
            className="inline-flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {informe.cotiza}
          </a>
        </div>
        {mostrarClientes && <Clientes titulo={informe.clientes} />}
      </div>
    </section>
  );
}
