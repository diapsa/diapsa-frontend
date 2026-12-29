"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";
import { VUELTA, golpes, rafaga, zumbido, type Sonido } from "./datos";

/**
 * El sonido de la página. Se calcula en el navegador con la misma tabla que los
 * trazos (datos.ts); no hay archivos de audio. Nada suena sin un toque, solo
 * hay un sonido a la vez y, si el navegador no puede sonar, el trazo corre igual.
 */

/** Lo que dura un sonido antes de callarse solo, en segundos. */
const DURA = 8;
const NIVEL = 0.07;
/** Tope de la salida: un tercio de lo que cabe (-9.4 dBFS). */
const TOPE = 0.34;
const SUAVE = 0.06;

/** La onda completa: el zumbido se repite cada segundo y encima caen las ráfagas. */
function onda({ tonos, rafagas }: Sonido, hz: number) {
  const vuelta = new Float32Array(hz);
  for (let i = 0; i < hz; i++) vuelta[i] = zumbido(tonos, i / hz);
  if (!rafagas) return vuelta;
  const d = new Float32Array(hz * VUELTA);
  for (let v = 0; v < VUELTA; v++) d.set(vuelta, v * hz);
  const largo = Math.ceil((rafagas.dura / 1000) * 9 * hz);
  for (const { t, amp } of golpes(rafagas)) {
    const i0 = Math.ceil(t * hz);
    for (let i = i0; i < Math.min(d.length, i0 + largo); i++) d[i] += amp * rafaga(i / hz - t, rafagas.dura);
  }
  return d;
}

/** Deja pasar tal cual lo normal y dobla suave lo que se acerca al tope. */
function limitador(ctx: AudioContext) {
  const n = 4097;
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

const guardadas = new Map<Sonido, AudioBuffer>();
function cinta(ctx: AudioContext, s: Sonido): AudioBuffer {
  let b = guardadas.get(s);
  if (!b) {
    const d = onda(s, ctx.sampleRate);
    b = ctx.createBuffer(1, d.length, ctx.sampleRate);
    b.getChannelData(0).set(d);
    guardadas.set(s, b);
  }
  return b;
}

interface Vivo {
  /** Volumen: por aquí entra y sale suave. */
  salida: GainNode;
  src: AudioBufferSourceNode;
}

function arma(ctx: AudioContext, s: Sonido, inicio: number): Vivo {
  const src = ctx.createBufferSource();
  src.buffer = cinta(ctx, s);
  src.loop = true;
  const salida = ctx.createGain();
  /* nace en cero: si no, la primera muestra truena */
  salida.gain.value = 0;
  salida.gain.setValueAtTime(0, inicio);
  salida.gain.linearRampToValueAtTime(NIVEL, inicio + 0.04);
  salida.gain.setValueAtTime(NIVEL, inicio + DURA - 0.35);
  salida.gain.linearRampToValueAtTime(0, inicio + DURA);
  src.connect(salida).connect(limitador(ctx)).connect(ctx.destination);
  src.start(inicio);
  src.stop(inicio + DURA + 0.02);
  return { salida, src };
}

/* ---------- lo que suena ahora ---------- */

interface Sonando {
  clave: string;
  /** Lo que se dice en la pastilla. */
  nombre: string;
  /** Corre el trazo, pero sin audio. */
  mudo: boolean;
}

let ahora: Sonando | null = null;
let ctx: AudioContext | null = null;
let vivo: Vivo | null = null;
let reposo = 0;
let termina = 0;
const oyentes = new Set<() => void>();
const avisa = () => oyentes.forEach((f) => f());
const oye = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

function apaga() {
  clearTimeout(termina);
  if (!ctx || !vivo) return;
  const { salida, src } = vivo;
  const t = ctx.currentTime;
  const g = salida.gain;
  const v = g.value;
  g.cancelScheduledValues(t);
  g.setValueAtTime(v, t);
  g.linearRampToValueAtTime(0, t + SUAVE);
  src.stop(t + SUAVE + 0.02);
  setTimeout(() => salida.disconnect(), 200);
  vivo = null;
  clearTimeout(reposo);
  reposo = window.setTimeout(() => void ctx?.suspend(), 900);
}

const seOculta = () => document.hidden && calla();
const seVa = () => calla();
const conEscape = (e: KeyboardEvent) => e.key === "Escape" && calla();

/** Se calla. Con `prefijo`, solo si lo que suena es de ese apartado. */
export function calla(prefijo = "") {
  if (!ahora || !ahora.clave.startsWith(prefijo)) return;
  apaga();
  ahora = null;
  document.removeEventListener("visibilitychange", seOculta);
  document.removeEventListener("keydown", conEscape);
  window.removeEventListener("pagehide", seVa);
  avisa();
}

/** Solo se llama desde un toque. Lo que sonaba se calla antes. */
export function toca(clave: string, nombre: string, s: Sonido) {
  let mudo = false;
  apaga();
  const espera = 0.07;
  try {
    ctx ??= new AudioContext();
    clearTimeout(reposo);
    void ctx.resume();
    vivo = arma(ctx, s, ctx.currentTime + espera);
  } catch {
    /* sin audio en este navegador: el trazo corre igual */
    mudo = true;
  }
  ahora = { clave, nombre, mudo };
  termina = window.setTimeout(() => calla(), (DURA + espera) * 1000 + 40);
  /* quien lo prende lo tiene a la vista; su botón corrige si no es así */
  botonALaVista = true;
  document.addEventListener("visibilitychange", seOculta);
  document.addEventListener("keydown", conEscape);
  window.addEventListener("pagehide", seVa);
  avisa();
}

/** Suelta el audio por completo al salir de la página. */
export function cierra() {
  calla();
  clearTimeout(reposo);
  const c = ctx;
  ctx = null;
  guardadas.clear();
  if (c) setTimeout(() => void c.close(), 250);
}

/* ---------- para los componentes ---------- */

export const useSonando = () => useSyncExternalStore(oye, () => ahora, () => null);

/** El botón que prendió el sonido ya dice Detener: mientras se vea, no hace falta otro. */
let botonALaVista = true;
export const useBotonALaVista = () => useSyncExternalStore(oye, () => botonALaVista, () => true);
export function useAvisaSiSeVe(boton: RefObject<Element | null>, suena: boolean) {
  useEffect(() => {
    if (!suena || !boton.current) return;
    const mira = new IntersectionObserver(
      ([v]) => {
        const seVe = v.intersectionRatio > 0.7;
        if (seVe === botonALaVista) return;
        botonALaVista = seVe;
        avisa();
      },
      /* la cabecera fija tapa la orilla de arriba */
      { rootMargin: "-88px 0px 0px 0px", threshold: [0, 0.7, 1] },
    );
    mira.observe(boton.current);
    return () => mira.disconnect();
  }, [boton, suena]);
}

/** Se calla cuando el apartado sale de la vista o de la página. */
export function useCallaAlSalir(caja: RefObject<Element | null>, prefijo: string) {
  useEffect(() => {
    if (!caja.current) return;
    /* detrás de la cabecera fija ya no se ve */
    const mira = new IntersectionObserver(([v]) => !v.isIntersecting && calla(prefijo), { rootMargin: "-88px 0px 0px 0px" });
    mira.observe(caja.current);
    return () => {
      mira.disconnect();
      calla(prefijo);
    };
  }, [caja, prefijo]);
}
