"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * RobotEnBanda
 * La ilustración animada del robot de inspección para bandas transportadoras:
 * una ronda de principio a fin. La cámara recorre su riel, se detiene sobre
 * un rodillo caliente, un experto revisa la alerta y, en la ronda siguiente, se
 * comprueba la corrección. Va en lugar del carrusel de fotos de
 * IntroBeneficios, igual que AlarmaACorreccion, y avisa al apartado en qué
 * paso va para que se ilumine su tarjeta.
 *
 * El dibujo es SVG y los textos son HTML, para que en teléfono conserven su
 * tamaño. Solo avanza mientras está en pantalla. Con prefers-reduced-motion
 * se queda en el último paso, sin moverse (clases rob-* en globals.css).
 */

type Tono = "neutro" | "rojo" | "ambar" | "verde";

const FASES: { corto: string; estado: string; tono: Tono; titulo: string; texto: string }[] = [
  {
    corto: "Recorrido",
    estado: "En ronda",
    tono: "neutro",
    titulo: "La cámara recorre la banda",
    texto: "Va por su riel a todo lo largo, con cámara visible, cámara térmica y micrófono. Nadie camina junto a la banda.",
  },
  {
    corto: "Detección",
    estado: "Anomalía",
    tono: "rojo",
    titulo: "Encuentra un rodillo caliente",
    texto: "Se detiene en el punto, lo mide y manda la alerta con la imagen térmica y el sonido.",
  },
  {
    corto: "Diagnóstico",
    estado: "Con diagnóstico",
    tono: "ambar",
    titulo: "Un experto la revisa",
    texto: "Lo compara con los rodillos vecinos y con su historial: es el rodamiento, y hay que cambiarlo antes de que se trabe.",
  },
  {
    corto: "Corrección",
    estado: "Corregido",
    tono: "verde",
    titulo: "Corrección comprobada",
    texto: "En la ronda siguiente, la cámara muestra que el rodillo nuevo trabaja igual que los demás.",
  },
];

// Cuánto dura cada paso, en milisegundos. El último se queda más tiempo.
const DURACION = [3600, 3600, 3600, 4800];
const ULTIMA = FASES.length - 1;

const CHIP: Record<Tono, string> = {
  neutro: "bg-white/10 text-white/85 ring-white/30",
  rojo: "bg-red-500/20 text-red-100 ring-red-400/50",
  ambar: "bg-secondary/20 text-amber-100 ring-secondary/50",
  verde: "bg-emerald-500/20 text-emerald-100 ring-emerald-400/50",
};
const LUZ: Record<Tono, string> = { neutro: "#34d399", rojo: "#f87171", ambar: "#fc9f01", verde: "#34d399" };

// Dónde está el carro en cada paso.
const ROBOT = ["rob-ida", "rob-en-punto", "rob-en-punto", "rob-vuelta"];

const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";
const suscribir = (aviso: () => void) => {
  const mq = window.matchMedia(MOVIMIENTO_REDUCIDO);
  mq.addEventListener("change", aviso);
  return () => mq.removeEventListener("change", aviso);
};

// La banda (viewBox 0 0 400 210): rodillos de carga, y cuál se calienta.
const RODILLOS = [40, 110, 180, 250, 320, 390];
const CALIENTE = 250;
const MATERIAL = [-70, 0, 70, 140, 210, 280, 350];
const centro = { transformBox: "fill-box", transformOrigin: "center" } as const;

