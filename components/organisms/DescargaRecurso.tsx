"use client";

import { useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import { useContactForm } from "@/lib/hooks/useContactForm";
import { sanitizeContactFormData } from "@/lib/utils/sanitizeFormData";
import { FONDO_IDAP } from "@/lib/idap-estilo";
import type { LeadMagnet } from "@/lib/lead-magnets";
import type { ContactFormData } from "@/types/contact";

/**
 * DescargaRecurso
 * El bloque único de descarga del sitio (2026-12-15): temarios, calendario,
 * brochures e informes de ejemplo. Pide nombre, correo y teléfono, y al enviar
 * dice "Te lo mandamos a tu correo". Aquí no se abre ni se descarga nada: el
 * PDF lo manda el CMS, que reconoce el recurso por custom_fields.lead_magnet.
 *
 * Es el mismo POST de contacto de siempre (form_type "main") con dos llaves
 * más en custom_fields: lead_magnet (el slug) y permiso_llamada ("true" o
 * "false"). El permiso va también fuera de custom_fields, como booleano, que
 * es donde lo lee la llamada automática del CMS.
 *
 * La casilla "Acepto que me llamen" solo sale en recursos de cursos (la
 * llamada automática es solo para cursos) y nunca viene marcada. Si la
 * persona la marca, el teléfono se vuelve obligatorio.
 *
 * Tres formas, mismo formulario:
 *   franja      sección completa, con título y descripción (por omisión)
 *   boton       un botón que abre el formulario en una ventana, para la columna de
 *               la ficha de curso (ahí la columna es fija y más alta que muchas
 *               pantallas: un formulario metido al final quedaba cortado)
 *   formulario  solo el formulario, para meterlo en una tarjeta que ya existe
 */

type Variante = "franja" | "boton" | "formulario";
type Tono = "claro" | "oscuro" | "diplomado" | "idap";

type Props = {
  recurso: LeadMagnet;
  /** Curso o servicio que se anota como interés en el CMS. Por omisión, el título del recurso. */
  interes?: string;
  variante?: Variante;
  tono?: Tono;
  /** Texto del botón que abre el formulario (variante "boton"). */
  etiqueta?: string;
  /** id de la sección, para llegar con un ancla (variante "franja"). */
  id?: string;
};

type Campo = "name" | "email" | "phone" | "acepta";

const TONOS: Record<
  Tono,
  { seccion: string; fondo?: CSSProperties; antetitulo: string; titulo: string; texto: string; tarjeta: string; letra: string; boton: string; casilla: string; foco: string; listo: string; listoTitulo: string; error: string }
> = {
  claro: {
    seccion: "border-y border-gray-200 bg-white",
    antetitulo: "text-secondary-dark",
    titulo: "text-primary",
    texto: "text-tertiary",
    tarjeta: "bg-gray-50 ring-1 ring-black/5",
    letra: "text-tertiary",
    boton: "bg-primary text-white hover:bg-secondary hover:text-primary",
    casilla: "accent-secondary",
    foco: "focus:ring-secondary",
    listo: "bg-emerald-50 text-tertiary ring-1 ring-emerald-600/20",
    listoTitulo: "text-primary",
    error: "text-red-600",
  },
  oscuro: {
    seccion: "bg-primary text-white",
    antetitulo: "text-secondary",
    titulo: "text-white",
    texto: "text-white/75",
    tarjeta: "bg-white/10 ring-1 ring-white/15",
    letra: "text-white/80",
    boton: "bg-secondary text-primary hover:bg-white",
    casilla: "accent-secondary",
    foco: "focus:ring-secondary",
    listo: "bg-white/10 text-white/80 ring-1 ring-white/15",
    listoTitulo: "text-white",
    error: "text-red-300",
  },
  diplomado: {
    seccion: "bg-[#001f5f] text-white",
    antetitulo: "text-[#5b8cff]",
    titulo: "text-white",
    texto: "text-white/75",
    tarjeta: "bg-white/10 ring-1 ring-white/20",
    letra: "text-white/80",
    boton: "bg-white text-[#001f5f] hover:bg-[#5b8cff] hover:text-white",
    casilla: "accent-[#5b8cff]",
    foco: "focus:ring-[#5b8cff]",
    listo: "bg-white/10 text-white/80 ring-1 ring-white/20",
    listoTitulo: "text-white",
    error: "text-red-300",
  },
  idap: {
    seccion: "text-white",
    fondo: { background: FONDO_IDAP },
    antetitulo: "text-[#ffc34d]",
    titulo: "text-white",
    texto: "text-white/75",
    tarjeta: "bg-white/5 ring-1 ring-white/10",
    letra: "text-white/80",
    boton: "bg-[#ffc34d] text-[#0a142e] hover:bg-white",
    casilla: "accent-[#ffc34d]",
    foco: "focus:ring-[#ffc34d]",
    listo: "bg-white/5 text-white/80 ring-1 ring-white/10",
    listoTitulo: "text-white",
    error: "text-red-300",
  },
};

const soloDigitos = (v: string) => v.replace(/\D/g, "");

function IconoSobre({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0l-9.75 6.75L2.25 6.75" />
    </svg>
  );
}

export default function DescargaRecurso({ recurso, interes, variante = "franja", tono = "claro", etiqueta = "Descargar", id }: Props) {
  const { submitForm, loading, errors, rateLimitExceeded, validateField } = useContactForm();
  const uid = useId();
  const ventana = useRef<HTMLDialogElement>(null);
  const [datos, setDatos] = useState({ name: "", email: "", phone: "", website: "" });
  const [acepta, setAcepta] = useState(false);
  const [llamada, setLlamada] = useState(false);
  const [error, setError] = useState<{ campo: Campo; texto: string } | null>(null);
  const [fallo, setFallo] = useState(false);
  const [listo, setListo] = useState(false);

  const t = TONOS[tono];
  // La llamada automática es solo para cursos: en servicios e industrias no se ofrece
  const ofreceLlamada = recurso.linea === "cursos";
  const permiso = ofreceLlamada && llamada;

  const senalar = (campo: Campo, texto: string) => {
    setError({ campo, texto });
    document.getElementById(`${uid}-${campo}`)?.focus();
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const nombre = validateField("name", datos.name);
    if (nombre) return senalar("name", nombre);
    const correo = validateField("email", datos.email);
    if (correo) return senalar("email", correo);
    if (permiso && !datos.phone.trim()) return senalar("phone", "Escribe tu teléfono para que podamos llamarte");
    const telefono = datos.phone ? validateField("phone", datos.phone) : null;
    if (telefono) return senalar("phone", telefono);
    if (permiso && soloDigitos(datos.phone).length < 10) return senalar("phone", "Escribe tu teléfono con lada, a 10 dígitos");
    if (!acepta) return senalar("acepta", "Acepta el aviso de privacidad para continuar");
    setError(null);
    setFallo(false);

    const queLeInteresa = interes ?? recurso.titulo;
    const base: ContactFormData = {
      name: datos.name,
      email: datos.email,
      phone: datos.phone,
      company: "",
      country: "México",
      form_type: "main",
      website: datos.website,
      custom_fields: {
        subject: recurso.linea,
        coursesOfInterest: recurso.linea === "cursos" ? queLeInteresa : "",
        servicesOfInterest: recurso.linea === "servicios" ? queLeInteresa : "",
        message: `[Lead magnet] Pidió: ${recurso.titulo}`.slice(0, 255),
        isProvider: "false",
        prefered_contact: "email",
      },
    };
    const completo: ContactFormData = {
      ...base,
      custom_fields: { ...base.custom_fields, lead_magnet: recurso.slug, permiso_llamada: String(permiso) },
    };
    // El respaldo (sin las dos llaves nuevas) solo sale si el CMS todavía no
    // las reconoce: la solicitud entra como un contacto normal, con la
    // etiqueta [Lead magnet] en el mensaje, en vez de perderse.
    const ok = await submitForm(
      { ...sanitizeContactFormData(completo), permiso_llamada: permiso },
      { ...sanitizeContactFormData(base), permiso_llamada: permiso },
    );
    if (ok) setListo(true);
    else setFallo(true);
  };

  const delServidor =
    (errors.general ? errors.general[0] : null) ??
    Object.values(errors)[0]?.[0] ??
    (rateLimitExceeded ? "Recibimos muchas solicitudes seguidas. Espera un minuto e intenta de nuevo." : null) ??
    (fallo ? "No pudimos registrar tu solicitud. Intenta de nuevo en un momento." : null);
  const aviso = error?.texto ?? delServidor;

  const campo = `w-full rounded-sm border border-gray-300 bg-white text-gray-900 outline-none transition-all placeholder:text-gray-500 focus:border-transparent focus:ring-2 ${t.foco} px-4 py-3`;
  const casilla = `mt-0.5 h-4 w-4 shrink-0 ${t.casilla}`;
  const renglon = `flex items-start gap-2 text-sm leading-snug ${t.letra}`;
  const cambiar = (clave: keyof typeof datos) => (e: { target: { value: string } }) => setDatos({ ...datos, [clave]: e.target.value });
  const invalido = (c: Campo) => (error?.campo === c ? { "aria-invalid": true as const, "aria-describedby": `${uid}-aviso` } : {});

  const cuerpo = listo ? (
    <div className={`rounded-sm p-5 lg:p-6 ${t.listo}`} role="status">
      <p className={`flex items-center gap-2 text-xl font-extrabold ${t.listoTitulo}`}>
        <IconoSobre className="h-5 w-5 shrink-0" />
        Te lo mandamos a tu correo
      </p>
      <p className="mt-2 text-base leading-relaxed">
        {recurso.titulo} va en camino a <span className="break-words font-bold">{datos.email}</span>. Si no llega en unos minutos, revisa tu correo no deseado.
      </p>
    </div>
  ) : (
    <form onSubmit={enviar} noValidate className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-name`} className="sr-only">Nombre completo</label>
          <input id={`${uid}-name`} className={campo} placeholder="Nombre completo" autoComplete="name" value={datos.name} onChange={cambiar("name")} required disabled={loading} {...invalido("name")} />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className="sr-only">Correo electrónico</label>
          <input id={`${uid}-email`} className={campo} type="email" inputMode="email" placeholder="correo@empresa.com" autoComplete="email" value={datos.email} onChange={cambiar("email")} required disabled={loading} {...invalido("email")} />
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className="sr-only">{permiso ? "Teléfono con lada" : "Teléfono (opcional)"}</label>
          <input id={`${uid}-phone`} className={campo} type="tel" inputMode="tel" placeholder={permiso ? "Teléfono con lada" : "Teléfono (opcional)"} autoComplete="tel" value={datos.phone} onChange={cambiar("phone")} required={permiso} disabled={loading} {...invalido("phone")} />
        </div>
      </div>
      {/* Trampa para robots: invisible para las personas, debe quedar vacía */}
      <input type="text" name="website" value={datos.website} onChange={cambiar("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
      <label className={renglon}>
        <input id={`${uid}-acepta`} type="checkbox" className={casilla} checked={acepta} onChange={(e) => setAcepta(e.target.checked)} required disabled={loading} {...invalido("acepta")} />
        <span>
          He leído y acepto el{" "}
          <Link href="/aviso-privacidad" className="underline">aviso de privacidad</Link> de Grupo DIAPSA.
        </span>
      </label>
      {ofreceLlamada && (
        <label className={renglon}>
          <input type="checkbox" className={casilla} checked={llamada} onChange={(e) => setLlamada(e.target.checked)} disabled={loading} />
          <span>Acepto que me llamen para resolver mis dudas.</span>
        </label>
      )}
      {aviso && (
        <p id={`${uid}-aviso`} className={`text-sm font-semibold ${t.error}`} role="alert">
          {aviso}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 px-7 py-3.5 sm:w-auto ${t.boton}`}
      >
        <IconoSobre className="h-5 w-5" />
        {loading ? "Enviando…" : "Enviármelo por correo"}
      </button>
    </form>
  );

  if (variante === "formulario") return cuerpo;

  if (variante === "boton") {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            ventana.current?.showModal();
            // Al abrir, el cursor queda en el nombre y no en el botón de cerrar
            document.getElementById(`${uid}-name`)?.focus();
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xs border border-gray-300 px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:border-primary"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          {etiqueta}
        </button>
        {/* Ventana nativa: el navegador encierra el foco y la cierra con Esc.
            Un clic en el fondo también la cierra. */}
        <dialog
          ref={ventana}
          aria-labelledby={`${uid}-titulo`}
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close();
          }}
          className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-sm bg-white p-0 text-left shadow-2xl backdrop:bg-primary/70"
        >
          <div className="relative p-6 sm:p-8">
            <button
              type="button"
              onClick={() => ventana.current?.close()}
              aria-label="Cerrar"
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-2xl leading-none text-tertiary transition-colors hover:bg-gray-100 hover:text-primary"
            >
              <span aria-hidden="true">&times;</span>
            </button>
            <p className={`text-xs font-bold uppercase tracking-widest ${t.antetitulo}`}>Descarga gratis</p>
            <h2 id={`${uid}-titulo`} className="mt-2 pr-8 text-2xl font-extrabold leading-tight text-primary">{recurso.titulo}</h2>
            <p className="mb-5 mt-2 text-base leading-relaxed text-tertiary">{recurso.descripcion} Te llega en PDF a tu correo.</p>
            {cuerpo}
          </div>
        </dialog>
      </>
    );
  }

  return (
    <section id={id} className={`w-full scroll-mt-24 py-12 lg:py-16 ${t.seccion}`} style={t.fondo}>
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
        <div>
          <p className={`text-xs font-bold uppercase tracking-widest ${t.antetitulo}`}>Descarga gratis</p>
          <h2 className={`mt-2 text-3xl font-extrabold leading-tight lg:text-4xl ${t.titulo}`}>{recurso.titulo}</h2>
          <p className={`mt-3 text-lg leading-relaxed ${t.texto}`}>{recurso.descripcion}</p>
          <p className={`mt-4 flex items-center gap-2 text-sm font-bold ${t.titulo}`}>
            <IconoSobre className="h-5 w-5 shrink-0" />
            Te llega en PDF a tu correo.
          </p>
        </div>
        <div className={`rounded-sm p-5 lg:p-7 ${t.tarjeta}`}>{cuerpo}</div>
      </div>
    </section>
  );
}
