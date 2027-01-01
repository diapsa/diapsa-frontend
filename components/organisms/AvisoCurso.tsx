"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/constants";
import { fechaGrupo, porVenir, type Grupo } from "@/lib/cursos-fechas";

/**
 * AvisoCurso
 * Ficha de esquina de la portada con el próximo curso abierto (Emiliano,
 * 2026-11-04: Termografía Infrarroja Categoría I, del 8 al 11 de diciembre).
 * Sustituye al aviso de las clínicas. La fecha sale del grupo en
 * data/cursos-extra.json, así que la ficha deja de mostrarse sola en cuanto
 * el curso empieza. Una vez cerrada no vuelve a salir en ese navegador.
 * La portada le pasa los grupos de ese curso; aquí se vuelven a filtrar por
 * fecha, porque la página puede venir del caché.
 */

const TITULO = "Termografía Infrarroja, Categoría I";
// Alto aproximado de la ficha: sale cuando ya cabe completa debajo del hero.
const ALTO_FICHA = 320;

export default function AvisoCurso({ slug, grupos }: { slug: string; grupos: Grupo[] }) {
    const [abierto, setAbierto] = useState(false);
    const [cerrado, setCerrado] = useState(false);
    const grupo = porVenir(grupos)[0];
    // La clave lleva la fecha del grupo: quien cerró el aviso de un grupo
    // anterior vuelve a ver el del siguiente.
    const CLAVE = `aviso-curso-${slug}-${grupo?.inicio ?? ""}`;

    useEffect(() => {
        if (!grupo || Date.now() >= new Date(`${grupo.inicio}T00:00:00`).getTime()) return;
        try {
            if (window.localStorage.getItem(CLAVE)) return;
        } catch {
            // sin acceso al almacenamiento: se muestra igual
        }
        // 2026-12-21: antes salía a los 6 segundos, encima del hero, y tapaba
        // su primera pestaña. Ahora sale cuando el visitante ya bajó lo
        // suficiente para que la ficha no toque el hero, y se guarda si regresa.
        const revisar = () => {
            const hero = document.getElementById("hero");
            // 2026-12-25: con el formulario a la vista se guarda; tapaba el botón
            // de WhatsApp en computadora y dos opciones en celular.
            const contacto = document.getElementById("contacto")?.getBoundingClientRect();
            if (contacto && contacto.top < window.innerHeight - 40 && contacto.bottom > 0) return setAbierto(false);
            setAbierto(
                hero
                    ? hero.getBoundingClientRect().bottom < window.innerHeight - ALTO_FICHA
                    : window.scrollY > window.innerHeight * 0.6,
            );
        };
        const id = window.requestAnimationFrame(revisar);
        window.addEventListener("scroll", revisar, { passive: true });
        window.addEventListener("resize", revisar);
        return () => {
            window.cancelAnimationFrame(id);
            window.removeEventListener("scroll", revisar);
            window.removeEventListener("resize", revisar);
        };
    }, [grupo, CLAVE]);

    const cerrar = () => {
        setCerrado(true);
        try {
            window.localStorage.setItem(CLAVE, "1");
        } catch {
            // no pasa nada si no se puede guardar
        }
    };

    if (cerrado || !abierto || !grupo) return null;

    const fecha = fechaGrupo(grupo);
    const whatsapp = `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(
        `Hola, me interesa el curso de ${TITULO} del ${fecha}. ¿Me dan informes de costo e inscripción?`,
    )}`;

    // 2026-11-15: en celular la ficha medía unos 270 px de alto y tapaba un
    // tercio de la pantalla justo sobre "cómo empezar". Ahí va sin el párrafo
    // y con la foto más baja; en tableta y escritorio sigue completa.
    return (
        <aside
            aria-label={`Próximo curso: ${TITULO}`}
            className="fixed bottom-4 left-4 z-40 w-[min(22rem,calc(100%-6.5rem))] overflow-hidden rounded-sm bg-white shadow-2xl ring-1 ring-black/10 motion-safe:animate-[aparecer_.4s_ease-out]"
        >
            <button
                type="button"
                onClick={cerrar}
                aria-label="Cerrar anuncio del curso"
                className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-primary shadow hover:bg-secondary"
            >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
            <div className="relative h-20 w-full sm:h-24">
                <Image src="/images/cursos/termografia/termografia-01.webp" alt="" fill sizes="352px" className="object-cover" />
                <div className="absolute inset-0 bg-primary/60" />
                <div className="absolute inset-0 flex flex-col justify-end p-3 sm:p-4">
                    <span className="inline-flex w-fit items-center rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                        Próximo curso
                    </span>
                    <p className="mt-1 text-base font-extrabold leading-tight text-white sm:text-lg">{TITULO}</p>
                </div>
            </div>
            <div className="p-3 text-primary sm:p-4">
                <p className="text-sm font-extrabold">{fecha}</p>
                <p className="mt-1 hidden text-justify text-sm leading-relaxed sm:block">
                    Curso de certificación conforme a ISO 18436-7 para inspectores termográficos, con más de cien ejercicios con imágenes reales.
                </p>
                <div className="mt-3 flex gap-2">
                    <Link
                        href={`/cursos/${slug}`}
                        prefetch={false}
                        onClick={cerrar}
                        className="inline-flex flex-1 items-center justify-center rounded-xs bg-primary px-3 py-2 text-sm font-bold text-white transition-colors duration-300 hover:bg-secondary hover:text-primary"
                    >
                        Ver el curso
                    </Link>
                    <a
                        href={whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={cerrar}
                        className="inline-flex flex-1 items-center justify-center rounded-xs border-2 border-primary px-3 py-1.5 text-sm font-bold text-primary transition-colors duration-300 hover:bg-primary hover:text-white"
                    >
                        Preguntar
                    </a>
                </div>
            </div>
        </aside>
    );
}
