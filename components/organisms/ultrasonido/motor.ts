"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";
import { azar } from "./ondas";

/**
 * El sonido del detector. Se fabrica en el navegador con ruido filtrado y su
 * volumen sigue al nivel en vivo; no hay archivos de audio ni grabaciones.
 * Nada suena sin tocar "Oírlo". Un arco o un estallido nunca se recrean.
 */

export type Fuente = "soplido" | "siseo" | "golpes" | "zumbido";

const NIVEL = 0.07;
/** Tope de la salida: un tercio de lo que cabe. */
const TOPE = 0.34;
const SUAVE = 0.08;
/** Se calla solo si nadie toca nada, en segundos. */
const OLVIDO = 20;
const FUERTE = 52;

/** Ruido parejo de cuatro segundos, siempre el mismo. */
function ruido(ctx: AudioContext) {
  const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const [d, a] = [b.getChannelData(0), azar(3)];
  for (let i = 0; i < d.length; i++) d[i] = a() * 2 - 1;
  /* la vuelta se une sin tronar */
  const n = Math.round(ctx.sampleRate * 0.02);
  for (let i = 0; i < n; i++) d[d.length - n + i] = d[d.length - n + i] * (1 - i / n) + d[i] * (i / n);
  return b;
}

/** Los golpes de un rodamiento dañado: cortos y sin orden. */
function golpeteo(ctx: AudioContext) {
  const hz = ctx.sampleRate;
  const b = ctx.createBuffer(1, hz * 4, hz);
  const [d, a] = [b.getChannelData(0), azar(11)];
  for (let t = 0.05; t < 3.9; t += 0.07 + a() * 0.2) {
    const [i0, amp] = [Math.round(t * hz), 0.45 + a() * 0.55];
    for (let i = 0; i < hz * 0.04 && i0 + i < d.length; i++) d[i0 + i] += amp * Math.exp(-i / (hz * 0.006)) * (a() * 2 - 1);
  }
  return b;
}

function limitador(ctx: AudioContext) {
  const n = 2049;
  const curva = new Float32Array(n);
  const rodilla = TOPE * 0.8;
  for (let i = 0; i < n; i++) {
    const v = (i / (n - 1)) * 2 - 1;
    const a = Math.abs(v);
    curva[i] = Math.sign(v) * (a <= rodilla ? a : rodilla + (TOPE - rodilla) * Math.tanh((a - rodilla) / (TOPE - rodilla)));
  }
  const nodo = ctx.createWaveShaper();
  nodo.curve = curva;
  return nodo;
}

interface Vivo {
  salida: GainNode;
  /** El volumen de lo que se busca; el rumor de la planta va aparte. */
  senal: GainNode;
  nodos: AudioScheduledSourceNode[];
}

function arma(ctx: AudioContext, fuente: Fuente): Vivo {
  const nodos: AudioScheduledSourceNode[] = [];
  const base = ruido(ctx);
  const cinta = (b: AudioBuffer) => {
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.loop = true;
    nodos.push(s);
    return s;
  };
  const filtro = (type: BiquadFilterType, hz: number, q: number) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    return f;
  };
  const gana = (v: number) => {
    const g = ctx.createGain();
    g.gain.value = v;
    return g;
  };
  const [salida, senal] = [gana(0), gana(0)];
  salida.connect(limitador(ctx)).connect(ctx.destination);
  senal.connect(salida);

  /* la planta: rumor grave y constante */
  cinta(base)
    .connect(filtro("lowpass", 260, 0.5))
    .connect(gana(0.25 * 4))
    .connect(salida);

  if (fuente === "soplido")
    cinta(base)
      .connect(filtro("bandpass", 3200, 0.9))
      .connect(gana(2.4))
      .connect(senal);
  else if (fuente === "zumbido") {
    /* ruido angosto, que sube y baja al ritmo de la red */
    const late = gana(1.6);
    const red = ctx.createOscillator();
    red.type = "sawtooth";
    red.frequency.value = 120;
    nodos.push(red);
    red.connect(gana(1.5)).connect(late.gain);
    cinta(base)
      .connect(filtro("bandpass", 1500, 1.6))
      .connect(late)
      .connect(senal);
  } else {
    cinta(base)
      .connect(filtro("bandpass", 1800, 0.8))
      .connect(gana(fuente === "golpes" ? 1.1 : 2.2))
      .connect(senal);
    if (fuente === "golpes")
      cinta(golpeteo(ctx))
        .connect(filtro("bandpass", 1400, 0.7))
        .connect(gana(5))
        .connect(senal);
  }
  nodos.forEach((n) => n.start());
  return { salida, senal, nodos };
}

