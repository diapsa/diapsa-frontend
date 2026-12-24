"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import Bandera from "../atoms/Bandera";

/**
 * GloboPaises
 * El globo de puntos de la portada con los países donde opera DIAPSA
 * (Emiliano, 2026-12-23: "mejora ese mapa"). Recorre los países uno por uno;
 * al pasar por un país de la lista o tocarlo, gira hacia él, y también se
 * puede arrastrar.
 *
 * Va en canvas 2D y no en three.js a propósito: son unos 3,000 puntos y la
 * portada ya carga una escena 3D. Los puntos (public/globo-paises.json) se
 * piden cuando la franja se acerca a la pantalla, el dibujo se detiene fuera
 * de ella y, con movimiento reducido, no hay recorrido ni giro.
 *
 * El centro del globo no llega hasta cada país, solo se inclina hacia él:
 * así los siete quedan siempre a la vista y no se asoma la parte del mundo
 * que los puntos no cubren.
 */

export type PaisGlobo = { pais: string; lon: number; lat: number };
type Puntos = { suelo: number[]; paises: Record<string, number[]> };
type V3 = [number, number, number];

const RAD = Math.PI / 180;
const NARANJA = "#fc9f01";
const CENTRO = { lon: -56, lat: 3 };
const TURNO = 3400;
const FINOS = new Set(["Panamá", "República Dominicana", "Ecuador", "Uruguay"]);
const LADO: Record<string, "izq" | "der" | "arriba"> = { "República Dominicana": "der", Uruguay: "der", "España": "arriba" };

const vector = (lon: number, lat: number): V3 => {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
};
const vectores = (l: number[]) => {
  const v: V3[] = [];
  for (let i = 0; i < l.length; i += 2) v.push(vector(l[i] / 10, l[i + 1] / 10));
  return v;
};
const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hacia = (p: PaisGlobo) => ({ lon: CENTRO.lon + (p.lon - CENTRO.lon) * 0.42, lat: CENTRO.lat + (p.lat - CENTRO.lat) * 0.42 });

/** El arco de la base al país, levantado sobre la superficie. */
function arco(a: V3, b: V3): V3[] {
  const w = Math.acos(limitar(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const k = (1 + w * 0.2 * Math.sin(Math.PI * t)) / Math.sin(w);
    const p = Math.sin((1 - t) * w) * k;
    const q = Math.sin(t * w) * k;
    return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
  });
}

