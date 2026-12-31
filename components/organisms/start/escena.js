/**
 * La planta de "¿Dónde te quedaste?" (/servicios/diapsa-start): una sola nave,
 * de día, que empieza deslavada y se llena durante el año. El escritorio del
 * frente cuenta el caso de quien lee.
 *
 * montarAnio(cuadro, { reducido }): el cuadro siempre es de 8:5. Devuelve
 * { muestra({ caso, mes }), proyecta(x, y, z), limpia() }. `mes` es "0" (hoy),
 * "1", "3", "6" o "12". Las letras, los números y los letreros van en HTML
 * encima; sus lugares están en medidas.ts. Solo dibuja mientras algo cambia.
 */
import { DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Sprite, SpriteMaterial, sRGBEncoding, Vector3, Vector4, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EN_BOMBA, bomba, silla, tablero } from "@/lib/planta/maquinas";
import { sentada } from "@/lib/planta/persona";
import { mancha } from "@/lib/planta/taller";
import { EN_VENTILADOR, ventilador } from "@/lib/planta/ventilador";
import { MESA, casco, cinta, colorea, dibuja, llave, maleta, mesa, mide, nave, persona, planos, reportes } from "./escena-piezas";

export const PROPORCION = 8 / 5;
const RAD = Math.PI / 180;
/** Dónde va cada equipo: x, z y tamaño. */
export const LUGAR = { bomba: [-4.35, -0.55, 1], tablero: [0.35, -3.9, 1], ventilador: [4.7, -2.7, 0.92], lavado: [4.6, 1.95, 0.74] };
const EN_MESA = [-0.7, 5.25, -0.14];
/** Por dónde pasa la ruta y dónde se para quien mide. */
export const RUTA = [[-4.25, 0.82], [-1.5, 0.82], [-1.5, -1.9], [0.35, -1.9], [2.2, -1.9], [2.2, -0.75], [3.5, -0.75]];
/** Hacia dónde ve la cámara: centro, distancia, elevación y giro. */
export const VISTAS = {
  hoy: [-0.4, 1.45, 2.75, 9.5, 22, -3],
  gente: [-1.35, 1.12, 1.0, 10.3, 21, -5],
  planta: [0.1, 1.0, 0.45, 13.2, 28, -1],
  cierre: [0.35, 1.35, 1.9, 11.2, 22, 2],
};
const VISTA = { 0: "hoy", 1: "gente", 3: "planta", 6: "planta", 12: "cierre" };
const FONDO = 0xccd7de;
const COSA = { nada: "llave", guardado: "maleta", reporte: "reportes", sefue: "casco", nueva: "planos" };
const suave = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const frena = (u) => 1 - Math.pow(1 - u, 3);
const entre = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));

/** Qué tan llena está la planta: cuánto se deslava cada cosa y qué se ve. */
function plan({ caso = "guardado", mes }) {
  const m = Number(mes);
  const nueva = caso === "nueva";
  const hoy = !m;
  const palido = hoy ? (nueva ? 0 : 0.66) : m === 1 ? 0.5 : m === 3 ? 0.12 : 0;
  const cosa = hoy ? COSA[caso] : "maleta";
  return {
    vista: VISTA[mes],
    palidos: {
      nave: hoy ? (nueva ? 0 : 0.6) : m === 1 ? 0.42 : m === 3 ? 0.2 : m === 6 ? 0.1 : 0,
      bomba: hoy ? palido : 0,
      tablero: m === 3 ? 0 : palido,
      ventilador: palido,
      lavado: m === 6 ? 0.3 : m === 3 ? 0.25 : palido,
      mesa: 0,
    },
    hay: {
      llave: cosa === "llave", maleta: cosa === "maleta", reportes: cosa === "reportes", casco: cosa === "casco", planos: cosa === "planos",
      abierta: !hoy, vacia: hoy && caso === "sefue",
      maestra: m === 1, alumno: m === 1, otro: m === 1,
      apunta: m === 3,
      mide: m === 6 || (hoy && caso === "reporte"),
      sentada: m === 12, depie: m === 12,
      marcas: m >= 3, ruta: m >= 6, pantalla: m === 12, barras: m === 12,
    },
  };
}
/** Cuánto tarda en entrar cada cosa y cuánto espera. */
const TIEMPO = { maestra: [0.5, 0.35], alumno: [0.5, 0.6], otro: [0.5, 0.85], apunta: [0.6, 0.3], mide: [0.9, 0.35], sentada: [0.45, 0.2], depie: [0.6, 0.4], ruta: [0.9, 0.35], pantalla: [0.25, 0.6], barras: [0.7, 0.8], abierta: [0.55, 0.3], marcas: [0.3, 0.6], vacia: [0.45, 0.2] };

