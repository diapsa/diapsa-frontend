/**
 * La planta de noche de "Una noche, cinco alarmas"
 * (/servicios/monitoreo-continuo/diagnostico-remoto). Usa las máquinas de
 * lib/planta con otra luz y otra cámara: un pasillo visto a la altura de quien
 * entra de turno, a oscuras, con una lámpara tenue sobre cada equipo.
 *
 * montarGuardia(cuadro, { reducido }): el cuadro siempre es de 8:5. Devuelve
 * { muestra({ vista, luz }), senala(id), proyecta(x, y, z), limpia() }.
 * `vista` es "planta" o el equipo que se abrió; `luz`, la alarma encendida.
 * Las horas, los números y las gráficas van en HTML encima; sus lugares están
 * en components/organisms/remoto/medidas.ts. Solo dibuja mientras algo cambia.
 */
import { AdditiveBlending, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Fog, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, NormalBlending, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShaderMaterial, SphereGeometry, SpotLight, Sprite, SpriteMaterial, sRGBEncoding, Vector3, Vector4, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BANDA, EN_BOMBA, VENTANA, banda, bomba, cabezal, camaraTermica, chumacera, motor, sensorVibracion, tablero } from "./planta/maquinas";
import { C, NARANJA, abre, caja, canto, cil, lineal, mancha, torno } from "./planta/taller";
import { EN_VENTILADOR, ventilador } from "./planta/ventilador";

export const PROPORCION = 8 / 5;
export const NOCHE = 0x002338;
const RAD = Math.PI / 180;
/** Dónde va cada equipo: x, z y giro. */
export const LUGAR = { tablero: [-4.95, 0.7, 0.6], par: [-4.3, -5.3, 0], arranque: [0.95, -5.4, 0], despegado: [4.2, -10.6, Math.PI], ventilador: [3.35, 0.6, 0] };
const PAR = [-1.15, 1.15];
/** Hacia dónde ve la cámara: centro, distancia, elevación y giro. */
export const VISTAS = {
  planta: [-0.3, 1.95, -1.5, 16.1, 8.5, 0],
  arranque: [1.15, 1.2, -5.4, 7.6, 13, -13],
  despegado: [-1.0, 1.1, -9.5, 5.7, 23, -9],
  tablero: [-4.65, 1.62, 1.2, 7.4, 7, 27],
  ventilador: [2.95, 1.7, 0.4, 9.0, 11, -30],
  par: [-3.7, 1.25, -5.1, 8.8, 18, 30],
};
const VIAJE = 0.7;
/* las que no eran nada se apagan al abrirlas; las demás se quedan encendidas */
const SE_APAGA = { arranque: 1, par: 1 };
const suave = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const entre = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));

