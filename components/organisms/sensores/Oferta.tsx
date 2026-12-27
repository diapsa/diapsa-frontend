import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import type { ServiceSensores } from "@/types/servicio";
import AlVer from "./AlVer";
import EnciendePuerta from "./EnciendePuerta";
import Grafica from "./Grafica";
import { DE_FABRICA } from "./lecturas";
import { CajaAbierta, HILO_CAJA, Puerta } from "./dibujos-oferta";

const LIGA = "inline-block py-1 font-bold underline decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2";
/** Del borde de la pantalla al del contenido: con esto una foto llega hasta la orilla. */
const ORILLA = "lg:-mr-[calc((100vw-min(100vw,80rem))/2+1.5rem)]";
/** Encuadre de cada foto; la capacitación es la más grande de la página. */
const MARCOS = [
  { caja: "flex h-44 gap-2 sm:h-80 lg:h-[18.5rem] lg:w-[30rem] lg:gap-3 xl:w-[36rem]", foto: "object-[52%_40%]", ancho: "(min-width: 64rem) 400px, 60vw" },
  { caja: "lg:w-[30rem] xl:w-[32rem]", foto: "", ancho: "" },
  { caja: `h-64 sm:h-96 lg:h-[24rem] lg:max-w-[64rem] lg:w-[calc(var(--foto)+(100vw-min(100vw,80rem))/2+1.5rem)] lg:[--foto:30rem] xl:[--foto:42rem] ${ORILLA} max-lg:-mr-5 max-sm:w-[calc(100%+1.25rem)]`, foto: "object-[50%_10%]", ancho: "(min-width: 80rem) calc(50vw + 4rem), (min-width: 64rem) 760px, 100vw" },
  { caja: "h-52 sm:h-64 lg:h-[12.5rem] lg:w-[30rem] xl:w-[32rem]", foto: "object-[40%_66%]", ancho: "(min-width: 64rem) 512px, 100vw" },
];

/**
 * Oferta
 * En la caja solo cabe el sensor. De ahí sale un hilo naranja que baja y va
 * contestando, una por una, las cuatro preguntas que deja quien solo la vende.
 * Termina en dos puertas: quien empieza y quien ya tiene sensores.
 */
