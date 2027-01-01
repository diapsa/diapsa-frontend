"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import FotosDespues from "@/components/atoms/FotosDespues";
import { FOTOS_DESPUES } from "@/lib/fotos-despues";
import { useContactForm } from "@/lib/hooks/useContactForm";
import { sanitizeContactFormData } from "@/lib/utils/sanitizeFormData";
import { SITE_CONFIG } from "@/lib/constants";
import type { CursoPortada } from "@/lib/bloques-inicio";
import type { ContactFormData } from "@/types/contact";

/**
 * InicioCursos
 * El bloque de cursos de la portada (Emiliano, 2026-12-21: "que vaya
 * mostrando los cursos en carrusel, pero con la opción de agregar el correo
 * y nombre"). Sustituye al carrusel con pestañas por técnica, que medía unos
 * 720 px y solo llevaba a la ficha de cada curso.
 *
 * A la izquierda pasan solos los cursos, primero los que tienen fecha
 * abierta, con su fecha a la vista. A la derecha, un formulario de nombre y
 * correo para pedir temario y fechas sin salir de la portada. "Me interesa"
 * en una tarjeta deja ese curso elegido en el formulario.
 *
 * El carrusel es un contenedor con desplazamiento y "scroll snap", igual que
 * CarruselBloque: se arrastra con el dedo, avanza solo y se detiene con el
 * cursor encima, con el foco dentro (así no se mueve mientras alguien
 * escribe), al tocarlo en celular o si el visitante pidió reducir el
 * movimiento.
 *
 * En el CRM entra con la etiqueta "[Información de curso]". El curso se manda
 * con el nombre que tiene en el CMS, que es como el CMS reconoce cuál temario
 * mandar en la primera respuesta.
 */

type Props = {
  cursos: CursoPortada[];
  /** Nombre de cada curso en el CMS, por slug. Si falta, se usa el del sitio. */
  nombres?: Record<string, string>;
  fondo?: string;
  intervalo?: number;
};

const CALENDARIO = "calendario";

const campo =
  "w-full rounded-sm border border-white/15 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-500 focus:border-transparent focus:ring-2 focus:ring-secondary";