/** Cielo de noche para las ventanas. */
function claro() {
  const l = document.createElement("canvas");
  l.width = 256; l.height = 64;
  const c = l.getContext("2d");
  c.fillStyle = "#0b3350";
  c.fillRect(0, 0, 256, 64);
  const g = c.createRadialGradient(176, 10, 4, 176, 10, 150);
  g.addColorStop(0, "#3a7ea6"); g.addColorStop(0.45, "rgba(30,88,124,.75)"); g.addColorStop(1, "rgba(11,51,80,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 64);
  const t = new CanvasTexture(l);
  t.encoding = sRGBEncoding;
  return t;
}

/** Arma la planta en la escena y entrega lo que se mueve o se enciende. */
export function armaPlanta(escena, res) {
  const partes = {};
  const pone = (id, g, x = 0, y = 0, z = 0, giro = 0) => {
    g.position.set(x, y, z);
    g.rotation.y = giro;
    escena.add(g);
    if (id) (partes[id] ??= []).push(g);
    return g;
  };
  /* de un punto de la máquina a un punto de la planta */
  const en = (id, x, y, z) => {
    const [px, pz, a] = LUGAR[id];
    return new Vector3(px + x * Math.cos(a) + z * Math.sin(a), y, pz - x * Math.sin(a) + z * Math.cos(a));
  };

  /* ---------- la nave ---------- */
  const piso = new Mesh(new PlaneGeometry(90, 90), new MeshStandardMaterial({ color: lineal(0x3a6480), roughness: 0.9, envMapIntensity: 0.07 }));
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  escena.add(piso);
  {
    const t = abre(res);
    /* las dos rayas del pasillo y las juntas del concreto */
    [-2.05, 0.85].forEach((x) => t.pon(caja(0.1, 0.008, 22), "hule", 0x9fb4c0, x, 0.004, 6.2, undefined, true));
    t.pon(caja(9, 0.008, 0.1), "hule", 0x9fb4c0, -0.6, 0.004, -4.8, undefined, true);
    [5, 0, -5, -10, -15].forEach((z) => t.pon(caja(40, 0.004, 0.03), "hule", 0x1c4560, 0, 0.003, z, undefined, true));
    /* columnas, trabes y largueros */
    for (const z of [4.5, -3.4, -10.2, -17]) {
      for (const x of [-8.9, 8.9]) {
        t.pon(caja(0.1, 7.4, 0.42), "pintura", 0x3d6680, x, 3.7, z);
        [-0.2, 0.2].forEach((d) => t.pon(caja(0.44, 7.4, 0.06), "pintura", 0x3d6680, x, 3.7, z + d));
        t.pon(canto(0.8, 0.3, 0.8, 0.03), "hule", C.concreto, x, 0.15, z);
      }
      t.pon(caja(18.2, 0.5, 0.16), "pintura", 0x3d6680, 0, 7.1, z);
    }
    [-6, -2, 2, 6].forEach((x) => t.pon(caja(0.14, 0.22, 26), "pintura", 0x34586f, x, 7.42, -6));
    /* el muro del fondo y sus ventanas */
    t.pon(caja(20, 3.6, 0.2), "hule", 0x2f556d, 0, 1.8, -18);
    t.pon(caja(20, 1.2, 0.2), "hule", 0x2f556d, 0, 7.3, -18);
    for (let i = 0; i <= 10; i++) t.pon(caja(0.12, 3.2, 0.24), "pintura", 0x24465c, -9 + i * 1.8, 5.2, -17.95);
    [4.6, 5.7].forEach((y) => t.pon(caja(20, 0.07, 0.22), "pintura", 0x24465c, 0, y, -17.95));
    pone(null, t.cierra());
  }
  /* la luna no se ve: solo aclara un lado de las ventanas */
  const cielo = new Mesh(new PlaneGeometry(20, 3.4), new MeshBasicMaterial({ map: claro(), fog: false }));
  cielo.position.set(0, 5.2, -18.02);
  escena.add(cielo);

  const sombra = mancha([[0, "rgba(0,14,24,.85)"], [0.5, "rgba(0,14,24,.5)"], [1, "rgba(0,14,24,0)"]]);
  const apoyo = (id, x, z, w, d) => {
    const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false }));
    m.rotation.set(-Math.PI / 2, 0, LUGAR[id][2]);
    m.position.copy(en(id, x, 0.012, z));
    escena.add(m);
  };

  /* ---------- las máquinas ---------- */
  const lugar = (id, g, y = 0) => pone(id, g, LUGAR[id][0], y, LUGAR[id][1], LUGAR[id][2]);
  lugar("arranque", bomba(res, { sola: true }));
  lugar("tablero", tablero(res));
  lugar("ventilador", ventilador(res));
  const una = bomba(res);
  PAR.forEach((z, i) => pone("par", i ? una.clone() : una, LUGAR.par[0], 0, LUGAR.par[1] + z));
  lugar("par", cabezal(res, PAR));
  lugar("despegado", banda(res));
  apoyo("arranque", 0.3, 0, 5.4, 3); apoyo("tablero", 0, 0.1, 4.4, 2.4); apoyo("ventilador", 0, 0, 6, 3.6); apoyo("par", 0.2, 0, 5.4, 5.6); apoyo("despegado", BANDA.L / 2 + 0.2, -0.6, 4, 4);

  /* la banda enseña su motorreductor: trae la chumacera que en el molde va aparte y el pie donde se apoya */
  const cabeza = [(BANDA.L / 2) * Math.cos(BANDA.a), BANDA.medio + (BANDA.L / 2) * Math.sin(BANDA.a)];
  {
    const t = abre(res);
    t.pon(chumacera().map((g) => g.rotateZ(BANDA.a)), "pintura", C.marino, cabeza[0], cabeza[1], 0.7);
    const [cx, alto] = [cabeza[0], cabeza[1] - 0.42];
    t.pon(canto(2.5, 0.2, 1.3, 0.03), "hule", C.concreto, cx - 0.55, 0.1, -1.3);
    [0.36, -0.42, -1.36].forEach((x) => [-0.36, 0.34].forEach((z) => t.pon(caja(0.1, alto - 0.12, 0.1), "pintura", C.oscuro, cx + x, alto / 2 + 0.12, -1.3 + z)));
    t.pon(canto(2.0, 0.09, 0.92, 0.02), "pintura", C.oscuro, cx - 0.5, alto + 0.09, -1.3);
    [-0.38, 0.36].forEach((z) => t.pon(caja(1.8, 0.07, 0.05), "pintura", C.oscuro, cx - 0.5, 0.95, -1.3 + z));
    /* reductor en la flecha de la polea y su motor, a lo largo de la banda */
    t.pon(canto(0.62, 0.5, 0.56, 0.05), "pintura", C.claro, cx, cabeza[1] - 0.02, -1.28);
    t.pon(canto(0.7, 0.05, 0.64, 0.015), "pintura", C.medio, cx, cabeza[1] + 0.05, -1.28);
    t.pon(cil(0.03, 0.05, 6), "metal", C.oscuro, cx + 0.2, cabeza[1] + 0.25, -1.4);
    lugar("despegado", t.cierra());
    const m = abre(res);
    motor(m, 0, 0, 0.26);
    const q = en("despegado", cx - 0.98, 0, -1.3);
    pone("despegado", m.cierra(), q.x, cabeza[1], q.z, LUGAR.despegado[2]);
  }

  /* cada bomba del par trae su botonera, con la luz que dice que trabaja */
  const trabaja = PAR.map((z) => {
    const t = abre(res);
    t.pon(caja(0.07, 1.0, 0.07), "metal", C.oscuro, 0, 0.5, 0);
    t.pon(canto(0.3, 0.42, 0.16, 0.03), "pintura", C.tablero, 0, 1.16, 0);
    [-0.07, 0.07].forEach((x, i) => t.pon(cil(0.035, 0.05, 14).rotateX(Math.PI / 2), "pintura", i ? 0xb8443a : 0x2f8f5b, x, 1.06, 0.09));
    const p = en("par", -0.1, 0, z + 0.86);
    pone("par", t.cierra(), p.x, 0, p.z, 0.4);
    const foco = new Mesh(new SphereGeometry(0.075, 18, 12), new MeshBasicMaterial({ color: lineal(0x2a4a58) }));
    foco.position.set(p.x, 1.44, p.z);
    escena.add(foco);
    return foco;
  });

  /* ---------- lo que mide ---------- */
  const vib = sensorVibracion(res);
  const monta = (id, x, y, z) => { const p = en(id, x, y, z); return pone(id, vib.clone(), p.x, p.y, p.z); };
  const [mx, my] = EN_BOMBA.motor;
  const [sx, sy] = EN_VENTILADOR.sensor;
  const flojo = monta("despegado", cabeza[0] - 0.05, cabeza[1] + 0.23, -1.24);
  monta("despegado", cabeza[0] - 1.36, cabeza[1] + 0.25, -1.3);
  const s1 = monta("arranque", mx, my + 0.01, 0);
  const s2 = PAR.map((z) => monta("par", mx, my + 0.01, z))[1];
  const s3 = monta("ventilador", sx, sy, 0);
  /* la cámara térmica cuelga del techo: así no tapa a nadie en el pasillo */
  const camara = en("tablero", 1.55, 3.2, 2.8);
  {
    const t = abre(res);
    t.pon(cil(0.045, 7.1 - camara.y, 12), "metal", C.oscuro, 0, (7.1 - camara.y) / 2 + 0.2, 0);
    t.pon(canto(0.16, 0.2, 0.16, 0.02), "metal", C.oscuro, 0, 0.24, 0);
    pone("tablero", t.cierra(), camara.x, camara.y, camara.z);
  }
  const termica = pone("tablero", camaraTermica(res), camara.x, camara.y, camara.z);
  const ventana = en("tablero", VENTANA.x, VENTANA.y, VENTANA.z);
  termica.lookAt(ventana);

  return { partes, en, pone, flojo, trabaja, cabeza, ventana, avisos: { arranque: s1.position, despegado: flojo.position, tablero: en("tablero", VENTANA.x, VENTANA.y, VENTANA.z + 0.1), ventilador: s3.position, par: s2.position } };
}

