/**
 * El trazo de "¿Cuándo te enteras?" (/servicios/seguridad-de-ductos): un ducto
 * enterrado, visto en corte, donde cada evento pasa en su lugar. Al cambiar de
 * evento la cámara viaja por el trazo; al cambiar de patrulla a vigilancia el
 * mismo lugar regresa a cuando apenas empezaba y aparece quién lo nota.
 * Solo dibuja mientras algo cambia.
 *
 * montarDucto(cuadro, { reducido, base, alPerder }): la escena llena el cuadro y `base` es
 * la caja de 8:5 donde cae la vista. Devuelve { muestra(evento, modo),
 * proyecta(x, y, z), limpia() } y llama a `alPerder` si el navegador le quita el
 * WebGL. Los letreros van en HTML encima.
 */
import { AdditiveBlending, CanvasTexture, CircleGeometry, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, SphereGeometry, SpotLight, Sprite, SpriteMaterial, sRGBEncoding, TorusGeometry, Vector3, Vector4, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { NARANJA, lineal, mancha } from "../../../../lib/planta/taller";
import { ESTACION, centinela, cerca, ducto, estacion, fibra, huellas, matorral, monitor, posteMarcador } from "./equipo";
import { CAMINO, DUCTO, FIBRA, HOYO, terreno } from "./terreno";
import { camioneta, excavadora } from "./vehiculos";

export const PROPORCION = 8 / 5;
const RAD = Math.PI / 180;
/** Hacia dónde ve la cámara: centro, distancia, elevación y giro. */
export const VISTAS = {
  excava: [-4.35, 0.35, -0.7, 17.4, 15, 13],
  entra: [2.7, -0.3, -0.7, 15.6, 20, 9],
  fuga: [12.8, 0.55, -1.2, 15.4, 20, -12],
  suelo: [-10.7, -0.3, -0.9, 15.4, 20, -17],
};
/** Los postes marcadores. El de en medio es el de la excavación. */
export const POSTES = [[-9.45, -0.6], [-0.75, -0.75], [7.1, -0.75]];
const VIAJE = 0.9;
const REGRESA = 0.75;
const HONDO = { patrulla: 1.72, vigilancia: 0.5 };
/* perno del cucharón, en el plano del brazo: a qué distancia, a qué altura y con qué giro */
const BRAZO = { patrulla: [3.98, -0.56, -0.16], vigilancia: [3.86, 0.42, -0.2] };
const PASO = { de: -1.2, a: 1.75 }; /* lo que avanza la camioneta que entra */
const TRAMO = 3.4;

const suave = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const sale = (u) => 1 - Math.pow(1 - u, 3);
const entre = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const mezcla = (a, b, u) => a + (b - a) * u;

export function montarDucto(cuadro, { reducido = false, base = cuadro, nitidez, anchoFijo, alPerder = () => {} } = {}) {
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
  const ojo = new PerspectiveCamera(24, PROPORCION, 1, 90);
  const pmrem = new PMREMGenerator(renderer);
  const cuarto = pmrem.fromScene(new RoomEnvironment(), 0.035);
  escena.environment = cuarto.texture;
  pmrem.dispose();
  const cielo = new HemisphereLight(0xffffff, 0xb9b39a, 0.22);
  const sol = new DirectionalLight(0xfff1dc, 0.86);
  sol.castShadow = true;
  const chico = cuadro.clientWidth < 560;
  sol.shadow.mapSize.setScalar(anchoFijo ? 4096 : chico ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -9.5, right: 9.5, top: 7, bottom: -7, near: 2, far: 40 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.05;
  sol.shadow.radius = 2.4;
  escena.add(cielo, sol, sol.target);
  /* los faros de la camioneta que entra de noche */
  const faros = new SpotLight(0xffe9b8, 0, 11, 0.42, 0.75, 1.1);
  escena.add(faros, faros.target);

  const res = { value: new Vector4(1, 1, 1.3, 0) };
  const pone = (g, x = 0, y = 0, z = 0, padre = escena) => { g.position.set(x, y, z); padre.add(g); return g; };

  const suelo = terreno({ fino: !chico });
  pone(suelo.grupo);
  pone(ducto(res));
  pone(estacion(res));
  pone(cerca(res));
  pone(matorral(res));
  const marcador = posteMarcador(res);
  POSTES.forEach(([x, z], i) => pone(i ? marcador.clone() : marcador, x, 0, z));

  /* ---------- lo que pasa ---------- */
  const maquina = pone(excavadora(res), HOYO.x - 4.05, 0, -1.72);
  maquina.torre.rotation.y = -0.4;
  const patrulla = pone(camioneta(res, { patrulla: true }), CAMINO.x + 0.72, 0, -2);
  patrulla.rotation.y = Math.PI / 2;
  const intrusa = pone(camioneta(res), 0, 0, -1.7);
  const rastro = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [mezcla(-1.2, 8.4, u), -1.7 - 1.5 * Math.pow(Math.max(0, u - 0.62) / 0.38, 2)]; });
  const marcas = huellas(rastro);
  marcas.forEach((m) => escena.add(m));

  /* ---------- lo que vigila ---------- */
  const vigia = pone(centinela(res), POSTES[1][0], 2.18, POSTES[1][1]);
  vigia.rotation.y = -0.42;
  const oido = pone(monitor(res), ESTACION.monitor, 0, ESTACION.z + 0.95);
  oido.rotation.y = -0.45;
  const hilo = pone(fibra(res));

  const basico = (o) => new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, ...o });
  const brillo = (tex, s, delante = false) => { const m = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: !delante })); m.scale.setScalar(s); escena.add(m); return m; };
  const luzTex = mancha([[0, "rgba(255,255,255,1)"], [0.2, "rgba(255,208,110,.95)"], [0.5, "rgba(252,159,1,.45)"], [1, "rgba(252,159,1,0)"]], 64);
  const foquito = brillo(luzTex, 0.6, true);

  /* arcos que salen de un punto y llegan a quien escucha: naranja con filo blanco */
  const arcos = (n, r0, paso, abre, giro) => {
    const g = new Group();
    for (let i = 0; i < n; i++) {
      const arco = new Group();
      [[0.075, 0xffffff, 0], [0.043, NARANJA, 0.02]].forEach(([w, color, z]) => {
        const m = new Mesh(new TorusGeometry(r0 + i * paso, w, 8, 36, abre), basico({ color: lineal(color), depthTest: false }));
        m.rotation.z = giro - abre / 2;
        m.position.z = z;
        m.renderOrder = 4 + z * 10;
        arco.add(m);
      });
      g.add(arco);
    }
    escena.add(g);
    return g;
  };
  /* la excavación se siente en el suelo, hacia el poste */
  const ondas = arcos(4, 0.8, 0.42, 0.78, -0.2);
  ondas.position.set(HOYO.x + 0.25, -0.34, 0.05);
  /* el gas que escapa se oye en el monitor */
  const sonido = arcos(3, 0.42, 0.26, 1.0, 0.12);
  sonido.position.set(ESTACION.valvula + 0.12, ESTACION.y + 1.3, ESTACION.z + 0.7);
  const enciende = (g, v) => g.children.forEach((a, i) => { const k = entre(i * 0.55, i * 0.55 + 0.6, v * (g.children.length * 0.55 + 0.1)); a.visible = k > 0; a.children.forEach((m) => (m.material.opacity = k)); });

  /* el tramo de fibra que avisa: banda blanca y naranja, a rayas */
  const rayas = (() => {
    const l = document.createElement("canvas");
    l.width = l.height = 64;
    const c = l.getContext("2d");
    c.fillStyle = "#fc9f01";
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "#ffffff";
    [[-64, 0], [0, 64]].forEach(([a, b]) => { c.beginPath(); c.moveTo(a + 32, 64); c.lineTo(b, 64); c.lineTo(b + 64, 0); c.lineTo(a + 96, 0); c.fill(); });
    const t = new CanvasTexture(l);
    t.encoding = sRGBEncoding;
    t.wrapS = RepeatWrapping;
    t.anisotropy = 8;
    return t;
  })();
  const banda = (alto) => {
    const g = new Group();
    const marco = new Mesh(new PlaneGeometry(1, 1), basico({ color: lineal(0x002e46), transparent: false }));
    const cara = new Mesh(new PlaneGeometry(1, 1), basico({ map: rayas, transparent: false }));
    cara.position.z = 0.012;
    g.add(marco, cara);
    pone(g, 0, FIBRA.y, FIBRA.z + 0.085);
    /** De dónde a dónde va. */
    g.va = (a, b) => {
      const w = Math.max(0.001, b - a);
      g.visible = w > 0.05;
      g.position.x = (a + b) / 2;
      marco.scale.set(w + 0.09, alto + 0.09, 1);
      cara.scale.set(w, alto, 1);
      const u = cara.geometry.attributes.uv;
      [[0, 1], [w / alto / 1.6, 1], [0, 0], [w / alto / 1.6, 0]].forEach(([p, q], i) => u.setXY(i, p, q));
      u.needsUpdate = true;
    };
    return g;
  };
  const avisa = banda(0.2);
  /* el suelo que cambió, alrededor de la fibra */
  const calido = mancha([[0, "rgba(236,110,20,.95)"], [0.5, "rgba(236,110,20,.55)"], [1, "rgba(236,110,20,0)"]]);
  calido.encoding = sRGBEncoding;
  const tibio = new Mesh(new PlaneGeometry(5.4, 1.9), basico({ map: calido }));
  pone(tibio, CAMINO.x, FIBRA.y + 0.02, 0.012);

  /* la abolladura */
  const golpe = new Group();
  const rayones = new Group();
  {
    const liso = (g, color, x, y, z) => { const m = new Mesh(g, new MeshBasicMaterial({ color: lineal(color) })); golpe.add(m); m.position.set(x, y, z); return m; };
    /* lo hundido, sobre la curva del tubo */
    [[0.37, 0x8fb4c9], [0.32, 0x4d7a95], [0.22, 0x365f79]].forEach(([r, color], i) => liso(new SphereGeometry(r, 28, 14), color, 0, i * 0.012, i * 0.008).scale.set(1, 0.2, 0.55));
    golpe.rotation.x = 0.42;
    pone(golpe, HOYO.x + 0.02, DUCTO.y + DUCTO.r - 0.045, 0.14);
    /* los dientes rayaron el recubrimiento */
    [-0.27, -0.09, 0.09, 0.27].forEach((x) => [0, 1, 2, 3].forEach((k) => {
      const a = 0.62 + k * 0.17;
      const r = new Mesh(new PlaneGeometry(0.034, 0.08), new MeshBasicMaterial({ color: 0xf2f7fa }));
      r.position.set(x + k * 0.014, (DUCTO.r + 0.008) * Math.cos(a) - DUCTO.r + 0.045, (DUCTO.r + 0.008) * Math.sin(a) - 0.14);
      r.rotation.x = a - Math.PI / 2;
      rayones.add(r);
    }));
    pone(rayones, golpe.position.x, golpe.position.y, golpe.position.z);
  }

  /* las luces de la camioneta */
  const haz = new Mesh(new CircleGeometry(1, 40), basico({ blending: AdditiveBlending, map: mancha([[0, "rgba(255,226,160,.75)"], [0.4, "rgba(255,214,140,.32)"], [1, "rgba(255,206,120,0)"]]) }));
  haz.rotation.x = -Math.PI / 2;
  haz.scale.set(3.6, 1.7, 1);
  escena.add(haz);
  const lamparas = [-0.68, 0.68].map((z) => { const s = brillo(luzTex, 0.95); s.position.set(2.5, 0.78, z); intrusa.add(s); return s; });

  /* ---------- la luz del día y la de la noche ---------- */
  const mates = [];
  escena.traverse((o) => { const m = o.material; if (m?.isMeshStandardMaterial && !mates.some(([q]) => q === m)) mates.push([m, m.envMapIntensity]); });
  const [DIA, LUNA] = [new Color(0xfff1dc), new Color(0x8fbbe6)];
  let oscuro = -1;
  const anochece = (n) => {
    if (n === oscuro) return;
    oscuro = n;
    mates.forEach(([m, e]) => (m.envMapIntensity = e * mezcla(1, 0.42, n)));
    sol.intensity = mezcla(0.86, 0.6, n);
    sol.color.copy(DIA).lerp(LUNA, n);
    cielo.intensity = mezcla(0.22, 0.12, n);
    cielo.color.set(0xffffff).lerp(LUNA, n);
  };

  /* ---------- el estado ---------- */
  let [evento, modo] = ["excava", "patrulla"];
  let antes = evento;
  let desde = [...VISTAS.excava];
  let ahora = [...VISTAS.excava];
  const pose = { D: HONDO.patrulla, brazo: [...BRAZO.patrulla], noche: 0 };
  let poseDe = { D: pose.D, brazo: [...pose.brazo], noche: 0 };
  let tCam = -1e9;
  let tModo = -1e9;
  let pedido = 0;
  let vivo = true;

  const pinta = (ms) => {
    pedido = 0;
    if (!vivo) return;
    const c = reducido ? 99 : (ms - tCam) / 1000;
    const t = reducido ? 99 : (ms - tModo) / 1000;
    const vigila = modo === "vigilancia";
    const u = suave(entre(0, VIAJE, c));
    ahora = desde.map((v, i) => v + (VISTAS[evento][i] - v) * u);
    /* entre lugares lejanos se aleja un poco: se ve que es el mismo trazo */
    const lejos = Math.min(1, Math.abs(VISTAS[evento][0] - desde[0]) / 14) * Math.sin(Math.PI * u) * 5;
    const [x, y, z, d0, el, az] = ahora;
    const d = d0 + lejos;
    const [e, g] = [el * RAD, az * RAD];
    ojo.position.set(x + d * Math.cos(e) * Math.sin(g), y + d * Math.sin(e), z + d * Math.cos(e) * Math.cos(g));
    ojo.lookAt(x, y, z);
    sol.position.set(x - 6, 13, 9);
    sol.target.position.set(x, 0, -1.5);

    /* lo que se fue sigue en su lugar hasta que la cámara lo deja atrás */
    const esta = (id) => evento === id || (antes === id && c < VIAJE * 0.55);

    /* la excavadora: con vigilancia, el hoyo apenas empieza */
    maquina.visible = esta("excava");
    if (evento === "excava") {
      const r = suave(entre(0, REGRESA, t));
      pose.D = mezcla(poseDe.D, HONDO[modo], r);
      pose.brazo = BRAZO[modo].map((v, i) => mezcla(poseDe.brazo[i], v, r));
      /* el brazo se levanta al pasar, para no arrastrar el cucharón por la tierra */
      const libra = Math.sin(Math.PI * entre(0, 1, r)) * 0.35;
      maquina.mueve([pose.brazo[0], pose.brazo[1] + libra], pose.brazo[2]);
    }
    suelo.hoyo(maquina.visible ? pose.D : 0);
    golpe.visible = rayones.visible = esta("excava") && !vigila && (evento !== "excava" || t > REGRESA * 0.85);
    vigia.visible = esta("excava") && vigila;
    vigia.scale.setScalar(evento === "excava" ? Math.max(0.01, sale(entre(0.15, 0.5, t))) : 1);
    ondas.visible = evento === "excava" && vigila;
    enciende(ondas, entre(0.75, 1.5, t));

    /* la que entra de noche */
    pose.noche = mezcla(poseDe.noche, evento === "entra" && vigila ? 1 : 0, entre(0, 0.6, t));
    anochece(pose.noche);
    intrusa.visible = esta("entra") && vigila;
    const va = sale(entre(0.1, 1.6, t));
    const ix = evento === "entra" ? mezcla(PASO.de, PASO.a, va) : PASO.a;
    intrusa.position.x = ix;
    faros.position.set(ix + 2.4, 0.85, -1.7);
    faros.target.position.set(ix + 7, 0, -1.7);
    faros.intensity = intrusa.visible ? 2.6 * pose.noche : 0;
    haz.visible = intrusa.visible;
    haz.position.set(ix + 4.9, 0.03, -1.7);
    haz.material.opacity = pose.noche * 0.8;
    lamparas.forEach((l) => (l.material.opacity = pose.noche));
    marcas.forEach((m) => {
      m.visible = esta("entra");
      const total = rastro.length - 1;
      m.geometry.setDrawRange(0, (vigila ? Math.floor(entre(-1.2, 8.4, ix - 1.3) * total) : total) * 6);
    });

    /* la fibra y lo que marca */
    hilo.visible = vigila && (evento === "entra" || evento === "suelo");
    avisa.visible = false;
    if (hilo.visible) {
      if (evento === "entra") avisa.va(ix - TRAMO / 2, ix + TRAMO / 2);
      else { const k = sale(entre(0.45, 1.35, t)) * 1.9; avisa.va(CAMINO.x - k, CAMINO.x + k); }
    }
    tibio.visible = evento === "suelo" && vigila;
    tibio.material.opacity = entre(0.4, 1.2, t);
    tibio.scale.set(0.35 + 0.65 * sale(entre(0.4, 1.35, t)), 1, 1);

    /* la estación */
    oido.visible = esta("fuga") && vigila;
    oido.scale.setScalar(evento === "fuga" ? Math.max(0.01, 1.2 * sale(entre(0.1, 0.45, t))) : 1.2);
    sonido.visible = evento === "fuga" && vigila;
    enciende(sonido, entre(0.5, 1.2, t));

    /* la patrulla pasa por encima y no ve nada */
    patrulla.visible = esta("suelo") && !vigila;
    patrulla.position.z = mezcla(-0.4, -3.1, sale(entre(0.2, 1.8, Math.min(t, 99))));

    /* la luz de quien avisa */
    const prende = vigila && (evento === "excava" ? entre(1.5, 1.7, t) : evento === "fuga" ? entre(1.2, 1.4, t) : 0);
    foquito.visible = prende > 0;
    foquito.material.opacity = prende;
    if (evento === "excava") foquito.position.set(vigia.position.x + 0.05, vigia.position.y - 0.17, vigia.position.z + 0.45);
    else foquito.position.set(oido.position.x + 0.1, 2.72, oido.position.z + 0.26);

    renderer.shadowMap.needsUpdate = true;
    renderer.render(escena, ojo);
    if (!reducido && (c < VIAJE + 0.05 || t < 1.95)) pide();
  };
  const pide = () => { if (!pedido && vivo) pedido = requestAnimationFrame(pinta); };

  const mide = () => {
    const de = cuadro.getBoundingClientRect();
    const en = base.getBoundingClientRect();
    const ancho = anchoFijo ?? cuadro.clientWidth;
    const alto = anchoFijo ? Math.round(ancho / PROPORCION) : cuadro.clientHeight;
    if (!ancho || !alto) return;
    const px = nitidez ?? Math.min(window.devicePixelRatio || 1, ancho < 560 ? 1.5 : 2);
    renderer.setPixelRatio(px);
    renderer.setSize(ancho, alto, false);
    res.value.set(ancho * px, alto * px, (ancho < 560 ? 0.75 : 1.1) * px, 0);
    if (anchoFijo) ojo.setViewOffset(ancho, alto, 0, 0, ancho, alto);
    else ojo.setViewOffset(en.width, en.height, de.left - en.left, de.top - en.top, ancho, alto);
    /* cambiar de tamaño borra el lienzo: se vuelve a dibujar en el mismo cuadro */
    cancelAnimationFrame(pedido);
    pinta(performance.now());
  };
  const mira = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(mide);
  const pierde = () => alPerder();
  lienzo.addEventListener("webglcontextlost", pierde);
  cuadro.appendChild(lienzo);
  mira?.observe(cuadro);
  if (base !== cuadro) mira?.observe(base);
  mide();

  return {
    lienzo,
    /** Pone un evento y cómo se vigila. */
    muestra(id, como) {
      if (id === evento && como === modo) return;
      const ya = performance.now();
      poseDe = { D: pose.D, brazo: [...pose.brazo], noche: pose.noche };
      if (id !== evento) {
        desde = [...ahora];
        tCam = ya;
        antes = evento;
        /* al llegar a la excavación la máquina ya está como toca */
        if (id === "excava") poseDe = { ...poseDe, D: HONDO[como], brazo: [...BRAZO[como]] };
      }
      evento = id;
      modo = como;
      tModo = ya + (id !== antes && tCam === ya ? VIAJE * 550 : 0);
      pide();
    },
    /** Dónde cae en el cuadro un punto del trazo, en por ciento. */
    proyecta(x, y, z) {
      const v = new Vector3(x, y, z).project(ojo);
      return [((v.x + 1) / 2) * 100, ((1 - v.y) / 2) * 100].map((n) => Math.round(n * 10) / 10);
    },
    limpia() {
      vivo = false;
      /* soltar la escena también quita el contexto: eso no es perderla */
      lienzo.removeEventListener("webglcontextlost", pierde);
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
