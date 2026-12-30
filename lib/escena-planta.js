/**
 * La planta de "¿Qué no se te puede parar?" (/servicios/monitoreo-continuo).
 * Retoma los equipos de la escena original de esta página
 * (lib/escena-monitoreo-continuo.js) en una sola losa, sin ciclo y mandada por
 * los botones: al elegir un equipo la cámara se acerca, su sensor se enciende
 * y ahí se queda. Solo dibuja mientras algo cambia.
 *
 * montarPlanta(cuadro, { reducido, base }): la escena llena el cuadro, y `base` es
 * la caja de 8:5 donde cae la vista; lo que sobra alrededor se sigue dibujando.
 * Devuelve { enfoca(id), senala(id), proyecta(x, y, z), limpia() }.
 * Los letreros y los botones van en HTML encima; sus lugares están en
 * components/organisms/continuo/medidas.ts porque la base siempre es de 8:5.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, QuadraticBezierCurve3, Scene, SphereGeometry, Sprite, SpriteMaterial, sRGBEncoding, Vector3, Vector4, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BANDA, EN_BOMBA, EN_TRAFO, PANTALLA, VENTANA, antena, banda, bomba, cabezal, camaraTermica, chumacera, escritorio, gabineteGases, monton, poste, sensorAcustico, sensorVibracion, silla, tablero, terrones, transformador } from "./planta/maquinas";
import { analista, sentada } from "./planta/persona";
import { C, NARANJA, abre, canto, caja as bloque, lineal, mancha, tubo } from "./planta/taller";

export const PROPORCION = 8 / 5;
const RAD = Math.PI / 180;
const LUGAR = { bomba: [-5.1, 2.6], tablero: [-1.5, 0.1], transformador: [2.35, 1.75], respaldo: [6.5, 1.75], banda: [0.3, -3.0], tengo: [-6.55, -0.9] };
const PAR = [-1.15, 1.15];
/** Hacia dónde ve la cámara: centro, distancia, elevación y giro. */
export const VISTAS = {
  vacio: [0.18, 0.7, -0.2, 33.8, 30, 17],
  bomba: [-4.75, 0.98, 2.5, 10.2, 22, 20],
  tablero: [-0.7, 1.25, 0.9, 9.6, 14, -11],
  transformador: [2.0, 1.4, 1.9, 10.4, 19, -8],
  banda: [5.2, 1.75, -2.5, 8.4, 24, -4],
  respaldo: [6.2, 1.1, 2.1, 12.8, 27, 24],
  tengo: [-6.75, 1.85, -0.6, 9.6, 23, 8],
};
const VIAJE = 0.9;
const TINTA = new Vector3(0x0e / 255, 0x35 / 255, 0x50 / 255);
const NARANJA_VIVO = new Vector3(0xfc / 255, 0x9f / 255, 0x01 / 255);
const suave = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const entre = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));