export default function RobotEnBanda() {
  const ref = useRef<HTMLElement>(null);
  const [fasePropia, setFase] = useState(0);
  // Al elegir un paso, la secuencia espera ahí hasta que se reanude.
  const [pausada, setPausada] = useState(false);
  const [elegida, setElegida] = useState(ULTIMA);
  const [enVista, setEnVista] = useState(false);
  const quieto = useSyncExternalStore(
    suscribir,
    () => window.matchMedia(MOVIMIENTO_REDUCIDO).matches,
    () => false,
  );
  const fase = quieto ? elegida : fasePropia;
  const f = FASES[fase];
  const corriendo = { animationPlayState: pausada ? "paused" : "running" } as const;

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
    if (!enVista || quieto || pausada) return;
    const t = setTimeout(() => setFase((n) => (n === ULTIMA ? 0 : n + 1)), DURACION[fasePropia]);
    return () => clearTimeout(t);
  }, [enVista, quieto, pausada, fasePropia]);

  return (
    <figure
      ref={ref}
      className="relative flex h-full min-h-[26rem] flex-col overflow-hidden rounded-2xl bg-primary p-5 text-white shadow-[0_30px_70px_-35px_rgba(13,26,56,0.45)] sm:p-6"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-secondary/15 blur-3xl" aria-hidden="true" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-white/60">Una ronda, de principio a fin</p>
          <p className="mt-1 text-sm font-bold text-white/90">Banda transportadora · rodillos de carga</p>
        </div>
        <span
          key={f.estado}
          className={`aac-aparece shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ring-1 ${CHIP[f.tono]}`}
          aria-hidden="true"
        >
          {f.estado}
        </span>
      </div>

      {/* El riel, la cámara y la banda */}
      <div className="relative mt-4 flex flex-1 items-center" aria-hidden="true">
        <div className="relative mx-auto w-full max-w-[28rem]">
          <svg viewBox="0 0 400 210" className="block h-auto w-full">
            {/* El riel, colgado de la estructura */}
            {[30, 150, 270, 390].map((x) => (
              <line key={x} x1={x} x2={x} y1="0" y2="30" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="2" />
            ))}
            <rect x="0" y="30" width="400" height="5" rx="2.5" fill="#ffffff" fillOpacity="0.3" />
            <line x1="0" x2="400" y1="38.5" y2="38.5" stroke="#ffffff" strokeOpacity="0.18" strokeDasharray="2 6" />

            {/* La estructura de la banda y el retorno */}
            <line x1="0" x2="400" y1="176" y2="176" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="3" />
            {[75, 215, 355].map((x) => (
              <g key={x}>
                <line x1={x} x2={x} y1="176" y2="210" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="3" />
                <circle cx={x} cy="198" r="4.5" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
              </g>
            ))}
            <line x1="0" x2="400" y1="192" y2="192" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="3" />

            {/* El material que lleva la banda */}
            <g className="rob-material" style={corriendo}>
              {MATERIAL.map((x) => (
                <path key={x} d={`M${x},150 q9,-13 21,-9 q9,-9 19,0 q9,-1 13,9 z`} fill="#fc9f01" fillOpacity="0.5" />
              ))}
            </g>

            {/* Los rodillos de carga */}
            {RODILLOS.map((x) => (
              <g key={x}>
                <line x1={x} x2={x} y1="163" y2="176" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" />
                <circle cx={x} cy="163" r="8" fill="#0b3550" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="2" />
                <circle cx={x} cy="163" r="1.8" fill="#ffffff" />
              </g>
            ))}

            {/* El rodillo con problema, según el paso */}
            {fase === 1 && (
              <g className="aac-tras-trazo">
                <circle cx={CALIENTE} cy="163" r="8" fill="#f87171" className="animate-ping motion-reduce:animate-none" style={centro} />
                <circle cx={CALIENTE} cy="163" r="8" fill="#f87171" stroke="#ffffff" strokeWidth="2" />
              </g>
            )}
            {fase === 2 && (
              <g>
                <circle cx={CALIENTE} cy="163" r="8" fill="#f87171" stroke="#ffffff" strokeWidth="2" />
                <circle className="aac-aparece" cx={CALIENTE} cy="163" r="14" fill="none" stroke="#fc9f01" strokeWidth="2" />
              </g>
            )}
            {fase === ULTIMA && (
              <g className="aac-aparece">
                <circle cx={CALIENTE} cy="163" r="8" fill="#0b3550" stroke="#34d399" strokeWidth="2.5" />
                <circle cx={CALIENTE} cy="163" r="1.8" fill="#34d399" />
              </g>
            )}

            {/* La banda, que no deja de moverse */}
            <line x1="-10" x2="410" y1="152.5" y2="152.5" stroke="#ffffff" strokeWidth="5" />
            <line className="rob-banda" style={corriendo} x1="-10" x2="410" y1="152.5" y2="152.5" stroke="#002e46" strokeOpacity="0.55" strokeWidth="5" strokeDasharray="2 26" />

            {/* El carro sobre el riel y la cabeza con sus cámaras */}
            <g key={fase} className={ROBOT[fase]}>
              <rect x="-3" y="44" width="6" height="16" fill="#ffffff" fillOpacity="0.75" />
              <rect x="-24" y="24" width="48" height="22" rx="6" fill="#0d3f5c" stroke="#ffffff" strokeWidth="2" />
              <circle cx="-14" cy="32.5" r="4" fill="#ffffff" fillOpacity="0.9" />
              <circle cx="14" cy="32.5" r="4" fill="#ffffff" fillOpacity="0.9" />
              <circle cx="0" cy="40" r="2.6" fill={LUZ[f.tono]} />
              <g className="rob-cabeza">
                {fase === 1 && <polygon className="aac-tras-trazo" points="-9,106 9,106 22,180 -22,180" fill="#f87171" fillOpacity="0.22" />}
                {fase === 2 && <polygon points="-9,106 9,106 22,180 -22,180" fill="#fc9f01" fillOpacity="0.2" />}
                <rect x="-14" y="88" width="28" height="18" rx="5" fill="#ffffff" />
                <circle cx="-5" cy="97" r="4.5" fill="#002238" />
                <circle cx="-6.3" cy="95.7" r="1.2" fill="#ffffff" fillOpacity="0.8" />
                <circle cx="7" cy="97" r="3" fill="#fc9f01" />
              </g>
            </g>
          </svg>

          <span className="absolute right-0 top-[21%] text-xs font-semibold text-white/70">Riel</span>
          {fase === 1 && (
            <span className="aac-tras-trazo absolute right-[44%] top-[44%] rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg">Rodillo caliente</span>
          )}
          {fase === 2 && (
            <span className="aac-aparece absolute right-[44%] top-[44%] rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-primary shadow-lg">Rodamiento dañado</span>
          )}
          {fase === ULTIMA && (
            <span className="aac-aparece absolute left-[62.5%] top-[50%] -translate-x-1/2 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-primary shadow-lg">Rodillo cambiado</span>
          )}
        </div>
      </div>

      {/* Qué está pasando en este paso */}
      <div key={fase} className="aac-aparece relative mt-4 min-h-[6.5rem] sm:min-h-[4.5rem]" aria-hidden="true">
        <p className="text-lg font-extrabold leading-snug">{f.titulo}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/75">{f.texto}</p>
      </div>

      {/* Los cuatro pasos: se pueden tocar para ir a uno */}
      <div className="relative mt-3 grid grid-cols-4 gap-2">
        {FASES.map((p, i) => (
          <button key={p.corto} type="button" onClick={() => {
              setFase(i);
              setElegida(i);
              setPausada(true);
            }}
            aria-label={`${p.corto}. Paso ${i + 1}: ${p.titulo}`}
            aria-current={i === fase ? "step" : undefined}
            className="group block text-left"
          >
            <span className="block h-1 overflow-hidden rounded-full bg-white/15">
              <span
                key={`${fase}-${enVista}`}
                className={`block h-full origin-left rounded-full ${
                  i < fase ? "bg-white/70" : i === fase ? "aac-barra bg-secondary" : "scale-x-0"
                }`}
                style={i === fase ? { animationDuration: `${DURACION[i]}ms`, animationPlayState: pausada ? "paused" : "running" } : undefined}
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
      <figcaption className="relative mt-3 flex items-center justify-between text-xs text-white/70">
        Secuencia ilustrativa.
        <button
          type="button"
          onClick={() => setPausada((v) => !v)}
          className="-my-2 px-2 py-2 font-bold text-white/85 underline-offset-4 hover:text-white hover:underline motion-reduce:hidden"
        >
          {pausada ? "Continuar" : "Pausar"}
        </button>
      </figcaption>
    </figure>
  );
}