/* ---------- lo que suena ahora ---------- */

type Estado = "callado" | "suena" | "sinSonido";
let estado: Estado = "callado";
let ctx: AudioContext | null = null;
let vivo: Vivo | null = null;
let olvido = 0;
let reposo = 0;
const oyentes = new Set<() => void>();
const pon = (e: Estado) => {
  estado = e;
  oyentes.forEach((f) => f());
};
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

const volumen = (nivel: number, fondo: number) => Math.max(0, Math.min(1, (nivel - fondo) / (FUERTE - fondo))) ** 1.5;

const seOculta = () => document.hidden && calla();
const seVa = () => calla();
const conEscape = (e: KeyboardEvent) => e.key === "Escape" && calla();
const cuenta = () => {
  clearTimeout(olvido);
  olvido = window.setTimeout(calla, OLVIDO * 1000);
};

export function calla() {
  if (estado !== "suena") return;
  clearTimeout(olvido);
  if (ctx && vivo) {
    const { salida, nodos } = vivo;
    const t = ctx.currentTime;
    salida.gain.cancelScheduledValues(t);
    salida.gain.setTargetAtTime(0, t, 0.025);
    nodos.forEach((n) => n.stop(t + 0.2));
    setTimeout(() => salida.disconnect(), 300);
    vivo = null;
    clearTimeout(reposo);
    reposo = window.setTimeout(() => void ctx?.suspend(), 900);
  }
  document.removeEventListener("visibilitychange", seOculta);
  document.removeEventListener("keydown", conEscape);
  window.removeEventListener("pagehide", seVa);
  pon("callado");
}

/** Solo se llama desde el botón. */
export function suena(fuente: Fuente, nivel: number, fondo: number) {
  try {
    ctx ??= new AudioContext();
    clearTimeout(reposo);
    void ctx.resume();
    vivo = arma(ctx, fuente);
    vivo.salida.gain.setTargetAtTime(NIVEL, ctx.currentTime + 0.02, 0.04);
    vivo.senal.gain.value = volumen(nivel, fondo);
  } catch {
    return pon("sinSonido");
  }
  document.addEventListener("visibilitychange", seOculta);
  document.addEventListener("keydown", conEscape);
  window.addEventListener("pagehide", seVa);
  cuenta();
  pon("suena");
}

/** El volumen sigue al detector. */
export function sigue(nivel: number, fondo: number) {
  if (!ctx || !vivo) return;
  vivo.senal.gain.setTargetAtTime(volumen(nivel, fondo), ctx.currentTime, SUAVE);
  cuenta();
}

export const useSuena = () =>
  useSyncExternalStore(
    oye,
    () => estado,
    () => "callado" as Estado,
  );

/** Se calla cuando la pieza sale de la vista, y suelta el audio al salir de la página. */
export function useCallaAlSalir(caja: RefObject<Element | null>) {
  useEffect(() => {
    if (!caja.current) return;
    /* detrás de la cabecera fija ya no se ve */
    const mira = new IntersectionObserver(([v]) => !v.isIntersecting && calla(), { rootMargin: "-88px 0px 0px 0px" });
    mira.observe(caja.current);
    return () => {
      mira.disconnect();
      calla();
      clearTimeout(reposo);
      const c = ctx;
      ctx = null;
      if (c) setTimeout(() => void c.close(), 350);
    };
  }, [caja]);
}