function Flecha({ izquierda = false }: { izquierda?: boolean }) {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={izquierda ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

export default function InicioCursos({ cursos, nombres = {}, fondo = "/images/cursos/confiabilidad/confiabilidad-09.webp", intervalo = 4500 }: Props) {
  const { submitForm, loading, validateField } = useContactForm();
  const pista = useRef<HTMLUListElement>(null);
  const campoNombre = useRef<HTMLInputElement>(null);
  const [pausa, setPausa] = useState(false);
  // Tocado en celular: ya no avanza solo (ahí no hay cursor que lo pause).
  const [fijo, setFijo] = useState(false);
  const [posicion, setPosicion] = useState(0);
  const [elegido, setElegido] = useState(cursos[0]?.slug ?? CALENDARIO);
  const [datos, setDatos] = useState({ name: "", email: "", website: "" });
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listo, setListo] = useState(false);

  const total = cursos.length;
  const curso = cursos.find((c) => c.slug === elegido);

  const alDesplazar = () => {
    const el = pista.current;
    const tarjeta = el?.querySelector("li");
    if (!el || !tarjeta) return;
    setPosicion(Math.round(el.scrollLeft / (tarjeta.getBoundingClientRect().width + 20)));
  };

  const mover = (dir: 1 | -1) => {
    const el = pista.current;
    if (!el) return;
    const tarjeta = el.querySelector("li");
    const paso = tarjeta ? tarjeta.getBoundingClientRect().width + 20 : el.clientWidth;
    const alFinal = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    const alInicio = el.scrollLeft <= 8;
    if (dir === 1 && alFinal) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir === -1 && alInicio) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: dir * paso, behavior: "smooth" });
  };

  useEffect(() => {
    if (pausa || fijo || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reloj = window.setInterval(() => mover(1), intervalo);
    return () => window.clearInterval(reloj);
  }, [pausa, fijo, intervalo, total]);

  const meInteresa = (slug: string) => {
    setElegido(slug);
    setError(null);
    setListo(false);
    campoNombre.current?.focus();
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const fallo = validateField("name", datos.name) ?? validateField("email", datos.email);
    if (fallo) return setError(fallo);
    if (!acepta) return setError("Acepta el aviso de privacidad para continuar");
    setError(null);
    const mensaje = curso
      ? `[Información de curso] ${curso.titulo}${curso.fecha ? ` · Próximo grupo: ${curso.fecha}` : " · Sin fecha publicada"} · Pide temario y fechas desde la portada`
      : "[Información de curso] Pide el calendario de cursos 2027 desde la portada";
    const envio: ContactFormData = {
      name: datos.name,
      email: datos.email,
      phone: "",
      country: "México",
      form_type: "main",
      website: datos.website,
      custom_fields: {
        subject: "cursos",
        coursesOfInterest: curso ? (nombres[curso.slug] ?? curso.titulo) : "",
        servicesOfInterest: "",
        message: mensaje,
        isProvider: "false",
        prefered_contact: "email",
      },
    };
    const ok = await submitForm(sanitizeContactFormData(envio)).catch(() => false);
    if (ok) setListo(true);
    else setError("No pudimos registrar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.");
  };

  const saludo = datos.name.trim() ? `Hola, soy ${datos.name.trim()}.` : "Hola.";
  const whatsapp = `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(
    curso ? `${saludo} Quiero información del curso ${curso.titulo}.` : `${saludo} Quiero el calendario de cursos 2027.`,
  )}`;

  return (
    <div
      className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-8"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
      onTouchStart={() => setFijo(true)}
    >
      {/* Los cursos, pasando solos */}
      <div className="flex min-w-0 flex-col">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-secondary-dark">Cursos</span>
            <h3 className="mt-1 text-2xl font-extrabold leading-tight text-primary lg:text-[1.7rem]">
              Formamos a <span className="text-secondary">tu gente</span>
            </h3>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <p className="hidden font-mono text-sm tabular-nums text-tertiary sm:block">
              <span className="font-bold text-primary">{String(Math.min(posicion + 1, total)).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
            </p>
            <button
              type="button"
              onClick={() => mover(-1)}
              aria-label="Curso anterior"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 text-primary transition-colors hover:border-secondary hover:bg-secondary"
            >
              <Flecha izquierda />
            </button>
            <button
              type="button"
              onClick={() => mover(1)}
              aria-label="Curso siguiente"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 text-primary transition-colors hover:border-secondary hover:bg-secondary"
            >
              <Flecha />
            </button>
          </div>
        </div>

        <ul
          ref={pista}
          onScroll={alDesplazar}
          className={`flex flex-1 snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${FOTOS_DESPUES}`}
        >
          {cursos.map((c) => {
            const sel = c.slug === elegido;
            return (
              <li key={c.slug} className="w-[82%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)]">
                <article
                  className={`flex h-full flex-col overflow-hidden rounded-sm bg-white shadow-md ring-1 transition-shadow hover:shadow-xl ${
                    sel ? "ring-2 ring-secondary" : "ring-black/5"
                  }`}
                >
                  <Link prefetch={false} href={c.href} className="group relative block h-40 w-full overflow-hidden bg-primary lg:h-44" aria-label={`Ver el curso: ${c.titulo}`}>
                    {c.imagen && (
                      <Image
                        src={c.imagen.src}
                        alt={c.imagen.alt}
                        fill
                        sizes="(max-width: 640px) 82vw, (max-width: 1024px) 50vw, 420px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" />
                    {c.dia && c.mes && (
                      <span className="absolute left-3 top-3 flex flex-col items-center rounded-xs bg-secondary px-2.5 py-1.5 leading-none text-primary shadow">
                        <span className="text-xl font-black">{c.dia}</span>
                        <span className="mt-0.5 text-[10px] font-bold uppercase tracking-widest">{c.mes}</span>
                      </span>
                    )}
                    <span className="absolute bottom-2.5 left-3 text-[11px] font-bold uppercase tracking-widest text-white">{c.tecnica}</span>
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="font-extrabold leading-snug text-primary">{c.titulo}</p>
                    <p className={`mt-1.5 text-sm leading-snug ${c.fecha ? "font-semibold text-secondary-dark" : "text-tertiary"}`}>
                      {c.fecha ?? "Sin fecha abierta: te avisamos cuando se abra grupo"}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => meInteresa(c.slug)}
                        aria-pressed={sel}
                        className={`inline-flex items-center justify-center rounded-xs px-4 py-2 text-sm font-bold transition-colors ${
                          sel ? "bg-secondary text-primary" : "bg-primary text-white hover:bg-secondary hover:text-primary"
                        }`}
                      >
                        {sel ? "Elegido" : "Me interesa"}
                      </button>
                      <Link prefetch={false} href={c.href} className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-primary transition-colors hover:text-secondary-dark">
                        Ver el curso <Flecha />
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        <FotosDespues />
      </div>

      {/* El formulario corto: nombre y correo */}
      <div className="relative flex flex-col overflow-hidden rounded-sm bg-primary p-6 text-white shadow-xl">
        <Image src={fondo} alt="" fill quality={60} sizes="(min-width: 1024px) 22rem, 88vw" className="object-cover" />
        <div className="absolute inset-0 bg-primary/85" />
        <div className="relative flex flex-1 flex-col">
          {listo ? (
            <div role="status" className="flex flex-1 flex-col justify-center">
              <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">Solicitud recibida</p>
              <p className="mt-1 text-xl font-extrabold leading-snug">Listo, {datos.name.trim().split(/\s+/)[0]}.</p>
              <p className="mt-2 text-justify text-sm leading-relaxed text-white/85">
                {curso
                  ? `Te escribimos a tu correo con el temario y las fechas de ${curso.titulo}.`
                  : "Te escribimos a tu correo con el calendario de cursos 2027."}
              </p>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center rounded-xs bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1ebe5a]"
              >
                Seguir por WhatsApp
              </a>
              <Link prefetch={false} href="/cursos#calendario" className="mt-2 inline-flex items-center justify-center rounded-xs border border-white/30 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white hover:text-primary">
                Ver el calendario completo
              </Link>
            </div>
          ) : (
            <form onSubmit={enviar} noValidate className="flex flex-1 flex-col">
              <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">Temario y fechas</p>
              <p className="mt-1 text-xl font-extrabold leading-snug">Te los mandamos a tu correo</p>
              <label className="mt-4 block text-xs font-bold text-white/80">
                Curso
                <select value={elegido} onChange={(e) => setElegido(e.target.value)} className={`${campo} mt-1.5 font-normal`}>
                  {cursos.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.titulo}
                    </option>
                  ))}
                  <option value={CALENDARIO}>Aún no sé: quiero el calendario 2027</option>
                </select>
              </label>
              <div className="mt-2.5 flex flex-col gap-2.5">
                <input ref={campoNombre} className={campo} type="text" name="name" placeholder="Tu nombre" aria-label="Tu nombre" value={datos.name} onChange={(e) => setDatos({ ...datos, name: e.target.value })} autoComplete="name" required />
                <input className={campo} type="email" name="email" placeholder="Correo electrónico" aria-label="Correo electrónico" value={datos.email} onChange={(e) => setDatos({ ...datos, email: e.target.value })} autoComplete="email" required />
                {/* Trampa para robots: debe quedar vacía */}
                <input type="text" name="website" value={datos.website} onChange={(e) => setDatos({ ...datos, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              </div>
              <label className="mt-3 flex items-start gap-2 text-[11px] leading-snug text-white/80">
                <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#fc9f01]" />
                <span>
                  Acepto el{" "}
                  <Link prefetch={false} href="/aviso-privacidad" className="underline" target="_blank">
                    aviso de privacidad
                  </Link>
                  .
                </span>
              </label>
              {error && <p className="mt-2 text-xs font-semibold text-red-300" role="alert">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="mt-3 inline-flex w-full items-center justify-center rounded-xs bg-secondary px-5 py-3 font-bold text-primary transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 lg:mt-auto"
              >
                {loading ? "Un momento…" : "Quiero el temario y las fechas"}
              </button>
              <Link prefetch={false} href="/cursos" className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/80 transition-colors hover:text-secondary">
                Ver todos los cursos <Flecha />
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