const BARRAS = [[0.96, 0.95], [0.85, 0.9], [0.64, 0.7]];
/** El tablero del programa en la pantalla: tres barras y la meta de cada una. */
function pintaTablero(c, w, h, prende, k) {
  c.fillStyle = "#0b1d28";
  c.fillRect(0, 0, w, h);
  if (!prende) return;
  c.globalAlpha = prende;
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#002e46";
  c.fillRect(0, 0, w, 62);
  c.fillStyle = "#fc9f01";
  c.fillRect(26, 22, 150, 18);
  BARRAS.forEach(([v, meta], i) => {
    const y = 104 + i * 92;
    c.fillStyle = "#dbe5eb";
    c.fillRect(26, y, w - 52, 50);
    c.fillStyle = v >= meta ? "#1f8a50" : "#fc9f01";
    c.fillRect(26, y, (w - 52) * v * k, 50);
    c.fillStyle = "#002e46";
    c.fillRect(26 + (w - 52) * meta - 5, y - 13, 10, 76);
  });
  c.globalAlpha = 1;
}

export function montarAnio(cuadro, { reducido = false, nitidez, anchoFijo } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!anchoFijo });
  renderer.outputEncoding = sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(FONDO, 1);
  const lienzo = renderer.domElement;
  lienzo.setAttribute("aria-hidden", "true");
  Object.assign(lienzo.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", touchAction: "pan-y" });

  const escena = new Scene();
  const ojo = new PerspectiveCamera(38, PROPORCION, 0.5, 60);
  const pmrem = new PMREMGenerator(renderer);
  const cuarto = pmrem.fromScene(new RoomEnvironment(), 0.035);
  escena.environment = cuarto.texture;
  pmrem.dispose();
  escena.add(new HemisphereLight(0xffffff, 0xaebfd0, 0.16));
  const sol = new DirectionalLight(0xfff0d8, 0.86);
  sol.position.set(-8, 13, 10);
  sol.castShadow = true;
  const chico = !anchoFijo && cuadro.clientWidth < 560;
  const luzPx = anchoFijo ? 4096 : chico ? 1024 : 2048;
  sol.shadow.mapSize.set(luzPx, luzPx);
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 10, bottom: -9, near: 2, far: 38 });
  sol.shadow.bias = -0.0005;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 2.4;
  escena.add(sol);

  const res = { value: new Vector4(1, 1, 1, 0), fondo: FONDO };
  const partes = {};
  const pone = (id, g, x = 0, y = 0, z = 0, giro = 0, tam = 1) => {
    g.position.set(x, y, z);
    g.rotation.y = giro;
    g.scale.setScalar(tam);
    escena.add(g);
    if (id) (partes[id] ??= []).push(g);
    return g;
  };
  const sombra = mancha([[0, "rgba(16,42,60,.5)"], [0.55, "rgba(16,42,60,.24)"], [1, "rgba(16,42,60,0)"]]);
  const apoyo = (x, z, w, d, op = 1) => {
    const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false, opacity: op }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.012, z);
    escena.add(m);
    return m;
  };

  const planta = pone("nave", nave({ ...res, ambiente: 0.5 }));
  const luces = planta.children[planta.children.length - 1];
  const equipo = (id, g) => pone(id, g, LUGAR[id][0], 0, LUGAR[id][1], 0, LUGAR[id][2]);
  const una = bomba(res, { sola: true });
  equipo("bomba", una);
  equipo("tablero", tablero(res));
  equipo("ventilador", ventilador(res));
  equipo("lavado", bomba(res, { sola: true }));
  apoyo(LUGAR.bomba[0], LUGAR.bomba[1], 5.2, 2.7);
  apoyo(LUGAR.tablero[0], LUGAR.tablero[1] + 0.1, 4, 2);
  apoyo(LUGAR.ventilador[0], LUGAR.ventilador[1], 5.8, 3.4);
  apoyo(LUGAR.lavado[0], LUGAR.lavado[1], 3.9, 2);

  /* ---------- el escritorio y lo que tiene encima ---------- */
  const [ex, ez, eg] = EN_MESA;
  const enMesa = (x, y, z) => new Vector3(ex + x * Math.cos(eg) + z * Math.sin(eg), y, ez - x * Math.sin(eg) + z * Math.cos(eg));
  pone("mesa", mesa(res), ex, 0, ez, eg);
  apoyo(ex, ez, 4.6, 2.3, 0.9);
  const cosas = {};
  const encima = (id, g, x, z, giro = 0, tam = 1) => {
    const p = enMesa(x, MESA.alto, z);
    pone(null, g, p.x, p.y, p.z, eg + giro, tam);
    cosas[id] = { g, y: p.y, piezas: g.piezas ?? [g] };
  };
  const caja = maleta(res);
  encima("maleta", caja, -0.84, 0.02, 0.12, 1.16);
  encima("llave", llave(res), -0.8, 0.1, 0.42, 1.25);
  encima("reportes", reportes(res), -1.02, -0.02, 0.1, 1.2);
  encima("casco", casco(res), -1.1, 0.04, 0.35, 1.2);
  encima("planos", planos(res), -0.86, 0.02, 0, 1.08);

  const asiento = silla(res);
  pone(null, asiento);
  const PANTALLA = MESA.monitor;
  const papel = document.createElement("canvas");
  [papel.width, papel.height] = [600, 368];
  const tabla = dibuja(8, 8, () => {});
  tabla.image = papel;
  const vidrio = new Mesh(new PlaneGeometry(PANTALLA.w, PANTALLA.h), new MeshBasicMaterial({ map: tabla, toneMapped: false }));
  vidrio.position.copy(enMesa(PANTALLA.x, PANTALLA.y, PANTALLA.z + 0.002));
  vidrio.rotation.y = eg;
  escena.add(vidrio);

  /* ---------- la gente ---------- */
  const [bx, bz] = LUGAR.bomba;
  /* cada quien llega caminando desde un poco más atrás: [x, z, giro] */
  const gente = {};
  const llega = (id, g, a, de) => { pone(null, g); gente[id] = { g, a, de }; };
  const abajo = { hombro: -0.06, codo: -0.12 };
  llega("maestra", persona(res, { maestro: true, brazos: [{ hombro: -0.15, codo: -0.9, giro: -0.1 }, { hombro: -0.62, codo: -0.32, giro: 1.02 }] }), [bx - 0.35, bz - 1.3, 0.1], [bx - 1.4, bz - 2.3, 0.6]);
  llega("alumno", persona(res, { morena: true, brazos: [{ hombro: -0.42, codo: -1.15, giro: 0.02, lleva: "colector" }, { hombro: -0.45, codo: -1.05, giro: -0.12 }] }), [bx + 1.95, bz + 1.12, -2.25], [bx + 3.1, bz + 1.6, -1.9]);
  llega("otro", persona(res, { brazos: [{ hombro: -0.45, codo: -1.15, lleva: "tableta" }, { hombro: -0.55, codo: -1.1, giro: -0.2 }] }), [bx - 2.25, bz + 0.95, 1.95], [bx - 3.2, bz + 1.9, 2.2]);
  llega("apunta", persona(res, { maestro: true, brazos: [{ hombro: -0.45, codo: -1.15, lleva: "tableta" }, { hombro: -0.55, codo: -1.1, giro: -0.2 }] }), [2.15, -1.2, 2.2], [1.2, -0.4, 2.2]);
  llega("mide", mide(res), [bx + EN_BOMBA.motor[0] - 0.43, bz + 0.98, Math.PI - 0.9], [bx + 2.7, bz + 1.9, -Math.PI / 2]);
  const lee = sentada(colorea(res));
  const ps = enMesa(0.1, 0, 1.12);
  llega("sentada", lee, [ps.x, ps.z, Math.PI + eg - 0.28], [ps.x, ps.z, Math.PI + eg - 0.28]);
  const pd = enMesa(2.15, 0, 0.35);
  llega("depie", persona(res, { maestro: true, morena: true, brazos: [{ hombro: -0.95, codo: -0.35, giro: 0.1 }, { ...abajo, giro: 0.06 }] }), [pd.x, pd.z, -1.95], [pd.x + 1.3, pd.z + 0.2, -1.6]);

  /* ---------- la ruta y los puntos marcados ---------- */
  const linea = cinta(RUTA, 0.2);
  escena.add(linea);
  const punto = dibuja(96, 96, (c) => { [["#ffffff", 44], ["#fc9f01", 35]].forEach(([k, r]) => { c.fillStyle = k; c.beginPath(); c.arc(48, 48, r, 0, 7); c.fill(); }); });
  const yf = EN_VENTILADOR.y * LUGAR.ventilador[2];
  const marcas = [[bx + EN_BOMBA.motor[0] - 0.05, EN_BOMBA.y + 0.12, bz + 0.47, 0.26, 0], [bx + EN_BOMBA.bomba[0], EN_BOMBA.y, bz + 0.3, 0.26, 0], [LUGAR.ventilador[0] - 0.72, yf + 0.1, LUGAR.ventilador[1] + 0.5, 0.26, 1]].map(([x, y, z, s, tarde]) => {
    const m = new Sprite(new SpriteMaterial({ map: punto, transparent: true, depthWrite: false, toneMapped: false }));
    m.position.set(x, y, z);
    m.scale.setScalar(s);
    m.userData.tarde = tarde;
    escena.add(m);
    return m;
  });

  /* el del tablero va en el piso, frente a su puerta cerrada */
  const piso = new Mesh(new PlaneGeometry(0.62, 0.62), new MeshBasicMaterial({ map: punto, transparent: true, depthWrite: false, toneMapped: false }));
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(RUTA[3][0], 0.03, RUTA[3][1]);
  piso.userData.tarde = 0;
  escena.add(piso);
  marcas.push(piso);

  /* ---------- el estado ---------- */
  let que = plan({ mes: "0" });
  const palido = { ...que.palidos };
  /* cada cosa: su avance de 0 a 1 y desde cuándo cuenta */
  const va = Object.fromEntries(Object.entries(que.hay).map(([k, v]) => [k, v ? 1 : 0]));
  let desde = [...VISTAS[que.vista]];
  let ahora = [...desde];
  let t0 = -1e9;
  let previo = 0;
  let pedido = 0;
  let vivo = true;
  let pintado = "";
  const lleva = (de, a, paso) => (a > de ? Math.min(a, de + paso) : Math.max(a, de - paso));
  const giro = (de, a, k) => de + Math.atan2(Math.sin(a - de), Math.cos(a - de)) * k;

  const pinta = (ms) => {
    pedido = 0;
    if (!vivo) return;
    const t = reducido ? 99 : (ms - t0) / 1000;
    const dt = reducido ? 99 : Math.min(0.05, Math.max(0, (ms - previo) / 1000));
    previo = ms;
    let sigue = t < 0.9;
    /* la cámara */
    const u = suave(entre(0, 0.85, t));
    ahora = desde.map((v, i) => v + (VISTAS[que.vista][i] - v) * u);
    const [x, y, z, d, el, az] = ahora;
    const [e, g] = [el * RAD, az * RAD];
    ojo.position.set(x + d * Math.cos(e) * Math.sin(g), y + d * Math.sin(e), z + d * Math.cos(e) * Math.cos(g));
    ojo.lookAt(x, y, z);

    /* el color */
    for (const [id, meta] of Object.entries(que.palidos)) {
      palido[id] = lleva(palido[id], meta, dt / 0.9);
      if (palido[id] !== meta) sigue = true;
      partes[id].forEach((p) => { p.apaga.value = palido[id]; });
    }
    luces.material.color.setScalar(1 - palido.nave * 0.06);

    /* lo que entra y lo que sale */
    for (const [id, hay] of Object.entries(que.hay)) {
      const [dura, espera] = TIEMPO[id] ?? [0.4, 0.15];
      const meta = hay ? 1 : 0;
      if (va[id] !== meta && (!hay || t >= espera)) va[id] = lleva(va[id], meta, dt / (hay ? dura : 0.2));
      if (va[id] !== meta) sigue = true;
    }
    for (const [id, { g: c, y: suelo, piezas }] of Object.entries(cosas)) {
      const v = va[id];
      c.visible = v > 0.01;
      c.position.y = suelo + (1 - frena(v)) * 0.55;
      piezas.forEach((p) => p.apaga && (p.apaga.value = 1 - v));
    }
    caja.tapa.rotation.x = -1.92 * suave(va.abierta);
    caja.polvo.material.opacity = 1 - va.abierta;
    for (const [id, { g: c, a, de }] of Object.entries(gente)) {
      const v = va[id];
      c.visible = v > 0.01;
      if (!c.visible) continue;
      /* al irse no camina de regreso: se deslava donde está */
      const k = que.hay[id] ? frena(v) : 1;
      c.position.set(de[0] + (a[0] - de[0]) * k, 0, de[1] + (a[1] - de[1]) * k);
      c.rotation.y = giro(de[2], a[2], k);
      const paso = que.hay[id] && c.piernas ? Math.sin(v * 9) * 0.42 * (1 - k) * 2 : 0;
      c.piernas?.forEach((p, i) => (p.rotation.x = i ? -paso : paso));
      c.traverse((o) => o.apaga && (o.apaga.value = 0.95 * (1 - entre(0, 0.7, v))));
    }
    /* la silla: arrimada, ocupada, o vacía y de lado */
    const s1 = enMesa(-0.55, 0, 1.0);
    const s2 = enMesa(0.55, 0, 1.45);
    const kv = suave(va.vacia);
    if (que.hay.sentada) { asiento.position.set(ps.x, 0, ps.z + 0.06); asiento.rotation.y = eg - 0.28; }
    else { asiento.position.lerpVectors(s1, s2, kv); asiento.rotation.y = eg + 0.15 - kv * 2.1; }

    linea.avanza(va.ruta);
    marcas.forEach((m) => { m.material.opacity = m.userData.tarde ? entre(0.8, 1, va.ruta) : va.marcas; });
    const clave = `${va.pantalla.toFixed(2)} ${va.barras.toFixed(3)}`;
    if (clave !== pintado) {
      pintado = clave;
      pintaTablero(papel.getContext("2d"), papel.width, papel.height, va.pantalla, frena(va.barras));
      tabla.needsUpdate = true;
    }
    renderer.shadowMap.needsUpdate = true;
    renderer.render(escena, ojo);
    if (!reducido && sigue) pide();
  };
  const pide = () => { if (!pedido && vivo) pedido = requestAnimationFrame(pinta); };

  const ajusta = () => {
    const ancho = anchoFijo ?? cuadro.clientWidth;
    if (!ancho) return;
    const alto = Math.round(ancho / PROPORCION);
    const px = nitidez ?? Math.min(window.devicePixelRatio || 1, ancho < 560 ? 1.75 : 2);
    renderer.setPixelRatio(px);
    renderer.setSize(ancho, alto, false);
    res.value.set(ancho * px, alto * px, (ancho < 560 ? 0.75 : 1.05) * px, 0);
    /* cambiar de tamaño borra el lienzo: se vuelve a dibujar en el mismo cuadro */
    cancelAnimationFrame(pedido);
    pinta(performance.now());
  };
  const mira = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(ajusta);
  cuadro.appendChild(lienzo);
  mira?.observe(cuadro);
  ajusta();

  return {
    lienzo,
    muestra(nuevo) {
      const p = plan(nuevo);
      desde = [...ahora];
      que = p;
      t0 = previo = performance.now();
      if (reducido) pinta(t0);
      else pide();
    },
    /** Dónde cae en el cuadro un punto de la planta, en por ciento. */
    proyecta(x, y, z) {
      const v = new Vector3(x, y, z).project(ojo);
      return [((v.x + 1) / 2) * 100, ((1 - v.y) / 2) * 100].map((n) => Math.round(n * 10) / 10);
    },
    info: () => renderer.info.render,
    limpia() {
      vivo = false;
      cancelAnimationFrame(pedido);
      mira?.disconnect();
      escena.traverse((o) => {
        o.geometry?.dispose?.();
        const m = o.material;
        if (m) { m.map?.dispose?.(); m.dispose?.(); }
      });
      cuarto.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      lienzo.remove();
    },
  };
}
