"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * AlarmaACorreccion
 * La ilustración animada del diagnóstico remoto: una alarma de principio a
 * fin. La tendencia cruza el límite, un experto la revisa, llega el
 * diagnóstico y, después de la reparación, el mismo sensor muestra que bajó.
 * Va en lugar del carrusel de fotos de IntroBeneficios (Emiliano, 2026-12-08:
 * "animarlo o ilustrarlo mejor").
 *
 * La gráfica es SVG y los textos son HTML, para que en teléfono conserven su
 * tamaño. Solo avanza mientras está en pantalla. Con prefers-reduced-motion
 * se queda en el último paso, sin moverse.
 */

type Tono = "rojo" | "ambar" | "verde";

const FASES: { corto: string; estado: string; tono: Tono; titulo: string; texto: string }[] = [
  {
    corto: "Alarma",
    estado: "Alarma",
    tono: "rojo",
    titulo: "El sensor avisa",
    texto: "La vibración del motor de un ventilador cruzó el límite de alarma, de madrugada.",
  },
  {
    corto: "Revisión",
    estado: "En revisión",
    tono: "ambar",
    titulo: "Un experto la revisa",
    texto: "Descarta los cambios de operación y define causa, severidad y prioridad.",
  },
  {
    corto: "Diagnóstico",
    estado: "Con diagnóstico",
    tono: "ambar",
    titulo: "Te decimos qué hacer",
    texto: "Es el rodamiento del lado acople, no un desbalance. Tres acciones, en orden.",
  },
  {
    corto: "Corrección",
    estado: "Corregido",
    tono: "verde",
    titulo: "Corrección comprobada",
    texto: "El mismo sensor muestra cuánto bajó la vibración después de cambiar el rodamiento.",
  },
];

// Cuánto dura cada paso, en milisegundos. El último se queda más tiempo.
const DURACION = [3400, 3200, 3600, 4600];
const ULTIMA = FASES.length - 1;

const CHIP: Record<Tono, string> = {
  rojo: "bg-red-500/20 text-red-100 ring-red-400/50",
  ambar: "bg-secondary/20 text-amber-100 ring-secondary/50",
  verde: "bg-emerald-500/20 text-emerald-100 ring-emerald-400/50",
};

const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";
const suscribir = (aviso: () => void) => {
  const mq = window.matchMedia(MOVIMIENTO_REDUCIDO);
  mq.addEventListener("change", aviso);
  return () => mq.removeEventListener("change", aviso);
};

// La tendencia antes y después de la reparación (viewBox 0 0 400 210).
const ANTES = "M0,150 L25,146 L50,152 L75,147 L100,150 L125,144 L150,140 L175,128 L200,110 L220,92 L240,72 L258,52 L272,46";
const DESPUES = "M272,46 L290,48 L303,94 L316,128 L336,137 L356,132 L376,138 L392,135";
const centro = { transformBox: "fill-box", transformOrigin: "center" } as const;