export default function GloboPaises({ paises, children, accion }: { paises: PaisGlobo[]; children: ReactNode; accion: ReactNode }) {
  const [activo, setActivo] = useState(0);
  const [fijo, setFijo] = useState(false);
  const [cerca, setCerca] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const vista = useRef({ lon: CENTRO.lon, lat: CENTRO.lat, aLon: CENTRO.lon, aLat: CENTRO.lat, activo: 0, desde: 0 });
  const arrastre = useRef<{ x: number; y: number; lon: number; lat: number } | null>(null);
  const pintar = useRef<() => void>(() => {});

  useEffect(() => {
    const v = vista.current;
    const h = hacia(paises[activo]);
    if (!arrastre.current) Object.assign(v, { aLon: h.lon, aLat: h.lat });
    Object.assign(v, { activo, desde: performance.now() });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      Object.assign(v, { lon: v.aLon, lat: v.aLat });
      pintar.current();
    }
  }, [activo, paises]);

  // El recorrido, mientras nadie haya elegido un país ni movido el globo.
  useEffect(() => {
    if (fijo || !cerca || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reloj = window.setInterval(() => setActivo((a) => (a + 1) % paises.length), TURNO);
    return () => window.clearInterval(reloj);
  }, [fijo, cerca, paises.length]);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ver = new IntersectionObserver(([e]) => setCerca(e.isIntersecting), { rootMargin: "250px 0px" });
    ver.observe(el);
    return () => ver.disconnect();
  }, []);

  useEffect(() => {
    const c = lienzo.current;
    const g = c?.getContext("2d");
    if (!cerca || !c || !g) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const letra = getComputedStyle(c).fontFamily;
    const centros = paises.map((p) => vector(p.lon, p.lat));
    const arcos = centros.slice(1).map((b) => arco(centros[0], b));
    let suelo: V3[] = [];
    let figuras: { v: V3[]; fino: boolean }[] = [];
    let vivo = true;
    let cuadro = 0;
    let ultimo = 0;
    let lado = 0;

    const dibujar = (ahora: number) => {
      const s = vista.current;
      const M = lado / 2;
      const R = lado * 0.43;
      const [sl, cl, sp, cp] = [Math.sin(s.lon * RAD), Math.cos(s.lon * RAD), Math.sin(s.lat * RAD), Math.cos(s.lat * RAD)];
      const girar = ([x, y, z]: V3): V3 => {
        const x1 = x * cl - z * sl;
        const z1 = x * sl + z * cl;
        return [M + x1 * R, M - (y * cp - z1 * sp) * R, y * sp + z1 * cp];
      };
      const puntos = (lista: V3[], r: number, color: string, opacidad: number) => {
        // Cuatro capas de profundidad: hacia la orilla se desvanecen.
        const capas = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
        for (const p of lista) {
          const [x, y, z] = girar(p);
          if (z < 0.04) continue;
          const n = Math.min(3, Math.floor(z * 4));
          const rr = r * (0.55 + 0.45 * z);
          capas[n].moveTo(x + rr, y);
          capas[n].arc(x, y, rr, 0, 7);
        }
        g.fillStyle = color;
        capas.forEach((k, n) => {
          g.globalAlpha = opacidad * [0.3, 0.6, 0.85, 1][n];
          g.fill(k);
        });
        g.globalAlpha = 1;
      };

      g.clearRect(0, 0, lado, lado);
      // La esfera y su halo
      const halo = g.createRadialGradient(M, M, R * 0.9, M, M, R * 1.16);
      halo.addColorStop(0, "rgba(64,160,230,.38)");
      halo.addColorStop(1, "rgba(64,160,230,0)");
      g.fillStyle = halo;
      g.beginPath();
      g.arc(M, M, R * 1.16, 0, 7);
      g.fill();
      const mar = g.createRadialGradient(M - R * 0.35, M - R * 0.4, R * 0.1, M, M, R);
      mar.addColorStop(0, "#12578a");
      mar.addColorStop(0.65, "#06304f");
      mar.addColorStop(1, "#021a2c");
      g.fillStyle = mar;
      g.beginPath();
      g.arc(M, M, R, 0, 7);
      g.fill();
      g.strokeStyle = "rgba(130,200,255,.35)";
      g.lineWidth = 1;
      g.stroke();

      puntos(suelo, R * 0.0085, "#8fc3e8", 0.5);
      figuras.forEach((f, i) => {
        if (i !== s.activo) puntos(f.v, R * (f.fino ? 0.0066 : 0.008), NARANJA, 0.8);
      });
      if (figuras[s.activo]) {
        g.shadowColor = NARANJA;
        g.shadowBlur = R * 0.05;
        puntos(figuras[s.activo].v, R * (figuras[s.activo].fino ? 0.0085 : 0.0098), "#ffc04d", 1);
        g.shadowBlur = 0;
      }

      // Los arcos desde la base; el del país activo se traza y queda encendido
      arcos.forEach((a, i) => {
        const suyo = i + 1 === s.activo;
        const avance = suyo && !quieto ? limitar((ahora - s.desde) / 1300, 0, 1) : 1;
        const hasta = Math.round(avance * 40);
        const q = a.map(girar);
        g.beginPath();
        for (let k = 0; k <= hasta; k++) {
          if (k) g.lineTo(q[k][0], q[k][1]);
          else g.moveTo(q[k][0], q[k][1]);
        }
        g.strokeStyle = suyo ? NARANJA : "rgba(255,255,255,.28)";
        g.lineWidth = suyo ? 2.4 : 1;
        g.setLineDash(suyo ? [] : [2, 5]);
        g.stroke();
        g.setLineDash([]);
        if (suyo && avance < 1) {
          g.fillStyle = "#fff";
          g.beginPath();
          g.arc(q[hasta][0], q[hasta][1], 3.5, 0, 7);
          g.fill();
        }
      });

      // Marcas y nombres; el activo al final para que quede encima
      const orden = centros.map((_, i) => i).filter((i) => i !== s.activo).concat(s.activo);
      for (const i of orden) {
        const [x, y, z] = girar(centros[i]);
        if (z < 0.02) continue;
        const es = i === s.activo;
        if (es && !quieto) {
          const t = ((ahora - s.desde) % 1800) / 1800;
          g.strokeStyle = `rgba(255,192,77,${1 - t})`;
          g.lineWidth = 2;
          g.beginPath();
          g.arc(x, y, 6 + t * 18, 0, 7);
          g.stroke();
        }
        g.fillStyle = es ? "#fff" : NARANJA;
        g.strokeStyle = es ? NARANJA : "#fff";
        g.lineWidth = es ? 3 : 1.5;
        g.beginPath();
        g.arc(x, y, es ? 5.5 : 3.5, 0, 7);
        g.fill();
        g.stroke();

        const nombre = paises[i].pais;
        const tam = limitar(lado * 0.026, 11, 15) + (es ? 2 : 0);
        g.font = `${es ? 800 : 700} ${tam}px ${letra}`;
        const ancho = g.measureText(nombre).width;
        const donde = LADO[nombre] ?? "izq";
        const sep = es ? 14 : 9;
        const tx = limitar(donde === "arriba" ? x - ancho / 2 : donde === "der" ? x + sep : x - sep - ancho, 6, lado - ancho - 6);
        const ty = donde === "arriba" ? y - sep - tam * 0.5 : y;
        g.textBaseline = "middle";
        if (es) {
          g.fillStyle = NARANJA;
          g.beginPath();
          g.roundRect(tx - 7, ty - tam * 0.82, ancho + 14, tam * 1.64, 4);
          g.fill();
          g.fillStyle = "#002e46";
          g.fillText(nombre, tx, ty + 1);
        } else {
          g.strokeStyle = "rgba(2,26,44,.85)";
          g.lineWidth = 4;
          g.lineJoin = "round";
          g.strokeText(nombre, tx, ty + 1);
          g.fillStyle = "rgba(255,255,255,.92)";
          g.fillText(nombre, tx, ty + 1);
        }
      }
    };

    const medir = () => {
      const px = Math.min(window.devicePixelRatio || 1, 2);
      lado = c.clientWidth;
      c.width = c.height = Math.round(lado * px);
      g.setTransform(px, 0, 0, px, 0, 0);
      dibujar(performance.now());
    };
    pintar.current = () => dibujar(performance.now());

    const paso = (t: number) => {
      if (!vivo) return;
      cuadro = requestAnimationFrame(paso);
      if (t - ultimo < 30) return; // 30 cuadros por segundo bastan
      const k = 1 - Math.exp(-Math.min(t - ultimo, 100) / 420);
      ultimo = t;
      const s = vista.current;
      s.lon += (s.aLon - s.lon) * (arrastre.current ? 1 : k);
      s.lat += (s.aLat - s.lat) * (arrastre.current ? 1 : k);
      dibujar(t);
    };

    const tam = new ResizeObserver(medir);
    tam.observe(c);
    fetch("/globo-paises.json")
      .then((r) => (r.ok ? (r.json() as Promise<Puntos>) : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (!vivo) return;
        suelo = vectores(d.suelo);
        figuras = paises.map((p) => ({ v: vectores(d.paises[p.pais] ?? []), fino: FINOS.has(p.pais) }));
        pintar.current();
      })
      // Sin los puntos quedan la esfera, las marcas y los nombres.
      .catch((error) => console.warn("[globo] No se pudieron cargar los puntos:", error));
    if (!quieto) cuadro = requestAnimationFrame(paso);
    return () => {
      vivo = false;
      cancelAnimationFrame(cuadro);
      tam.disconnect();
      pintar.current = () => {};
    };
  }, [cerca, paises]);

  const elegir = (i: number) => {
    setFijo(true);
    setActivo(i);
    // Si ya era el activo, el efecto no corre: hay que volver a él tras un arrastre.
    const h = hacia(paises[i]);
    Object.assign(vista.current, { aLon: h.lon, aLat: h.lat });
  };
  const bajar = (e: PointerEvent<HTMLCanvasElement>) => {
    const s = vista.current;
    arrastre.current = { x: e.clientX, y: e.clientY, lon: s.lon, lat: s.lat };
    e.currentTarget.setPointerCapture(e.pointerId);
    setFijo(true);
  };
  const mover = (e: PointerEvent<HTMLCanvasElement>) => {
    const a = arrastre.current;
    if (!a) return;
    const grados = 130 / e.currentTarget.clientWidth;
    Object.assign(vista.current, {
      aLon: limitar(a.lon - (e.clientX - a.x) * grados, -100, -22),
      aLat: limitar(a.lat + (e.clientY - a.y) * grados, -28, 30),
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      Object.assign(vista.current, { lon: vista.current.aLon, lat: vista.current.aLat });
      pintar.current();
    }
  };
  const soltar = () => {
    arrastre.current = null;
  };

  return (
    <div ref={caja} className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
      <div>
        {children}
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Países donde operamos">
          {paises.map((p, i) => (
            <li key={p.pais}>
              <button
                type="button"
                aria-pressed={i === activo}
                onClick={() => elegir(i)}
                onMouseEnter={() => elegir(i)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold ring-1 transition-colors ${
                  i === activo ? "bg-secondary text-primary ring-secondary" : "bg-white/10 text-white ring-white/20 hover:bg-white/20"
                }`}
              >
                <Bandera pais={p.pais} />
                {p.pais}
              </button>
            </li>
          ))}
        </ul>
        {accion}
      </div>
      <canvas
        ref={lienzo}
        role="img"
        aria-label={`Globo con los países donde opera DIAPSA: ${paises.map((p) => p.pais).join(", ")}`}
        className="mx-auto aspect-square w-full max-w-[36rem] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={bajar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
      />
    </div>
  );
}