/** Las luces de la noche: la luna por las ventanas y una lámpara tenue por equipo. */
export function alumbra(escena, res, { luzPx = 2048 } = {}) {
  escena.fog = new Fog(new Color(NOCHE), 15, 40);
  escena.add(new HemisphereLight(lineal(0x8fc0e2), lineal(0x0a2a3d), 0.2));
  const luna = new DirectionalLight(lineal(0x9fd0f2), 0.34);
  luna.position.set(7, 12, -13);
  luna.target.position.set(0, 0, -4);
  luna.castShadow = true;
  luna.shadow.mapSize.set(luzPx, luzPx);
  Object.assign(luna.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 2, far: 40 });
  luna.shadow.bias = -0.0006;
  luna.shadow.normalBias = 0.04;
  luna.shadow.radius = 3;
  escena.add(luna, luna.target);
  const lamparas = {};
  const t = abre(res);
  const haces = {};
  for (const [id, x, y, z, fuerza, ancho = 0.62] of [["tablero", -4.1, 5.5, 2.3, 0.95], ["par", -4.4, 5.3, -4.9, 1.0, 0.6], ["arranque", 1.0, 5.1, -5.4, 0.95], ["despegado", -1.4, 5.3, -10.4, 1.05], ["ventilador", 2.4, 5.5, 2.0, 1.0, 0.62]]) {
    const l = new SpotLight(lineal(0xd7ebf8), fuerza, 13, ancho, 0.95, 1.1);
    l.position.set(x, y, z);
    const [lx, lz] = LUGAR[id];
    l.target.position.set(id === "despegado" ? x - 0.1 : lx + (x - lx) * 0.3, 0.4, id === "despegado" ? -11.4 : lz + (z - lz) * 0.2);
    escena.add(l, l.target);
    lamparas[id] = l;
    t.pon(torno([[0.07, 0.34], [0.1, 0.24], [0.36, 0.05], [0.4, 0], [0.36, 0], [0.06, 0.2]], 28), "pintura", 0x4a7792, x, y, z);
    t.pon(cil(0.02, 7.1 - y, 8), "hule", C.hule, x, (7.1 + y) / 2 + 0.15, z);
    const f = new Mesh(new CircleGeometry(0.33, 28), new MeshBasicMaterial({ color: lineal(0xcfe6f5), side: DoubleSide }));
    f.rotation.x = Math.PI / 2;
    f.position.set(x, y + 0.015, z);
    escena.add(f);
    /* el haz: apenas un velo */
    const haz = new Mesh(new CylinderGeometry(0.34, 2.3, y, 40, 1, true), new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { uK: { value: 1 } },
      vertexShader: "varying float h; varying vec3 n; varying vec3 v; void main() { h = uv.y; vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
      fragmentShader: "uniform float uK; varying float h; varying vec3 n; varying vec3 v; void main() { float b = pow(abs(dot(normalize(n), normalize(v))), 2.0); gl_FragColor = vec4(vec3(0.42, 0.66, 0.82) * uK * 0.13 * b * h * h, 1.0); }",
    }));
    haz.position.set(x, y / 2, z);
    haz.renderOrder = 1;
    escena.add(haz);
    haces[id] = haz.material.uniforms.uK;
  }
  escena.add(t.cierra());
  return { luna, lamparas, haces };
}