export default function Oferta({ oferta, equipo, rotulo }: { oferta: ServiceSensores["oferta"]; equipo: string; rotulo: string }) {
  const { dato, compra, puertas } = oferta;
  const semana = `${equipo}: un límite normal, otro con más carga y un solo aviso, el sábado a las 20:00.`;
  return (
    <section id="oferta" className="w-full scroll-mt-16 overflow-hidden bg-primary text-white [--caja:14.5rem] lg:[--caja:24rem]" aria-labelledby="sv-oferta">
      <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-6 lg:pt-10">
        <div className="lg:grid lg:grid-cols-[var(--caja)_minmax(0,1fr)] lg:items-center lg:gap-x-14">
          <div className="lg:col-start-2 lg:row-start-1">
            <h2 id="sv-oferta" className="text-[2.6rem] font-extrabold uppercase leading-[.95] tracking-[-.03em] lg:text-[clamp(3.25rem,5.4vw,4.75rem)]">
              {oferta.titulo} <span className="text-secondary">{oferta.resalte}</span>
            </h2>
            <p className="mt-3 max-w-[38rem] text-xl font-bold leading-snug lg:mt-4 lg:text-2xl lg:leading-snug">{oferta.texto}</p>
            <p className="mt-3 max-w-[38rem] text-lg leading-snug lg:mt-4 lg:text-xl lg:leading-snug">{oferta.caja}</p>
          </div>
          <AlVer className="mt-4 w-[var(--caja)] lg:col-start-1 lg:row-start-1 lg:mt-0 lg:self-end">
            <CajaAbierta titulo="Caja abierta con un solo sensor adentro; de él sale un hilo naranja." />
          </AlVer>
        </div>

        <div className="relative">
          <span
            className="absolute bottom-1 top-0 bg-secondary"
            style={{ left: `calc(var(--caja) * ${HILO_CAJA})`, width: "calc(var(--caja) * .01154)", transform: "translateX(-50%)" }}
            aria-hidden="true"
          />
          <ol className="space-y-9 pt-2 lg:space-y-5 lg:pt-0">
            {oferta.respuestas.map((r, i) => (
              <li key={r.titulo} className="relative gap-x-12 pl-12 lg:flex lg:items-center lg:justify-between lg:pl-20">
                <span
                  className="absolute top-0 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-4 border-secondary bg-primary text-lg font-extrabold leading-none lg:top-1/2 lg:h-12 lg:w-12 lg:-translate-y-1/2 lg:text-xl"
                  style={{ left: `calc(var(--caja) * ${HILO_CAJA})` }}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div className="lg:min-w-0 lg:flex-1">
                  <h3>
                    <span className="block pt-1.5 text-lg font-semibold leading-tight text-white/85 lg:pt-0 lg:text-xl">{r.pregunta}</span>
                    <span className="mt-1 block text-[1.75rem] font-extrabold uppercase leading-none tracking-[-.02em] text-secondary sm:text-[2.25rem] lg:text-[2.75rem]">{r.titulo}</span>
                  </h3>
                  <p className="mt-2.5 max-w-[32rem] text-pretty text-lg leading-snug">{r.texto}</p>
                  {r.lista && (
                    <ul className="mt-2 space-y-1.5">
                      {r.lista.map((x) => (
                        <li key={x} className="flex items-baseline gap-3 text-xl font-bold leading-tight lg:text-2xl lg:leading-tight">
                          <span className="h-2.5 w-2.5 shrink-0 bg-secondary" aria-hidden="true" />
                          {x}
                        </li>
                      ))}
                    </ul>
                  )}
                  {r.enlace && (
                    <p className="mt-4 text-base leading-snug">
                      {r.enlace.pregunta}{" "}
                      <Link href={r.enlace.href} prefetch={false} className={`${LIGA} decoration-secondary hover:text-secondary focus-visible:outline-white`}>
                        {r.enlace.texto}
                      </Link>
                    </p>
                  )}
                </div>
                <div className={`relative mt-4 shrink-0 overflow-hidden lg:mt-0 ${MARCOS[i].caja}`}>
                  {r.foto && r.detalle ? (
                    <>
                      <div className="relative flex-1 overflow-hidden lg:flex-[1.25]">
                        <Image src={r.foto.src} alt={r.foto.alt} fill sizes={MARCOS[i].ancho} className={`object-cover ${MARCOS[i].foto}`} />
                      </div>
                      <div className="relative flex-1 overflow-hidden">
                        <Image src={r.detalle.src} alt={r.detalle.alt} fill sizes="(min-width: 64rem) 300px, 45vw" className="object-cover object-[45%_100%]" />
                      </div>
                    </>
                  ) : r.foto ? (
                    <Image src={r.foto.src} alt={r.foto.alt} fill sizes={MARCOS[i].ancho} className={`object-cover ${MARCOS[i].foto}`} />
                  ) : (
                    <div className="bg-white px-3 pb-2 pt-3 text-primary lg:grid lg:grid-cols-[8.5rem_minmax(0,1fr)] lg:items-start lg:gap-3 lg:px-4">
                      <div className="lg:mt-2">
                        <p className="border-b-2 border-primary pb-1.5 text-base font-extrabold leading-tight lg:text-xl">{equipo}</p>
                        <p className="mt-1.5 text-sm leading-snug text-gray-600">{rotulo}</p>
                      </div>
                      <div className="hidden xl:block">
                        <Grafica forma="recorte" modo="configurado" limite={DE_FABRICA} id="svre" titulo={semana} />
                      </div>
                      <div className="max-w-[24rem] xl:hidden">
                        <Grafica forma="recorteCel" modo="configurado" limite={DE_FABRICA} id="svrc" titulo={semana} />
                      </div>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col gap-x-16 gap-y-3 pb-7 pl-12 lg:mt-6 lg:flex-row lg:items-center lg:pb-5 lg:pl-20">
            <p className="flex items-center gap-4">
              <span className="text-[3.25rem] font-extrabold leading-none tracking-[-.03em] text-secondary lg:text-[4.5rem]">{dato.cifra}</span>
              <span className="max-w-[14rem] text-base font-bold leading-tight lg:text-lg lg:leading-tight">{dato.texto}</span>
            </p>
            <p className="text-lg leading-snug">
              <strong className="block text-xl font-extrabold lg:text-2xl">{compra.pregunta}</strong>
              {compra.texto}
            </p>
          </div>
          <h3 className="relative pb-4 pl-12 text-[1.75rem] font-extrabold leading-none tracking-tight lg:pl-20 lg:text-[2.25rem]">
            <svg className="absolute -bottom-0.5 h-6 w-9 -translate-x-1/2" style={{ left: `calc(var(--caja) * ${HILO_CAJA})` }} viewBox="0 0 36 24" fill="none" aria-hidden="true">
              <path d="M4 5l14 14L32 5" stroke="var(--secondary)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {oferta.entrada}
          </h3>
        </div>
      </div>

      <div className="grid lg:grid-cols-2">
        {puertas.map((p) => {
          const ya = p.id === "ya-tengo";
          return (
            <div key={p.id} id={p.id} className={`scroll-mt-28 text-primary ${ya ? "bg-secondary lg:justify-items-start" : "bg-white lg:justify-items-end"} grid`}>
              <div className="grid w-full max-w-[40rem] grid-cols-[minmax(0,1fr)_7.5rem] gap-x-4 px-5 py-7 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-x-6 sm:px-6 lg:py-6">
                <div className="max-sm:col-start-2 max-sm:row-start-1 sm:self-center">
                  {ya ? (
                    <EnciendePuerta>
                      <Puerta cual="ya-tengo" id="svpb" />
                    </EnciendePuerta>
                  ) : (
                    <Puerta cual="no-tengo" id="svpa" />
                  )}
                </div>
                <div className="contents sm:block sm:self-center">
                  <h4 className="self-center text-balance text-[1.625rem] font-extrabold leading-[1.05] tracking-tight max-sm:col-start-1 max-sm:row-start-1 lg:text-[2rem] lg:leading-[1.05]">{p.titulo}</h4>
                  <div className="max-sm:col-span-2">
                    <p className="mt-3 text-base leading-snug lg:text-[1.0625rem] lg:leading-snug">
                      <strong className="block text-lg font-extrabold leading-snug">{p.fuerte}</strong> {p.texto}
                    </p>
                    <a
                      href={p.boton.href ?? `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(p.boton.mensaje ?? "")}`}
                      {...(p.boton.href ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                      className="mt-4 inline-flex min-h-13 items-center justify-center rounded-xs bg-primary px-6 text-base font-bold text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-sm:w-full"
                    >
                      {p.boton.texto}
                    </a>
                    {p.enlace?.enlace && (
                      <p className="mt-3 text-base leading-snug">
                        {p.enlace.pregunta}{" "}
                        <Link href={p.enlace.enlace.href} prefetch={false} className={`${LIGA} decoration-primary hover:text-white focus-visible:outline-primary`}>
                          {p.enlace.enlace.texto}
                        </Link>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