export function montarPlanta(cuadro, { reducido = false, base = cuadro, nitidez, anchoFijo } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!anchoFijo });
  renderer.outputEncoding = sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0, 0);
  const lienzo = renderer.domElement;
  lienzo.setAttribute("aria-hidden", "true");
  Object.assign(lienzo.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", touchAction: "pan-y" });

  const escena = new Scene();
  const ojo = new PerspectiveCamera(24, PROPORCION, 1, 80);
  const pmrem = new PMREMGenerator(renderer);
  const cuarto = pmrem.fromScene(new RoomEnvironment(), 0.035);
  escena.environment = cuarto.texture;
  pmrem.dispose();
  escena.add(new HemisphereLight(0xffffff, 0xaebfd0, 0.2));
  const sol = new DirectionalLight(0xfff4e2, 0.92);
  sol.position.set(-7, 15, 9);
  sol.castShadow = true;
  const luzPx = anchoFijo ? 4096 : cuadro.clientWidth < 560 ? 1024 : 2048;
  sol.shadow.mapSize.set(luzPx, luzPx);
  Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 2, far: 36 });
  sol.shadow.bias = -0.0005;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 2.2;
  escena.add(sol);

  const res = { value: new Vector4(1, 1, 1.3, 0) };
  const partes = {}; /* de quién es cada malla, para atenuarla */
  const pone = (id, g, x = 0, y = 0, z = 0, giro = 0, padre = escena) => {
    g.position.set(x, y, z);
    if (giro) g.rotation.y = giro;
    padre.add(g);
    if (id) (partes[id] ??= []).push(g);
    return g;
  };

  /* ---------- el piso ---------- */
  {
    const t = abre(res);
    t.pon(canto(18.4, 0.34, 9.8, 0.06), "hule", 0xf3f6f8, 0.35, -0.17, -0.3);
    /* el pasillo pintado y las juntas del concreto */
    [-1.32].forEach((z) => t.pon(bloque(18, 0.006, 0.05), "hule", 0xa9bdca, 0.35, 0.006, z, undefined, true));
    [-5.6, -2.6, 0.4, 3.4, 6.4].forEach((x) => t.pon(bloque(0.018, 0.004, 9.6), "hule", 0xd6e0e6, x + 1.0, 0.005, -0.3, undefined, true));
    pone("piso", t.cierra());
  }
  const sombra = mancha([[0, "rgba(16,42,60,.5)"], [0.55, "rgba(16,42,60,.26)"], [1, "rgba(16,42,60,0)"]]);
  const apoyo = (x, z, w, d, op = 1) => {
    const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false, opacity: op }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.012, z);
    escena.add(m);
  };

  /* ---------- las máquinas ---------- */
  const [bx, bz] = LUGAR.bomba;
  const [tx, tz] = LUGAR.tablero;
  const [fx, fz] = LUGAR.transformador;
  const [rx, rz] = LUGAR.respaldo;
  const [kx, kz] = LUGAR.banda;
  const [px, pz] = LUGAR.tengo;
  pone("bomba", bomba(res, { sola: true }), bx, 0, bz);
  pone("tablero", tablero(res), tx, 0, tz);
  pone("transformador", transformador(res), fx, 0, fz);
  const una = bomba(res);
  pone("respaldo", una, rx, 0, rz + PAR[0]);
  const otra = una.clone();
  pone("respaldo", otra, rx, 0, rz + PAR[1]);
  pone("respaldo", cabezal(res, PAR), rx, 0, rz);
  pone("banda", banda(res), kx, 0, kz);
  apoyo(bx, bz, 5, 2.6); apoyo(tx, tz + 0.05, 4.2, 2); apoyo(fx, fz + 0.1, 5.2, 3.8); apoyo(rx, rz, 5, 5, 0.9); apoyo(kx - BANDA.L / 2 + 1.15, kz, 3.4, 3.2); apoyo(px, pz, 3.6, 2.6, 0.8); apoyo(kx + BANDA.L / 2 + 0.72, kz, 2.4, 2, 0.9);

  /* material sobre la banda */
  const PASO = 0.36;
  const carga = new Group();
  carga.rotation.z = BANDA.a;
  carga.position.set(kx, BANDA.medio, kz);
  escena.add(carga);
  const terron = pone("banda", terrones(res, 26, PASO), -BANDA.L / 2 + 1.75, BANDA.r, 0, 0, carga);
  pone("banda", monton(res), kx + BANDA.L / 2 + 0.72, 0.68, kz);

  /* ---------- lo que se queda puesto ---------- */
  const sensores = [];
  const monta = (id, g, x, y, z, giro) => { pone(id, g, x, y, z, giro); sensores.push(g); return g; };
  const vib = sensorVibracion(res);
  const S1 = new Vector3(bx + EN_BOMBA.motor[0], EN_BOMBA.motor[1] + 0.01, bz);
  monta("bomba", vib, S1.x, S1.y, S1.z);
  const vib2 = vib.clone();
  monta("bomba", vib2, bx + EN_BOMBA.bomba[0], EN_BOMBA.bomba[1] - 0.03, bz);

  /* cámara térmica del tablero: a un lado, fuera del giro de las puertas */
  const conCamara = (id, x, z, alto, mira) => {
    pone(id, poste(res, alto), x, 0, z);
    const c = monta(id, camaraTermica(res), x, alto + 0.24, z);
    c.lookAt(mira);
    return c;
  };
  const blanco = new Vector3(tx + VENTANA.x, VENTANA.y, tz + VENTANA.z);
  conCamara("tablero", tx + 1.75, tz + 2.55, 1.72, blanco);
  const polea = new Vector3(kx + (BANDA.L / 2) * Math.cos(BANDA.a), BANDA.medio + (BANDA.L / 2) * Math.sin(BANDA.a), kz + 0.7);
  conCamara("banda", polea.x - 1.35, kz + 2.0, 2.5, polea);

  const g1 = EN_TRAFO.gases;
  const gab = monta("transformador", gabineteGases(res), fx + g1[0], g1[1] + 0.14, fz + g1[2]);
  const a1 = EN_TRAFO.acustico;
  const acu = monta("transformador", sensorAcustico(res), fx + a1[0], a1[1], fz + a1[2] - 0.06);
  const toma = EN_TRAFO.toma;
  const cano = [[fx + toma[0], toma[1], fz + toma[2] + 0.1], [fx + toma[0], toma[1], fz + 1.32], [fx + g1[0] + 0.26, toma[1], fz + 1.32]];
  {
    const t = abre(res);
    t.pon(tubo(cano, 0.036, 0.12, 12), "metal", C.claro);
    pone("transformador", t.cierra());
  }

  /* ---------- el puesto de quien lee ---------- */
  pone("tengo", antena(res), px - 1.75, 0, pz - 0.75);
  pone("tengo", escritorio(res), px, 0, pz);
  pone("tengo", silla(res), px - 0.35, 0, pz + 1.0);
  const lectora = pone(null, sentada(res), px - 0.35, 0, pz + 0.92, Math.PI);
  partes.tengo.push(...lectora.children);
  const ANTENA = new Vector3(px - 1.75, 3.1, pz - 0.75);

  /* ---------- la analista de la ruta ---------- */
  const ruta = pone(null, analista(res));
  partes.respaldo.push(...ruta.children);
  const [ESPERA, MIDE] = [[rx + 1.7, rz + 2.5, -1.9], [rx + EN_BOMBA.motor[0] - 0.43, rz + PAR[1] + 0.98, Math.PI - 0.9]];

  /* ---------- lo que se ve al elegir ---------- */
  const basico = (o) => new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, ...o });
  const dibuja = (w, h, f) => {
    const l = document.createElement("canvas");
    l.width = w; l.height = h;
    f(l.getContext("2d"), w, h);
    const tex = new CanvasTexture(l);
    tex.encoding = sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  };
  /* la ventana: tres conexiones, y la de en medio se calienta */
  const conexiones = (caliente) => dibuja(256, 256, (c, w, h) => {
    c.fillStyle = "#1a1030";
    c.fillRect(0, 0, w, h);
    [0.22, 0.5, 0.78].forEach((u, i) => {
      const x = u * w;
      const quema = caliente && i === 1;
      const g = c.createLinearGradient(0, 0, 0, h);
      (quema ? [[0, "#7a2a86"], [0.3, "#e0632f"], [0.5, "#ffe9a8"], [0.7, "#e0632f"], [1, "#7a2a86"]] : [[0, "#43297a"], [0.5, "#6a3f95"], [1, "#43297a"]]).forEach(([a, t]) => g.addColorStop(a, t));
      if (quema) {
        const b = c.createRadialGradient(x, h / 2, 4, x, h / 2, 78);
        b.addColorStop(0, "rgba(255,170,60,.95)"); b.addColorStop(0.5, "rgba(214,80,60,.5)"); b.addColorStop(1, "rgba(122,42,134,0)");
        c.fillStyle = b;
        c.fillRect(0, 0, w, h);
      }
      c.fillStyle = g;
      c.fillRect(x - 17, 10, 34, h - 20);
      c.fillRect(x - 28, h / 2 - 26, 56, 52);
      c.fillStyle = quema ? "#fffbe6" : "#8a62b4";
      c.beginPath(); c.arc(x, h / 2, 13, 0, 7); c.fill();
    });
  });
  const vidrio = (tex, z) => {
    const m = new Mesh(new PlaneGeometry(VENTANA.w, VENTANA.h), basico({ map: tex }));
    m.position.set(blanco.x, blanco.y, blanco.z + z);
    escena.add(m);
    return m;
  };
  const fria = vidrio(conexiones(false), 0.012);
  const ardiente = vidrio(conexiones(true), 0.016);

  /* lo que alcanza a ver cada cámara */
  const vista = (camara, esquinas, fin = 1) => {
    escena.updateMatrixWorld(true);
    const punta = camara.localToWorld(new Vector3(0, 0, 0.36));
    const v = [];
    const k = [];
    esquinas.forEach((e, i) => { const s = esquinas[(i + 1) % 4]; v.push(...punta.toArray(), ...e, ...s); k.push(1, 1, 1, 1, 1, 1, 1, fin, 1, 1, 1, fin); });
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
    g.setAttribute("color", new BufferAttribute(new Float32Array(k), 4));
    const m = new Mesh(g, basico({ color: lineal(NARANJA), side: DoubleSide, vertexColors: true }));
    escena.add(m);
    return m;
  };
  const camaras = sensores.filter((g) => g !== vib && g !== vib2 && g !== gab && g !== acu);
  const [w2, h2] = [VENTANA.w / 2 + 0.06, VENTANA.h / 2 + 0.06];
  const cono = vista(camaras[0], [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [blanco.x + a * w2, blanco.y + b * h2, blanco.z + 0.08]));
  /* aquí no hay ventana donde termine: se desvanece al llegar al rodamiento */
  const conoB = vista(camaras[1], [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [polea.x + a * 0.2, polea.y + b * 0.2, polea.z + 0.12]), 0);

  /* la chumacera que se calienta */
  const chuma = new Group();
  const pielChuma = new MeshStandardMaterial({ color: lineal(C.marino), roughness: 0.5, envMapIntensity: 0.46 });
  chumacera().forEach((g) => { const m = new Mesh(g, pielChuma); m.castShadow = m.receiveShadow = true; chuma.add(m); });
  chuma.position.copy(polea);
  chuma.rotation.z = BANDA.a;
  escena.add(chuma);
  const calor = mancha([[0, "rgba(255,196,84,.95)"], [0.35, "rgba(240,110,40,.6)"], [0.7, "rgba(150,50,140,.22)"], [1, "rgba(120,40,140,0)"]]);
  const brillo = (x, y, z, s, tex, delante = true) => {
    const m = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: !delante }));
    m.position.set(x, y, z);
    m.scale.setScalar(s);
    escena.add(m);
    return m;
  };
  const halo = brillo(polea.x, polea.y, polea.z + 0.16, 0.85, calor);
  /* aro que marca el rodamiento */
  const aro = brillo(S1.x, EN_BOMBA.y + 0.02, bz + 0.45, 1.18, dibuja(256, 256, (c) => {
    [["#ffffff", 26], ["#fc9f01", 16]].forEach(([k, g]) => { c.strokeStyle = k; c.lineWidth = g; c.beginPath(); c.arc(128, 128, 104, 0, 7); c.stroke(); });
  }));
  /* burbujas que van al gabinete y sonido que llega al sensor */
  const [k0, k1, k2] = cano.map((p) => new Vector3(...p));
  const camino = (v) => (v < 0.5 ? k0.clone().lerp(k1, v * 2) : k1.clone().lerp(k2, v * 2 - 1));
  const burbuja = new MeshBasicMaterial({ color: lineal(NARANJA) });
  const burbujas = [0, 1, 2].map(() => { const m = new Mesh(new SphereGeometry(0.075, 14, 10), burbuja); escena.add(m); return m; });
  const ondas = [0, 1].map((i) => brillo(fx + a1[0], a1[1], fz + a1[2] + 0.2, 0.95 + i * 0.5, dibuja(256, 256, (c) => {
    [["#ffffff", 22], ["#fc9f01", 12]].forEach(([k, g]) => {
      c.strokeStyle = k; c.lineWidth = g; c.lineCap = "round";
      [[-0.62, 0.62], [Math.PI - 0.62, Math.PI + 0.62]].forEach(([p, q]) => { c.beginPath(); c.arc(128, 128, 112, p, q); c.stroke(); });
    });
  })));

  /* la pantalla: primero la alarma, luego ya revisada */
  const pantalla = (lista) => dibuja(640, 384, (c, w, h) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h);
    c.fillStyle = lista ? "#1f8a50" : "#fc9f01"; c.fillRect(0, 0, w, 104);
    c.fillStyle = lista ? "#ffffff" : "#002e46"; c.font = "800 62px system-ui, sans-serif"; c.textBaseline = "middle";
    c.fillText(lista ? "Revisada" : "Alarma", 118, 55);
    c.lineWidth = 12; c.lineCap = c.lineJoin = "round"; c.strokeStyle = c.fillStyle;
    c.beginPath();
    if (lista) { c.moveTo(38, 54); c.lineTo(58, 76); c.lineTo(94, 32); c.stroke(); }
    else { c.moveTo(66, 24); c.lineTo(66, 58); c.stroke(); c.beginPath(); c.arc(66, 82, 7, 0, 7); c.fill(); }
    /* la tendencia que sube */
    c.strokeStyle = "#c9d6df"; c.lineWidth = 3;
    [170, 230, 290].forEach((y) => { c.beginPath(); c.moveTo(36, y); c.lineTo(400, y); c.stroke(); });
    c.setLineDash([14, 12]); c.strokeStyle = "#fc9f01"; c.lineWidth = 6; c.beginPath(); c.moveTo(36, 200); c.lineTo(400, 200); c.stroke(); c.setLineDash([]);
    c.strokeStyle = "#0b4a6b"; c.lineWidth = 9; c.beginPath();
    [[36, 318], [90, 308], [140, 314], [195, 296], [245, 288], [300, 250], [350, 206], [400, 152]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    /* lo que escribe quien revisa */
    [150, 200, 250, 300].forEach((y, i) => { c.fillStyle = i ? "#d5e0e7" : "#0b4a6b"; c.fillRect(446, y, [150, 158, 120, 140][i], 20); });
  });
  const P = PANTALLA;
  const cara = (tex, z) => {
    const m = new Mesh(new PlaneGeometry(P.w, P.h), basico({ map: tex }));
    m.position.set(px + P.x, P.y, pz + P.z + z);
    escena.add(m);
    return m;
  };
  const alarma = cara(pantalla(false), 0.002);
  const revisada = cara(pantalla(true), 0.006);

  /* los pulsos que viajan a la antena */
  const pulsoTex = mancha([[0, "rgba(255,255,255,1)"], [0.22, "rgba(252,159,1,1)"], [0.5, "rgba(252,159,1,.55)"], [1, "rgba(252,159,1,0)"]], 64);
  const origen = { bomba: S1, tablero: camaras[0].position, transformador: gab.position.clone().setY(1.5), banda: camaras[1].position };
  const pulsos = Object.fromEntries(Object.entries(origen).map(([id, p]) => {
    const medio = p.clone().add(ANTENA).multiplyScalar(0.5);
    medio.y += 1.9;
    return [id, { va: new QuadraticBezierCurve3(p.clone(), medio, ANTENA), luz: brillo(0, 0, 0, 0.5, pulsoTex) }];
  }));

  const llega = brillo(0, 0, 0, 0.42, pulsoTex);
  const MONITOR = new Vector3(px + P.x, P.y + 0.3, pz + P.z + 0.1);

  /* ---------- el estado ---------- */
  let elegido = "vacio";
  let desde = [...VISTAS.vacio];
  let ahora = [...VISTAS.vacio];
  let t0 = -1e9;
  let previo = 0;
  let corrido = 0;
  let cuadroPedido = 0;
  let vivo = true;
  const activo = {}; /* qué tan encendido está lo de cada equipo */
  const paso = { ruta: 0 };
  const TODOS = ["bomba", "tablero", "transformador", "banda", "respaldo", "tengo"];
  TODOS.forEach((id) => (activo[id] = 0));
  const apagado = Object.fromEntries([...TODOS, "piso"].map((id) => [id, 0]));
  const siguen = { tengo: ["tengo", "bomba", "tablero", "banda"] };
  const violeta = lineal(0x7a2a86);
  const naranja = lineal(0xf0681f);
  const negro = new Color(0);
  const marino = lineal(C.marino);
  const palido = lineal(0xc3d3de);

  const pinta = (ms) => {
    cuadroPedido = 0;
    if (!vivo) return;
    const fijo = reducido;
    const t = fijo ? 99 : (ms - t0) / 1000;
    const dt = fijo ? 99 : Math.min(0.05, Math.max(0, (ms - previo) / 1000));
    previo = ms;
    /* la cámara */
    const u = suave(entre(0, VIAJE, t));
    ahora = desde.map((v, i) => v + (VISTAS[elegido][i] - v) * u);
    const [x, y, z, d, el, az] = ahora;
    const e = el * RAD;
    const g = az * RAD;
    ojo.position.set(x + d * Math.cos(e) * Math.sin(g), y + d * Math.sin(e), z + d * Math.cos(e) * Math.cos(g));
    ojo.lookAt(x, y, z);

    /* qué se enciende y qué se atenúa */
    for (const id of TODOS) {
      const meta = id === elegido && t > VIAJE * 0.72 ? 1 : 0;
      const k = dt / 0.35;
      activo[id] = meta > activo[id] ? Math.min(meta, activo[id] + k) : Math.max(meta, activo[id] - k * 1.6);
    }
    for (const id of Object.keys(apagado)) {
      const meta = elegido === "vacio" || id === "piso" || (siguen[elegido] ?? [elegido]).includes(id) ? 0 : 0.5;
      apagado[id] += Math.sign(meta - apagado[id]) * Math.min(Math.abs(meta - apagado[id]), dt * 1.4);
      partes[id]?.forEach((p) => { if (p.apaga) p.apaga.value = apagado[id]; });
    }
    pielChuma.color.copy(marino).lerp(palido, apagado.banda * 1.5);
    const lejos = entre(14, 30, d);
    const tam = 1 + lejos * 0.65;
    sensores.forEach((s) => s.scale.setScalar(s === gab ? 1 + lejos * 0.12 : tam));

    /* cada equipo, con lo suyo */
    aro.material.opacity = activo.bomba;
    aro.scale.setScalar(1.18 + (1 - activo.bomba) * 0.5);
    cono.material.opacity = 0.05 * lejos + 0.24 * activo.tablero;
    ardiente.material.opacity = activo.tablero;
    conoB.material.opacity = 0.05 * lejos + 0.55 * activo.banda;
    halo.material.opacity = activo.banda * 0.95;
    pielChuma.emissive.copy(negro).lerp(violeta, Math.min(1, activo.banda * 2)).lerp(naranja, Math.max(0, activo.banda * 2 - 1));
    pielChuma.emissiveIntensity = activo.banda * 0.9;
    burbujas.forEach((b, i) => {
      b.visible = activo.transformador > 0.02;
      const v = fijo || t > 3 ? 0.18 + i * 0.32 : (0.18 + i * 0.32 + Math.max(0, t - 0.6) * (1 / 2.4)) % 1;
      b.position.copy(camino(v));
      b.scale.setScalar(Math.max(0.01, activo.transformador));
    });
    ondas.forEach((o, i) => (o.material.opacity = activo.transformador * entre(0.75 + i * 0.3, 1.1 + i * 0.3, t)));
    if (elegido === "banda" && t < 2.4 && !fijo) corrido = (corrido + dt * 0.9 * (1 - entre(1.5, 2.4, t))) % PASO;
    terron.position.x = -BANDA.L / 2 + 1.75 + corrido;
    fria.material.opacity = 1 - apagado.tablero;
    alarma.material.opacity = 1 - apagado.tengo;
    revisada.material.opacity = elegido === "tengo" ? entre(2.35, 2.6, t) : 1 - apagado.tengo;

    /* la analista camina hasta la que trabaja, o regresa */
    const metaRuta = elegido === "respaldo" ? 1 : 0;
    const antes = paso.ruta;
    if (metaRuta !== paso.ruta && (t > 0.35 || fijo)) paso.ruta += Math.sign(metaRuta - paso.ruta) * Math.min(Math.abs(metaRuta - paso.ruta), dt / 1.05);
    const r = suave(paso.ruta);
    const [ax, az2, a0] = ESPERA;
    const [mx, mz, m0] = MIDE;
    const rumbo = Math.atan2(mx - ax, mz - az2);
    const giro = (de, a, k) => de + Math.atan2(Math.sin(a - de), Math.cos(a - de)) * k;
    ruta.position.set(ax + (mx - ax) * r, 0, az2 + (mz - az2) * r);
    ruta.rotation.y = paso.ruta < 0.2 ? giro(a0, rumbo, entre(0, 0.2, paso.ruta)) : giro(rumbo, m0, entre(0.78, 1, paso.ruta));
    const zancada = paso.ruta !== antes ? Math.sin(paso.ruta * 14) * 0.5 * Math.sin(Math.PI * paso.ruta) : 0;
    ruta.piernas.forEach((p, i) => (p.rotation.x = i ? -zancada : zancada));

    /* un solo pulso, y se queda quieto */
    let quedan = false;
    for (const [id, { va, luz }] of Object.entries(pulsos)) {
      const manda = elegido === id ? 1.25 : elegido === "tengo" && id !== "transformador" ? 0.75 + Object.keys(pulsos).indexOf(id) * 0.12 : 1e3;
      const v = entre(manda, manda + 0.95, t);
      luz.visible = !fijo && v > 0 && v < 1;
      quedan ||= !fijo && t < manda + 1 && manda < 9;
      if (luz.visible) { luz.position.copy(va.getPoint(suave(v))); luz.scale.setScalar(0.3 + lejos * 0.4); }
    }

    const v = entre(2.0, 2.4, t);
    llega.visible = !fijo && elegido === "tengo" && v > 0 && v < 1;
    if (llega.visible) llega.position.copy(ANTENA).lerp(MONITOR, v);

    renderer.shadowMap.needsUpdate = true;
    renderer.render(escena, ojo);
    if (!fijo && (t < 3.1 || quedan || paso.ruta !== metaRuta)) pide();
  };
  const pide = () => { if (!cuadroPedido && vivo) cuadroPedido = requestAnimationFrame(pinta); };

  const mide = () => {
    const de = cuadro.getBoundingClientRect();
    const en = base.getBoundingClientRect();
    const ancho = anchoFijo ?? cuadro.clientWidth;
    const alto = anchoFijo ? Math.round(ancho / PROPORCION) : cuadro.clientHeight;
    if (!ancho || !alto) return;
    const px2 = nitidez ?? Math.min(window.devicePixelRatio || 1, ancho < 560 ? 1.5 : 2);
    renderer.setPixelRatio(px2);
    renderer.setSize(ancho, alto, false);
    res.value.set(ancho * px2, alto * px2, (ancho < 560 ? 0.8 : 1.15) * px2, 0);
    if (anchoFijo) ojo.setViewOffset(ancho, alto, 0, 0, ancho, alto);
    else ojo.setViewOffset(en.width, en.height, de.left - en.left, de.top - en.top, ancho, alto);
    /* cambiar de tamaño borra el lienzo: se vuelve a dibujar en el mismo cuadro */
    cancelAnimationFrame(cuadroPedido);
    pinta(performance.now());
  };
  const mira = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(mide);
  cuadro.appendChild(lienzo);
  mira?.observe(cuadro);
  if (base !== cuadro) mira?.observe(base);
  mide();

  return {
    lienzo,
    /** Lleva la cámara a un equipo, o de regreso a toda la planta con "vacio". */
    enfoca(id) {
      if (id === elegido) return;
      desde = [...ahora];
      elegido = id;
      t0 = previo = performance.now();
      pide();
    },
    /** Contornea en naranja el equipo que se señala; sin id, ninguno. */
    senala(id) {
      for (const [de, piezas] of Object.entries(partes))
        for (const p of piezas) {
          if (!p.tinta) continue;
          p.tinta.uTinta.value.copy(de === id ? NARANJA_VIVO : TINTA);
          p.tinta.uGrosor.value = de === id ? 3 : 1;
          p.tinta.uTope.value = de === id ? 0.07 : 0.016;
        }
      pide();
    },
    /** Dónde cae en el cuadro un punto de la planta, en por ciento. */
    proyecta(x, y, z) {
      const v = new Vector3(x, y, z).project(ojo);
      return [((v.x + 1) / 2) * 100, ((1 - v.y) / 2) * 100].map((n) => Math.round(n * 10) / 10);
    },
    info: () => renderer.info.render,
    limpia() {
      vivo = false;
      cancelAnimationFrame(cuadroPedido);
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