/** La ventana del tablero: tres conexiones y la de en medio más caliente. */
export function conexiones() {
  const l = document.createElement("canvas");
  l.width = l.height = 256;
  const c = l.getContext("2d");
  c.fillStyle = "#1a1030";
  c.fillRect(0, 0, 256, 256);
  const calor = c.createRadialGradient(128, 128, 6, 128, 128, 84);
  calor.addColorStop(0, "rgba(255,170,60,.95)"); calor.addColorStop(0.5, "rgba(214,80,60,.5)"); calor.addColorStop(1, "rgba(122,42,134,0)");
  c.fillStyle = calor;
  c.fillRect(0, 0, 256, 256);
  [46, 128, 210].forEach((x, i) => {
    const quema = i === 1;
    const g = c.createLinearGradient(0, 0, 0, 256);
    (quema ? [[0, "#7a2a86"], [0.3, "#e0632f"], [0.5, "#ffe9a8"], [0.7, "#e0632f"], [1, "#7a2a86"]] : [[0, "#43297a"], [0.5, "#7a479c"], [1, "#43297a"]]).forEach(([a, k]) => g.addColorStop(a, k));
    c.fillStyle = g;
    c.fillRect(x - 17, 10, 34, 236);
    c.fillRect(x - 27, 102, 54, 52);
    c.fillStyle = quema ? "#fffbe6" : "#9a72c0";
    c.beginPath(); c.arc(x, 128, 13, 0, 7); c.fill();
  });
  const tex = new CanvasTexture(l);
  tex.encoding = sRGBEncoding;
  return tex;
}