export default function AlarmaACorreccion() {
  const ref = useRef<HTMLElement>(null);
  const [fasePropia, setFase] = useState(0);
  const [enVista, setEnVista] = useState(false);
  const quieto = useSyncExternalStore(
    suscribir,
    () => window.matchMedia(MOVIMIENTO_REDUCIDO).matches,
    () => false,
  );
  const fase = quieto ? ULTIMA : fasePropia;
  const f = FASES[fase];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setEnVista(e.some((x) => x.isIntersecting)), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Avisa al apartado en qué paso va, para que se ilumine su tarjeta
  // (IntroBeneficios lo lee con group-data-[fase=…]).
  useEffect(() => {
    ref.current?.closest("[data-aac]")?.setAttribute("data-fase", String(fase));
  }, [fase]);

  useEffect(() => {
    if (!enVista || quieto) return;
    const t = setTimeout(() => setFase((n) => (n === ULTIMA ? 0 : n + 1)), DURACION[fasePropia]);
    return () => clearTimeout(t);
  }, [enVista, quieto, fasePropia]);

  return (
    <figure
      ref={ref}
      className="relative flex h-full min-h-[26rem] flex-col overflow-hidden rounded-2xl bg-primary p-5 text-white shadow-[0_30px_70px_-35px_rgba(13,26,56,0.45)] sm:p-6"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-secondary/15 blur-3xl" aria-hidden="true" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-white/60">Una alarma, de principio a fin</p>
          <p className="mt-1 text-sm font-bold text-white/90">Ventilador de extracción · motor</p>
        </div>
        <span
          key={f.estado}
          className={`aac-aparece shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ring-1 ${CHIP[f.tono]}`}
          aria-hidden="true"
        >
          {f.estado}
        </span>
      </div>

      {/* La tendencia */}
      <div className="relative mt-4 flex flex-1 items-center" aria-hidden="true">
        <div className="relative w-full">
          <svg viewBox="0 0 400 210" className="block h-auto w-full">
            <defs>
              <linearGradient id="aac-linea" gradientUnits="userSpaceOnUse" x1="0" y1="210" x2="0" y2="0">
                <stop offset="0.56" stopColor="#ffffff" stopOpacity="0.9" />
                <stop offset="0.66" stopColor="#fc9f01" />
                <stop offset="0.8" stopColor="#f87171" />
              </linearGradient>
            </defs>

            {/* Zona de alarma y cuadrícula */}
            <rect x="0" y="0" width="400" height="78" fill="#f87171" opacity="0.06" />
            {[114, 150, 186].map((y) => (
              <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#ffffff" strokeOpacity="0.07" />
            ))}
            <line x1="0" x2="400" y1="78" y2="78" stroke="#f87171" strokeOpacity="0.6" strokeDasharray="5 5" />

            {/* Antes: sube hasta cruzar el límite */}
            <path className="aac-trazo" pathLength={1} d={ANTES} fill="none" stroke="url(#aac-linea)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Paso 2: el experto pone la lupa en el tramo que subió */}
            {fase === 1 && (
              <g className="aac-aparece">
                <circle cx="256" cy="60" r="31" fill="#ffffff" fillOpacity="0.07" />
                <circle cx="256" cy="60" r="31" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.5" strokeDasharray="7 6" className="aac-gira" style={centro} />
              </g>
            )}
            {/* Paso 3: ya tiene diagnóstico */}
            {fase === 2 && (
              <circle className="aac-aparece" cx="256" cy="60" r="31" fill="#fc9f01" fillOpacity="0.1" stroke="#fc9f01" strokeWidth="1.5" />
            )}

            {/* Paso 4: la reparación y lo que el sensor midió después */}
            {fase === ULTIMA && (
              <g>
                <line className="aac-aparece" x1="290" x2="290" y1="22" y2="196" stroke="#ffffff" strokeOpacity="0.55" strokeDasharray="4 5" />
                <path className="aac-trazo" pathLength={1} d={DESPUES} fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <g className="aac-tras-trazo">
                  <circle cx="392" cy="135" r="9" fill="#34d399" fillOpacity="0.25" />
                  <circle cx="392" cy="135" r="4.5" fill="#34d399" />
                </g>
              </g>
            )}

            {/* El punto de la alarma */}
            <g className="aac-tras-trazo">
              {fase < ULTIMA && <circle cx="272" cy="46" r="5" fill="#f87171" className="animate-ping motion-reduce:animate-none" style={centro} />}
              <circle cx="272" cy="46" r="5" fill={fase < ULTIMA ? "#f87171" : "#94a3b8"} />
            </g>
          </svg>

          <span className="absolute left-0 top-[39%] text-[10px] font-semibold uppercase tracking-wider text-red-200/70">Límite de alarma</span>
          {fase === 1 && (
            <span className="aac-aparece absolute right-[45%] top-[13%] rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-primary shadow-lg">Revisando</span>
          )}
          {fase === 2 && (
            <span className="aac-aparece absolute right-[45%] top-[13%] rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-primary shadow-lg">Rodamiento dañado</span>
          )}
          {fase === ULTIMA && (
            <span className="aac-aparece absolute left-[72.5%] top-0 -translate-x-1/2 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-primary shadow-lg">Cambio de rodamiento</span>
          )}
        </div>
      </div>

      {/* Qué está pasando en este paso */}
      <div key={fase} className="aac-aparece relative mt-4 min-h-[5.5rem]" aria-hidden="true">
        <p className="text-lg font-extrabold leading-snug">{f.titulo}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/75">{f.texto}</p>
      </div>

      {/* Los cuatro pasos: se pueden tocar para ir a uno */}
      <div className="relative mt-3 grid grid-cols-4 gap-2">
        {FASES.map((p, i) => (
          <button key={p.corto} type="button" onClick={() => setFase(i)} aria-label={`Ver el paso ${i + 1}: ${p.titulo}`} className="group block text-left">
            <span className="block h-1 overflow-hidden rounded-full bg-white/15">
              <span
                key={`${fase}-${enVista}`}
                className={`block h-full origin-left rounded-full ${
                  i < fase ? "bg-white/70" : i === fase ? "aac-barra bg-secondary" : "scale-x-0"
                }`}
                style={i === fase ? { animationDuration: `${DURACION[i]}ms` } : undefined}
              />
            </span>
            <span className={`mt-2 block text-[11px] font-bold leading-tight transition-colors sm:text-xs ${i === fase ? "text-white" : "text-white/50 group-hover:text-white/80"}`}>
              <span className="mr-1 hidden text-white/40 sm:inline">{i + 1}</span>
              {p.corto}
            </span>
          </button>
        ))}
      </div>

      {/* El mismo contenido, completo, para lectores de pantalla y buscadores */}
      <ol className="sr-only">
        {FASES.map((p) => (
          <li key={p.corto}>
            {p.titulo}. {p.texto}
          </li>
        ))}
      </ol>
      <figcaption className="relative mt-3 text-[10px] text-white/40">Secuencia ilustrativa.</figcaption>
    </figure>
  );
}