/** El lugar donde iba algo: un aro de trazos. */
function aroPunteado() {
  const l = document.createElement("canvas");
  l.width = l.height = 256;
  const c = l.getContext("2d");
  c.setLineDash([46, 35.7]);
  [["rgba(0,21,34,.75)", 34], ["#ffffff", 18]].forEach(([k, g]) => { c.strokeStyle = k; c.lineWidth = g; c.beginPath(); c.arc(128, 128, 104, 0, 7); c.stroke(); });
  const t = new CanvasTexture(l);
  t.encoding = sRGBEncoding;
  return t;
}

export function montarGuardia(cuadro, { reducido = false, nitidez, anchoFijo } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!anchoFijo });
  renderer.outputEncoding = sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(NOCHE, 1);
  const lienzo = renderer.domElement;
  lienzo.setAttribute("aria-hidden", "true");
  Object.assign(lienzo.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", touchAction: "pan-y" });

  const escena = new Scene();
  const ojo = new PerspectiveCamera(32, PROPORCION, 0.5, 60);
  const pmrem = new PMREMGenerator(renderer);
  const cuarto = pmrem.fromScene(new RoomEnvironment(), 0.035);
  escena.environment = cuarto.texture;
  pmrem.dispose();
  const res = Object.assign({ value: new Vector4(1, 1, 1, 0) }, { fondo: NOCHE, tinta: 0x001522, ambiente: 0.32, tonos: { [C.concreto]: 0x8197a4 } });
  const { partes, en, flojo, trabaja, cabeza, ventana, avisos } = armaPlanta(escena, res);
  const chico = !anchoFijo && cuadro.clientWidth < 560;
  const { lamparas, haces } = alumbra(escena, res, { luzPx: anchoFijo ? 4096 : chico ? 1024 : 2048 });

  /* ---------- lo que se enciende ---------- */
  const aviso = new PointLight(lineal(NARANJA), 0, 5.5, 1.6);
  escena.add(aviso);
  const brillo = (tex, orden = 0, suma = false) => {
    const m = new Sprite(new SpriteMaterial({ map: tex, blending: suma ? AdditiveBlending : NormalBlending, transparent: true, depthWrite: false, depthTest: false, fog: false, opacity: 0 }));
    m.renderOrder = orden;
    escena.add(m);
    return m;
  };
  const halo = brillo(mancha([[0, "rgba(255,170,80,1)"], [0.14, "rgba(255,104,10,.85)"], [0.4, "rgba(240,72,0,.3)"], [1, "rgba(220,56,0,0)"]]), 0, true);
  const verdes = trabaja.map((f) => {
    const m = brillo(mancha([[0, "rgba(150,255,196,.95)"], [0.2, "rgba(60,214,130,.5)"], [1, "rgba(30,160,90,0)"]], 64), 1, true);
    m.position.copy(f.position);
    m.scale.setScalar(0.7);
    return m;
  });
  const [apagado, prendido] = [lineal(0x2a4a58), lineal(0x7dffbb)];
  const caliente = new Mesh(new PlaneGeometry(VENTANA.w, VENTANA.h), new MeshBasicMaterial({ map: conexiones(), fog: false }));
  caliente.position.copy(ventana).add(en("tablero", 0, 0, 0.012).sub(en("tablero", 0, 0, 0)).setY(0));
  caliente.rotation.y = LUGAR.tablero[2];
  escena.add(caliente);
  /* aro sobre el rodamiento del ventilador */
  const aroTex = (() => {
    const l = document.createElement("canvas");
    l.width = l.height = 256;
    const c = l.getContext("2d");
    [["rgba(0,21,34,.7)", 28], ["#fc9f01", 16]].forEach(([k, g]) => { c.strokeStyle = k; c.lineWidth = g; c.beginPath(); c.arc(128, 128, 104, 0, 7); c.stroke(); });
    const t = new CanvasTexture(l);
    t.encoding = sRGBEncoding;
    return t;
  })();
  const aro = brillo(aroTex, 2);
  aro.position.copy(en("ventilador", EN_VENTILADOR.rodamiento, EN_VENTILADOR.y, 0.42));

  /* el sensor que se suelta: de la caja del reductor a la base, donde queda acostado; arriba, un aro punteado marca su lugar vacío */
  const arriba = flojo.position.clone();
  const abajo = en("despegado", cabeza[0] - 0.3, 0.32, -1.8);
  const vacio = brillo(aroPunteado(), 2);
  vacio.position.copy(arriba).setY(arriba.y + 0.1);
  vacio.scale.setScalar(0.42);
  const posa = (v) => {
    const u = Math.min(1, v / 0.72);
    flojo.position.lerpVectors(arriba, abajo, u);
    flojo.position.y = v < 0.72 ? arriba.y - (arriba.y - abajo.y) * u * u : abajo.y + Math.sin(((v - 0.72) / 0.28) * Math.PI) * 0.12;
    flojo.rotation.set(0, v * 0.45, (Math.PI / 2) * Math.min(1, v * 1.25));
    flojo.scale.setScalar(1 + v * 0.35);
  };

  /* ---------- el estado ---------- */
  let vista = "planta";
  let luz = null;
  let desde = [...VISTAS.planta];
  let ahora = [...VISTAS.planta];
  let t0 = -1e9;
  let previo = 0;
  let pedido = 0;
  let vivo = true;
  /** @type {string | undefined} */
  let senalado;
  let dondeLuz = null;
  let prende = 0;
  const hecho = { cae: 0, entra: 0, aro: 0 };
  const lleva = (de, a, paso) => (a > de ? Math.min(a, de + paso) : Math.max(a, de - paso));

  const pinta = (ms) => {
    pedido = 0;
    if (!vivo) return;
    const t = reducido ? 99 : (ms - t0) / 1000;
    const dt = reducido ? 99 : Math.min(0.05, Math.max(0, (ms - previo) / 1000));
    previo = ms;
    const u = suave(entre(0, VIAJE, t));
    ahora = desde.map((v, i) => v + (VISTAS[vista][i] - v) * u);
    const [x, y, z, d, el, az] = ahora;
    const [e, g] = [el * RAD, az * RAD];
    ojo.position.set(x + d * Math.cos(e) * Math.sin(g), y + d * Math.sin(e), z + d * Math.cos(e) * Math.cos(g));
    ojo.lookAt(x, y, z);
    const cerca = entre(15.5, 9.5, d);

    /* la luz de la alarma: una sola, y cambia de lugar apagada */
    const apaga = vista !== "planta" && SE_APAGA[vista] && t > VIAJE + 0.75;
    const quiere = luz && !apaga ? 1 : 0;
    if (reducido) { dondeLuz = luz; prende = quiere; }
    else if (dondeLuz !== luz) { prende = lleva(prende, 0, dt / 0.16); if (!prende) dondeLuz = luz; }
    else prende = lleva(prende, quiere, dt / (quiere ? 0.4 : 0.55));

    const llego = t > VIAJE * 0.9;
    if (vista === "despegado" && llego) hecho.cae = lleva(hecho.cae, 1, dt / 0.5);
    if (vista === "par" && llego) hecho.entra = lleva(hecho.entra, 1, dt / 0.6);
    hecho.aro = lleva(hecho.aro, vista === "ventilador" && llego ? 1 : 0, dt / 0.35);
    posa(hecho.cae);
    /* la primera trabaja toda la noche; la segunda entra cuando se abre su alarma */
    [1, hecho.entra].forEach((k, i) => { trabaja[i].material.color.copy(apagado).lerp(prendido, k); verdes[i].material.opacity = k * 0.8; });
    vacio.material.opacity = vista === "despegado" ? entre(0.35, 1, hecho.cae) : 0;
    aro.material.opacity = hecho.aro;
    aro.scale.setScalar(1.06 + (1 - hecho.aro) * 0.5);

    const p = dondeLuz && avisos[dondeLuz];
    if (p) {
      const tab = dondeLuz === "tablero";
      halo.position.set(p.x, p.y + (tab ? 0 : 0.18), p.z);
      /* ya en el piso, la luz va sobre la cápsula acostada */
      if (dondeLuz === "despegado") halo.position.add(new Vector3(-0.17, -0.1, 0.1).multiplyScalar(hecho.cae));
      aviso.position.set(p.x + (tab ? 0.4 : -0.3), p.y + (tab ? 0.1 : 0.75), p.z + 0.8);
    }
    halo.scale.setScalar(2.1 - cerca * 1.05);
    halo.material.opacity = prende * (0.95 - cerca * 0.35);
    aviso.intensity = prende * (2.1 - cerca * (dondeLuz === "tablero" ? 1.5 : 0.7));

    /* se atenúa lo que no se está viendo, y sube la lámpara de lo que sí */
    for (const [id, l] of Object.entries(lamparas)) {
      const meta = vista === id ? 1.55 : senalado === id ? 1.7 : vista === "planta" ? 1 : 0.55;
      l.userData.base ??= l.intensity;
      l.userData.k = lleva(l.userData.k ?? 1, meta, dt / 0.5);
      l.intensity = l.userData.base * l.userData.k;
      haces[id].value = l.userData.k;
    }

    renderer.shadowMap.needsUpdate = true;
    renderer.render(escena, ojo);
    if (!reducido && (t < 2.4 || dondeLuz !== luz || Object.values(lamparas).some((l) => Math.abs(l.userData.k - (vista === "planta" ? 1 : l.userData.k)) > 0.01))) pide();
  };
  const pide = () => { if (!pedido && vivo) pedido = requestAnimationFrame(pinta); };

  const mide = () => {
    const ancho = anchoFijo ?? cuadro.clientWidth;
    if (!ancho) return;
    const alto = Math.round(ancho / PROPORCION);
    const px = nitidez ?? Math.min(window.devicePixelRatio || 1, ancho < 560 ? 1.75 : 2);
    renderer.setPixelRatio(px);
    renderer.setSize(ancho, alto, false);
    res.value.set(ancho * px, alto * px, (ancho < 560 ? 0.7 : 1) * px, 0);
    cancelAnimationFrame(pedido);
    pinta(performance.now());
  };
  const mira = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(mide);
  cuadro.appendChild(lienzo);
  mira?.observe(cuadro);
  mide();

  return {
    lienzo,
    /** Qué se ve y qué alarma está encendida. */
    muestra(a) {
      if (a.vista !== vista) { desde = [...ahora]; vista = a.vista; }
      luz = a.luz ?? null;
      senalado = undefined;
      t0 = previo = performance.now();
      pide();
    },
    /** Sube la lámpara del equipo que se señala; sin id, ninguna. */
    senala(id) {
      if (id === senalado) return;
      senalado = id;
      if (performance.now() - t0 > 1700) { desde = [...ahora]; t0 = performance.now() - 1700; }
      previo = performance.now();
      pide();
    },
    /** Dónde cae en el cuadro un punto de la planta, en por ciento. */
    proyecta(x, y, z) {
      const v = new Vector3(x, y, z).project(ojo);
      return [((v.x + 1) / 2) * 100, ((1 - v.y) / 2) * 100].map((n) => Math.round(n * 10) / 10);
    },
    avisos,
    partes,
    en,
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
