/**
 * Escena "Sensores de huella acústica": el transformador crítico, el sensor
 * con base magnética en el tanque escuchando las 24 horas, la huella
 * aprendida en el espectro, el patrón de descarga parcial en la boquilla de
 * la fase C, el módulo de algoritmos e IA, el sello del especialista y la
 * alerta en el teléfono.
 *
 * Luz, materiales y piezas salen del estudio compartido (escena-estudio.js),
 * igual que las demás de monitoreo continuo. El transformador es el
 * protagonista: la cámara se acerca al sensor cuando llega y luego lo corre a
 * la izquierda, para dejar libre la columna derecha donde van el panel, la
 * IA y el teléfono. Recibe THREE (r128) y el contenedor, y devuelve la
 * limpieza. En pantallas angostas los rótulos crecen para seguir legibles, y
 * la densidad de píxeles sigue a la escala.
 */
import { crearEstudio } from './escena-estudio';

export function montarHuellaAcustica(THREE, contenedor) {
  const W = 720, H = 540, CICLO = 16, T_FIJO = 11.8;
  const clamp = v => Math.max(0, Math.min(1, v));
  const suave = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rampa = (t, a, d) => suave((t - a) / d);
  const ventana = (t, a, b, f = 0.4) => Math.min(rampa(t, a, f), 1 - rampa(t, b - f, f));
  const rebote = v => { v = clamp(v); const c = 1.70158; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
  let kR = 1, kPil = 1; // cuánto crecen los rótulos y las píldoras en pantallas angostas

  // ---------- Escenario HTML ----------
  if (getComputedStyle(contenedor).position === 'static') contenedor.style.position = 'relative';
  const crear = (tag, css, padre, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html) e.innerHTML = html; if (padre) padre.appendChild(e); return e; };
  const stage = crear('div', `position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;overflow:hidden;background:linear-gradient(180deg,#fbfcfd 0%,#eef1f4 100%);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#002e46;-webkit-font-smoothing:antialiased;`, contenedor);
  stage.setAttribute('role', 'img');
  stage.setAttribute('aria-label', 'Un sensor de huella acústica fijado al tanque escucha un transformador de potencia; los algoritmos detectan una descarga parcial en la fase C, un especialista la confirma y la alerta llega al teléfono.');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
  stage.appendChild(renderer.domElement);
  const capa = crear('div', 'position:absolute;inset:0;pointer-events:none', stage);

  // ---------- Escena 3D ----------
  const escena = new THREE.Scene();
  const fr = 3.5, PXU = H / (2 * fr); // píxeles por unidad con zoom 1
  const camara = new THREE.OrthographicCamera(-fr * W / H, fr * W / H, fr, -fr, 0.1, 100);
  const DESDE = new THREE.Vector3(7, 7.5, 11).normalize().multiplyScalar(30);
  camara.position.copy(DESDE); camara.lookAt(0, 0, 0); camara.updateMatrixWorld();
  escena.add(camara);

  const E = crearEstudio(THREE, renderer, escena, { mitad: 6.6, alto: 13, foco: [0.8, 0, -0.4] });
  const { caja, cil, torno, tubo, pieza: pon, repetir, mat } = E;
  const PI2 = Math.PI / 2, MARINO = 0x002e46, NARANJA = 0xfc9f01;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const acero = mat.acero(), aceroOsc = mat.aceroOscuro(), cobre = mat.cobre(), hule = mat.hule();
  const tanque = mat.pintura(0x0d3a54), aleta = mat.pintura(0x224c67), oscuro = mat.plastico(0x0b2434);
  const gris = mat.pintura(0xcfd8de), grisMedio = mat.pintura(0xb9c5cd), blanco = mat.pintura(0xe9eef1), concreto = mat.mate(0x9ba5ab);
  const naranja = mat.pintura(NARANJA), porcelana = mat.porcelana(0xd3cec4);
  const porcelanaC = mat.porcelana(0xd3cec4, { emissive: E.color(NARANJA), emissiveIntensity: 0 });

  /** Junta geometrías en una sola (posición y normal). */
  const fundir = geos => {
    const l = geos.map(g => g.index ? g.toNonIndexed() : g), n = l.reduce((a, g) => a + g.attributes.position.array.length, 0);
    const P = new Float32Array(n), N = new Float32Array(n); let o = 0;
    l.forEach(g => { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; });
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    return r;
  };
  /** Funde lo que no se mueve por material: de cien piezas a una docena de llamadas de dibujo. */
  const compactar = grupo => {
    grupo.updateMatrixWorld(true);
    const inv = grupo.matrixWorld.clone().invert(), lotes = new Map(), quitar = [];
    grupo.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.material.transparent) return;
      if (!lotes.has(o.material)) lotes.set(o.material, []);
      lotes.get(o.material).push(o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)));
      quitar.push(o);
    });
    quitar.forEach(o => o.parent.remove(o));
    lotes.forEach((geos, mt) => pon(fundir(geos), mt, 0, 0, 0, grupo));
  };
  const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  E.losa(11.6, 6.6, 1.5, -0.35);
  const franja = mat.mate(NARANJA);
  [[5.5, 0.07, 0.1, 2.35], [0.07, 4.3, -2.65, 0.2], [0.07, 4.3, 2.85, 0.2]].forEach(f => {
    pon(new THREE.PlaneGeometry(f[0], f[1]), franja, f[2], 0.006, f[3], escena, [-PI2, 0, 0]).castShadow = false;
  });

  // ---------- Transformador de potencia ----------
  const trafo = new THREE.Group(); escena.add(trafo);
  E.apoyo(4.5, 3.2, 0.1, 0.3, 0.42);
  pon(caja(4.5, 0.16, 3.2, 0.04), concreto, 0.1, 0.08, 0.3, trafo);
  [-0.5, 0.5].forEach(z => pon(caja(3.7, 0.2, 0.2, 0.03), aceroOsc, 0, 0.26, z, trafo));
  const TX = 1.7, TZ = 0.75, Y0 = 0.36, YT = 2.28; // medio ancho, medio fondo, fondo y borde del tanque
  pon(caja(TX * 2, YT - Y0, TZ * 2, 0.07), tanque, 0, (Y0 + YT) / 2, 0, trafo);
  pon(caja(TX * 2 + 0.16, 0.06, TZ * 2 + 0.16, 0.02), tanque, 0, Y0 + 0.03, 0, trafo);
  // Brida y tapa atornillada
  pon(caja(TX * 2 + 0.24, 0.07, TZ * 2 + 0.24, 0.02), tanque, 0, YT, 0, trafo);
  pon(caja(TX * 2 + 0.24, 0.07, TZ * 2 + 0.24, 0.025), aleta, 0, YT + 0.08, 0, trafo);
  const TAPA = YT + 0.115;
  repetir(cil(0.03, 0.03, 0.05, 6, 0.006), acero, serie(15, i => [-1.68 + i * 0.24, TAPA + 0.02, TZ + 0.06])
    .concat(serie(15, i => [-1.68 + i * 0.24, TAPA + 0.02, -TZ - 0.06]), serie(5, i => [TX + 0.06, TAPA + 0.02, -0.52 + i * 0.26]), serie(5, i => [-TX - 0.06, TAPA + 0.02, -0.52 + i * 0.26])), trafo);
  // Costillas del tanque
  [0.56, 1.6].forEach(x => pon(caja(0.07, 1.78, 0.09, 0.02), tanque, x, 1.32, TZ + 0.03, trafo));
  [-0.62, 0.62].forEach(z => pon(caja(0.09, 1.78, 0.07, 0.02), tanque, TX + 0.03, 1.32, z, trafo));

  // Dos bancos de radiadores con su ventilador, colectores y válvulas
  const BANCOS = [-1.18, -0.02];
  repetir(caja(0.042, 1.52, 0.6, 0.02), aleta, [].concat(...BANCOS.map(x => serie(9, i => [x - 0.44 + i * 0.11, 1.32, 1.3]))), trafo);
  BANCOS.forEach(x => {
    [2.0, 0.64].forEach(y => {
      pon(cil(0.062, 0.062, 1.0, 20, 0.02), aleta, x, y, 1.12, trafo, [0, 0, PI2]);
      pon(cil(0.055, 0.055, 0.4, 18, 0.01), aleta, x, y, 0.93, trafo, [PI2, 0, 0]);
      [0.8, 0.9].forEach(z => pon(cil(0.105, 0.105, 0.03, 24, 0.008), acero, x, y, z, trafo, [PI2, 0, 0]));
    });
    pon(caja(0.9, 0.05, 0.05, 0.012), aceroOsc, x, 1.45, 1.62, trafo);
    pon(caja(0.9, 0.05, 0.05, 0.012), aceroOsc, x, 0.62, 1.62, trafo);
    [-0.42, 0.42].forEach(d => pon(caja(0.05, 0.88, 0.05, 0.012), aceroOsc, x + d, 1.035, 1.62, trafo));
    pon(torno([[0.4, -0.08], [0.43, -0.08], [0.43, 0.08], [0.375, 0.08], [0.375, -0.08]], 48), gris, x, 1.035, 1.7, trafo, [PI2, 0, 0]);
    const f = pon(cil(0.375, 0.375, 0.01, 40, 0.002), oscuro, x, 1.035, 1.63, trafo, [PI2, 0, 0]); f.castShadow = false;
    // Rejilla de protección: aros y radios
    [0.12, 0.21, 0.3].forEach(r => pon(new THREE.TorusGeometry(r, 0.007, 6, 40), acero, x, 1.035, 1.785, trafo));
    serie(4, k => pon(cil(0.007, 0.007, 0.77, 6, 0.001), acero, x, 1.035, 1.785, trafo, [0, 0, k * Math.PI / 4 + 0.2]));
    pon(cil(0.055, 0.055, 0.03, 20, 0.01), gris, x, 1.035, 1.79, trafo, [PI2, 0, 0]);
  });

  // Tanque conservador con su indicador de nivel, tubería y relevador de gas
  const CY = 3.18, CZ = -0.86;
  pon(torno([[0, -1.36], [0.2, -1.34], [0.31, -1.27], [0.34, -1.2], [0.34, 1.2], [0.31, 1.27], [0.2, 1.34], [0, 1.36]], 44), aleta, -0.1, CY, CZ, trafo, [0, 0, -PI2]);
  [-1.17, 1.17].forEach(x => pon(cil(0.375, 0.375, 0.05, 44, 0.012), aleta, -0.1 + x, CY, CZ, trafo, [0, 0, PI2]));
  [-0.95, 0.75].forEach(x => { pon(caja(0.1, 0.72, 0.1, 0.02), tanque, x, 2.62, CZ, trafo); pon(caja(0.14, 0.12, 0.62, 0.03), tanque, x, 2.86, CZ, trafo); pon(caja(0.1, 0.1, 0.4, 0.02), tanque, x, 2.3, CZ + 0.12, trafo); });
  pon(cil(0.15, 0.15, 0.05, 32, 0.012), acero, 1.27, CY, CZ, trafo, [0, 0, PI2]);
  pon(cil(0.12, 0.12, 0.02, 32, 0.004), blanco, 1.3, CY, CZ, trafo, [0, 0, PI2]);
  pon(caja(0.012, 0.1, 0.02, 0.004), naranja, 1.316, CY + 0.03, CZ + 0.02, trafo, [-0.6, 0, 0]);
  pon(tubo([[-1.45, 2.9, CZ], [-1.45, 2.72, CZ + 0.1], [-1.45, 2.66, CZ + 0.4], [-1.45, 2.6, -0.1], [-1.45, 2.36, 0]], 0.05), acero, 0, 0, 0, trafo);
  pon(caja(0.2, 0.2, 0.26, 0.04), grisMedio, -1.45, 2.66, -0.38, trafo);
  // Respirador de sílica al costado
  pon(tubo([[1.0, 2.88, CZ], [1.02, 2.72, CZ - 0.02], [1.5, 2.6, CZ], [1.98, 2.5, -0.72], [2.0, 2.2, -0.62], [2.0, 1.75, -0.62]], 0.03), acero, 0, 0, 0, trafo);
  pon(cil(0.1, 0.1, 0.05, 24, 0.012), acero, 2.0, 1.74, -0.62, trafo);
  pon(cil(0.078, 0.078, 0.26, 24, 0.01), naranja, 2.0, 1.58, -0.62, trafo);
  pon(cil(0.1, 0.1, 0.05, 24, 0.012), acero, 2.0, 1.43, -0.62, trafo);
  pon(caja(0.3, 0.05, 0.07, 0.012), aceroOsc, 1.82, 1.74, -0.62, trafo);

  // Boquillas de alta (las altas) y de baja (las chicas), con sus terminales
  const ALTA = [-0.95, 0.1, 1.15].map((x, i) => {
    const g = new THREE.Group(); g.position.set(x, TAPA, -0.12); g.rotation.z = [0.1, 0, -0.1][i]; trafo.add(g);
    pon(cil(0.23, 0.25, 0.2, 36, 0.02), tanque, 0, 0.09, 0, g);
    pon(cil(0.28, 0.28, 0.05, 36, 0.012), aleta, 0, 0.21, 0, g);
    repetir(cil(0.022, 0.022, 0.04, 6, 0.004), acero, serie(8, k => [Math.cos(k * Math.PI / 4) * 0.245, 0.25, Math.sin(k * Math.PI / 4) * 0.245]), g);
    pon(cil(0.17, 0.19, 0.08, 32, 0.02), acero, 0, 0.27, 0, g);
    pon(E.boquilla(0.215, 1.12, 9), i === 2 ? porcelanaC : porcelana, 0, 0.3, 0, g);
    pon(cil(0.11, 0.125, 0.12, 28, 0.03), acero, 0, 1.47, 0, g);
    pon(cil(0.035, 0.035, 0.2, 16, 0.008), cobre, 0, 1.6, 0, g);
    pon(caja(0.14, 0.08, 0.1, 0.02), acero, 0, 1.66, 0, g);
    g.updateMatrixWorld(true);
    return g;
  });
  [-1.3, -0.72, -0.14, 0.44].forEach((x, i) => {
    const h = i === 3 ? 0.26 : 0.36;
    pon(cil(0.125, 0.125, 0.05, 28, 0.012), acero, x, TAPA + 0.02, 0.5, trafo);
    pon(E.boquilla(0.11, h, i === 3 ? 3 : 4), porcelana, x, TAPA + 0.04, 0.5, trafo);
    pon(cil(0.03, 0.03, 0.14, 14, 0.006), cobre, x, TAPA + h + 0.1, 0.5, trafo);
    pon(caja(0.05, 0.13, 0.12, 0.012), cobre, x, TAPA + h + 0.19, 0.5, trafo);
  });

  // Frente libre del tanque: placa de datos, termómetros y válvula de muestreo
  pon(caja(0.42, 0.28, 0.025, 0.008), acero, 1.3, 2.06, TZ + 0.012, trafo);
  serie(5, k => pon(caja([0.36, 0.3, 0.34, 0.24, 0.32][k], 0.018, 0.006, 0.002), oscuro, 1.3 - [0, 0.03, 0.01, 0.06, 0.02][k], 2.15 - k * 0.045, TZ + 0.027, trafo));
  // Van en fila junto a la tapa: más abajo los taparía el rótulo del sensor
  [0.73, 0.96].forEach((x, k) => {
    const y = 2.08;
    pon(cil(0.1, 0.1, 0.07, 32, 0.012), acero, x, y, TZ + 0.035, trafo, [PI2, 0, 0]);
    pon(cil(0.08, 0.08, 0.01, 32, 0.003), blanco, x, y, TZ + 0.075, trafo, [PI2, 0, 0]);
    pon(caja(0.012, 0.07, 0.008, 0.003), naranja, x - 0.018 + k * 0.03, y + 0.02, TZ + 0.083, trafo, [0, 0, 0.7 - k * 1.3]);
  });
  pon(cil(0.055, 0.055, 0.36, 20, 0.01), aleta, 1.16, 0.6, TZ + 0.16, trafo, [PI2, 0, 0]);
  [0.06, 0.2, 0.34].forEach(z => pon(cil(0.1, 0.1, 0.03, 24, 0.008), acero, 1.16, 0.6, TZ + z, trafo, [PI2, 0, 0]));
  pon(cil(0.02, 0.02, 0.2, 12, 0.004), acero, 1.16, 0.74, TZ + 0.13, trafo);
  pon(new THREE.TorusGeometry(0.095, 0.017, 10, 32), naranja, 1.16, 0.84, TZ + 0.13, trafo, [PI2, 0, 0]);
  pon(caja(0.18, 0.014, 0.024, 0.005), naranja, 1.16, 0.84, TZ + 0.13, trafo);

  // Gabinete de control en el costado, con tubería conduit
  pon(caja(0.34, 1.14, 0.82, 0.03), gris, 1.98, 1.22, 0.2, trafo);
  pon(caja(0.4, 0.05, 0.9, 0.02), grisMedio, 1.98, 1.81, 0.2, trafo);
  pon(caja(0.03, 1.0, 0.7, 0.012), blanco, 2.16, 1.22, 0.2, trafo);
  pon(caja(0.02, 0.2, 0.3, 0.008), oscuro, 2.175, 1.5, 0.22, trafo);
  pon(caja(0.04, 0.2, 0.05, 0.012), aceroOsc, 2.185, 1.16, 0.46, trafo);
  serie(4, k => pon(caja(0.02, 0.022, 0.34, 0.005), grisMedio, 2.176, 0.84 + k * 0.05, 0.2, trafo));
  [-0.05, 0.12].forEach(z => pon(tubo([[1.98, 0.68, z], [1.98, 0.42, z], [2.0, 0.16, z]], 0.035), aceroOsc, 0, 0, 0, trafo));
  pon(tubo([[1.92, 1.82, 0.42], [1.92, 2.3, 0.42], [1.9, 2.52, 0.4], [1.6, 2.56, 0.36], [1.42, 2.5, 0.34], [1.4, 2.36, 0.34]], 0.028), acero, 0, 0, 0, trafo);
  compactar(trafo);
  const testigo = pon(new THREE.SphereGeometry(0.024, 14, 10), mat.luz(0x3ddc84), 2.18, 1.68, 0.42, trafo); testigo.castShadow = false;

  // Aspas de los ventiladores
  const aspaForma = new THREE.Shape();
  aspaForma.moveTo(0.03, 0); aspaForma.quadraticCurveTo(0.13, 0.1, 0.12, 0.3); aspaForma.quadraticCurveTo(0.02, 0.36, -0.08, 0.31); aspaForma.quadraticCurveTo(-0.02, 0.16, -0.03, 0);
  const aspaGeo = fundir(serie(5, k => new THREE.ExtrudeGeometry(aspaForma, { depth: 0.012, bevelEnabled: false, curveSegments: 8 }).rotateY(0.42).rotateZ(k * Math.PI * 2 / 5)));
  const aspas = BANCOS.map(x => { const m = pon(aspaGeo, grisMedio, x, 1.035, 1.7, trafo); m.castShadow = false; return m; });

  // ---------- Sensor de huella acústica: imán, cuerpo, micrófono y cable ----------
  const SENSOR_POS = V(1.12, 1.36, TZ);
  const sensor = new THREE.Group(); trafo.add(sensor);
  pon(cil(0.2, 0.2, 0.05, 40, 0.01), aceroOsc, 0, 0, 0.028, sensor, [PI2, 0, 0]);
  pon(cil(0.16, 0.16, 0.04, 40, 0.008), acero, 0, 0, 0.07, sensor, [PI2, 0, 0]);
  pon(caja(0.42, 0.42, 0.17, 0.045), blanco, 0, 0, 0.175, sensor);
  const tapaSensor = mat.pintura(NARANJA, { emissive: E.color(NARANJA), emissiveIntensity: 0 });
  pon(caja(0.44, 0.44, 0.07, 0.03), tapaSensor, 0, 0, 0.275, sensor);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(e => pon(cil(0.022, 0.022, 0.012, 6, 0.003), acero, e[0] * 0.17, e[1] * 0.17, 0.313, sensor, [PI2, 0, 0]));
  pon(cil(0.135, 0.135, 0.03, 40, 0.008), acero, 0, 0, 0.318, sensor, [PI2, 0, 0]);
  pon(cil(0.11, 0.11, 0.02, 40, 0.003), oscuro, 0, 0, 0.327, sensor, [PI2, 0, 0]);
  [0.03, 0.06, 0.088].forEach(r => pon(new THREE.TorusGeometry(r, 0.006, 6, 32), acero, 0, 0, 0.339, sensor));
  pon(cil(0.045, 0.045, 0.09, 20, 0.01), oscuro, 0, -0.25, 0.175, sensor);
  compactar(sensor);
  const led = pon(new THREE.SphereGeometry(0.02, 12, 10), mat.luz(0x3ddc84), 0.0, 0.175, 0.312, sensor); led.castShadow = false;
  sensor.position.copy(SENSOR_POS);
  const cableGeo = tubo([[1.12, 1.08, TZ + 0.175], [1.13, 0.98, TZ + 0.17], [1.24, 0.94, TZ + 0.13], [1.5, 0.96, TZ + 0.11], [1.8, 0.98, TZ + 0.06], [1.95, 1.0, 0.66], [1.97, 1.0, 0.58]], 0.022);
  const cable = pon(cableGeo, hule, 0, 0, 0, trafo), nCable = cableGeo.index.count / 72;

  // ---------- Segundo plano: celdas de media tensión ----------
  const celdas = new THREE.Group(); celdas.position.set(4.7, 0, -1.75); escena.add(celdas);
  E.apoyo(3.2, 1.3, 4.7, -1.75, 0.32);
  pon(caja(3.2, 0.14, 1.24, 0.03), aceroOsc, 0, 0.07, 0, celdas);
  [-1.02, 0, 1.02].forEach(x => {
    pon(caja(1.0, 1.95, 1.1, 0.03), gris, x, 1.115, 0, celdas);
    pon(caja(0.86, 1.05, 0.03, 0.012), blanco, x, 0.76, 0.555, celdas);
    pon(caja(0.86, 0.6, 0.03, 0.012), blanco, x, 1.68, 0.555, celdas);
    pon(caja(0.34, 0.2, 0.02, 0.008), oscuro, x - 0.18, 1.76, 0.575, celdas);
    pon(caja(0.05, 0.22, 0.05, 0.014), aceroOsc, x + 0.32, 0.85, 0.585, celdas);
    [0.12, 0.26].forEach((d, k) => pon(cil(0.03, 0.03, 0.03, 18, 0.006), k ? naranja : acero, x + d, 1.76, 0.58, celdas, [PI2, 0, 0]));
    serie(4, k => pon(caja(0.4, 0.022, 0.02, 0.005), grisMedio, x, 0.36 + k * 0.05, 0.575, celdas));
    pon(caja(0.5, 0.2, 0.5, 0.03), grisMedio, x, 2.26, -0.12, celdas);
    pon(caja(0.6, 0.05, 0.6, 0.02), gris, x, 2.38, -0.12, celdas);
  });
  pon(caja(3.16, 0.08, 1.2, 0.03), tanque, 0, 2.13, 0, celdas);
  compactar(celdas);
  // Bajantes de la línea: suben de cada terminal y salen de cuadro
  escena.updateMatrixWorld(true);
  pon(fundir(ALTA.map(g => {
    const a = g.localToWorld(V(0, 1.68, 0));
    return tubo([[a.x, a.y, a.z], [a.x - 0.05, a.y + 0.3, a.z - 0.1], [a.x - 0.5, a.y + 1.5, a.z - 0.75], [a.x - 1.3, a.y + 3.4, a.z - 1.7]], 0.02);
  })), aceroOsc, 0, 0, 0, escena).castShadow = false;

  // ---------- Ondas: líneas finas de grosor constante, dibujadas en el plano ----------
  const ondas = (radio, color, extra) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radio * 2, radio * 2), new THREE.ShaderMaterial(Object.assign({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uT: { value: 0 }, uA: { value: 0 }, uR: { value: radio }, uG: { value: 0.012 }, uD: { value: 0.1 }, uN: { value: 4 }, uI: { value: 0 }, uP: { value: -99 }, uC: { value: new THREE.Color(color) } },
      vertexShader: 'varying vec2 p; uniform float uR; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 p; uniform float uT, uA, uR, uG, uD, uN, uI, uP; uniform vec3 uC;
        void main(){
          float an = atan(p.y, p.x), r = length(p) / (1.0 + uI * (0.022 * sin(an * 6.0 + uT * 5.0) + 0.012 * sin(an * 13.0 - uT * 7.0)));
          float paso = (uR - uD) / uN, q = (r - uD) / paso - uT;
          float d = abs(fract(q + 0.5) - 0.5) * paso;
          float k = clamp((r - uD) / (uR - uD), 0.0, 1.0);
          float corte = mix(1.0, smoothstep(-0.35, 0.5, sin(an * 3.0 + floor(q + 0.5) * 2.1)), uI);
          float a = (1.0 - smoothstep(uG * 0.45, uG, d)) * smoothstep(0.0, 0.12, k) * pow(1.0 - k, mix(1.25, 0.8, uI)) * corte * uA * smoothstep(uP, uP + 1.3, p.y);
          if (a < 0.003) discard;
          gl_FragColor = vec4(uC, a);
        }`
    }, extra || {})));
    m.renderOrder = 5; return m;
  };
  // El halo rodea al transformador por detrás; las otras corren por la lámina hacia el sensor
  const halo = ondas(3.6, 0x2b5671); halo.position.set(0, 1.55, 0); halo.quaternion.copy(camara.quaternion); escena.add(halo);
  halo.material.uniforms.uD.value = 1.3; halo.material.uniforms.uN.value = 5; halo.material.uniforms.uP.value = -1.9; // se apaga antes de tocar el piso, que lo cortaba
  const enLamina = ondas(1.0, 0xbfe3f5); enLamina.position.set(SENSOR_POS.x, SENSOR_POS.y, TZ + 0.012); trafo.add(enLamina);
  enLamina.material.uniforms.uD.value = 0.2; enLamina.material.uniforms.uN.value = 5; enLamina.material.uniforms.uG.value = 0.011;
  const boquillaC = ALTA[2].localToWorld(V(0, 0.95, 0));
  const chispa = ondas(1.15, NARANJA, { depthTest: false }); chispa.position.copy(boquillaC); chispa.quaternion.copy(camara.quaternion); escena.add(chispa);
  Object.assign(chispa.material.uniforms, { uI: { value: 1 }, uG: { value: 0.019 } }); chispa.material.uniforms.uN.value = 6; chispa.renderOrder = 6;
  const brillo = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.1), new THREE.MeshBasicMaterial({ map: E.mancha, color: E.color(NARANJA), transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
  brillo.position.copy(boquillaC); brillo.quaternion.copy(camara.quaternion); brillo.renderOrder = 4; escena.add(brillo);

  // ---------- Módulo Algoritmos e IA: cuelga de la cámara, para no moverse con ella ----------
  const chip = new THREE.Group(); camara.add(chip);
  pon(caja(0.86, 0.13, 0.86, 0.05), mat.pintura(MARINO), 0, 0, 0, chip);
  pon(caja(0.94, 0.05, 0.94, 0.02), naranja, 0, -0.03, 0, chip);
  pon(caja(0.52, 0.04, 0.52, 0.02), naranja, 0, 0.07, 0, chip);
  pon(caja(0.46, 0.05, 0.46, 0.02), mat.pintura(0x0a3a56), 0, 0.075, 0, chip);
  const NODOS = [[-0.12, -0.1], [0.12, -0.1], [0, 0.12]];
  NODOS.forEach((n, i) => {
    pon(cil(0.04, 0.04, 0.03, 20, 0.006), naranja, n[0], 0.11, n[1], chip);
    const s = NODOS[(i + 1) % 3], dx = s[0] - n[0], dz = s[1] - n[1];
    pon(caja(Math.hypot(dx, dz), 0.012, 0.018, 0.004), naranja, (n[0] + s[0]) / 2, 0.105, (n[1] + s[1]) / 2, chip, [0, -Math.atan2(dz, dx), 0]);
  });
  const laton = mat.laton();
  serie(6, k => -0.32 + k * 0.128).forEach(o => [-1, 1].forEach(l => {
    pon(caja(0.055, 0.035, 0.16, 0.01), laton, o, -0.03, l * 0.52, chip);
    pon(caja(0.16, 0.035, 0.055, 0.01), laton, l * 0.52, -0.03, o, chip);
  }));
  compactar(chip);
  chip.traverse(o => { o.castShadow = o.receiveShadow = false; });

  // ---------- Encuadres ----------
  // Cada uno pone un punto del equipo en un píxel de la escena, con su acercamiento.
  const ejeX = V(1, 0, 0).applyQuaternion(camara.quaternion), ejeY = V(0, 1, 0).applyQuaternion(camara.quaternion);
  const centro = V(0, 1.75, 0), sensorMundo = trafo.localToWorld(SENSOR_POS.clone().add(V(0, 0, 0.3)));
  const encuadre = (punto, px, py, zoom) => ({ zoom, mira: punto.clone().addScaledVector(ejeX, (W / 2 - px) / (PXU * zoom)).addScaledVector(ejeY, (py - H / 2) / (PXU * zoom)) });
  let planoGeneral, planoSensor, planoPanel;
  const mira = V(0, 0, 0);
  const encuadrar = t => {
    const aSensor = rampa(t, 2.9, 1.2), aPanel = rampa(t, 5.9, 1.0), fin = rampa(t, 15.2, 0.8);
    mira.copy(planoGeneral.mira).lerp(planoSensor.mira, aSensor).lerp(planoPanel.mira, aPanel).lerp(planoGeneral.mira, fin);
    let z = planoGeneral.zoom + (planoSensor.zoom - planoGeneral.zoom) * aSensor;
    z += (planoPanel.zoom - z) * aPanel; z += (planoGeneral.zoom - z) * fin;
    camara.position.copy(mira).add(DESDE); camara.zoom = z;
    camara.updateProjectionMatrix(); camara.updateMatrixWorld();
  };

  // ---------- Capa de rótulos ----------
  const vt = new THREE.Vector3();
  const aPantalla = v => { vt.copy(v).project(camara); return { x: (vt.x + 1) * W / 2, y: (1 - vt.y) * H / 2 }; };
  const todosCentros = [];
  const rotulo = html => {
    const raiz = crear('div', 'position:absolute;left:0;top:0;opacity:0;visibility:hidden;will-change:transform,opacity', capa);
    const centro = crear('div', 'position:absolute;left:0;top:0;transform:translate(-50%,-100%);transform-origin:50% 100%', raiz);
    todosCentros.push(centro);
    const anim = crear('div', 'transform-origin:50% 100%;display:flex;flex-direction:column;align-items:center', centro, html);
    return { raiz, anim };
  };
  const colocar = (r, p, a) => {
    r.raiz.style.visibility = a > 0.002 ? 'visible' : 'hidden';
    r.raiz.style.opacity = a.toFixed(3);
    r.raiz.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
    r.anim.style.transform = `translateY(${((1 - a) * 6).toFixed(2)}px)`;
  };
  const punto = c => `<span style="width:7px;height:7px;border-radius:50%;background:${c};flex:none"></span>`;
  const tallo = c => `<div style="width:1.5px;height:14px;background:${c};opacity:.6"></div>`;
  const pillOscura = (txt, sinTallo) => `<div style="display:flex;align-items:center;gap:6px;background:#002e46;color:#fff;font-size:12px;font-weight:600;padding:5px 11px 5px 9px;border-radius:999px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,46,70,.18)">${punto('#fc9f01')}${txt}</div>${sinTallo ? '' : tallo('#002e46')}`;
  const pillClara = txt => `<div style="display:flex;align-items:center;gap:6px;background:#fff;color:#002e46;font-size:12px;font-weight:600;padding:5px 11px 5px 9px;border-radius:999px;white-space:nowrap;border:1px solid #d9e2e8;box-shadow:0 3px 10px rgba(0,46,70,.16)">${punto('#fc9f01')}${txt}</div>${tallo('#ffffff')}`;
  const pillNaranja = txt => `<div style="background:#fc9f01;color:#002e46;font-size:12px;font-weight:700;padding:5px 11px;border-radius:999px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,46,70,.15)">${txt}</div>${tallo('#fc9f01')}`;

  crear('div', 'position:absolute;inset:0', capa, `
    <svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible">
      <path data-k="guia" fill="none" stroke="#fc9f01" stroke-width="1.5" stroke-dasharray="2 4" stroke-linecap="round" opacity="0"></path>
      <path data-k="lineaIA" fill="none" stroke="#fc9f01" stroke-width="1.75" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"></path>
      <path data-k="lineaPatron" fill="none" stroke="#fc9f01" stroke-width="1.75" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"></path>
      <circle data-k="nodoA" r="3.5" fill="#fc9f01" opacity="0"></circle>
    </svg>`);
  const q = k => capa.querySelector(`[data-k="${k}"]`);

  const rotCritico = rotulo(pillOscura('Equipo crítico')), anclaCritico = V(0.1, 4.28, -0.12);
  const rotSensor = rotulo(pillClara('Sensor de huella acústica')), anclaSensor = trafo.localToWorld(SENSOR_POS.clone().add(V(0, 0.24, 0.28)));
  const rotFase = rotulo(pillNaranja('Boquilla fase C')), anclaFase = ALTA[2].localToWorld(V(0, 1.8, 0));
  const rotIA = rotulo(pillOscura('Algoritmos e IA', true));
  const titulo = crear('div', 'transform-origin:0 100%;position:absolute;left:24px;bottom:22px;font-size:20px;font-weight:650;letter-spacing:-0.01em;opacity:0;background:rgba(255,255,255,.92);border-radius:10px;padding:7px 14px;box-shadow:0 4px 14px rgba(0,46,70,.10)', capa, 'Escucha las 24 horas');

  // Panel de espectro. Medidas propias con box-sizing fijo: el del sitio
  // (border-box) encogía el cuadro y las barras se salían por la derecha.
  const PW = 216, NB = 34, BW = 4, PASO = PW / NB, BASE_Y = 92;
  const envolvente = i => 50 - 14 * Math.exp(-Math.pow((i - 8) / 5, 2)) - 8 * Math.exp(-Math.pow((i - 17) / 4, 2)) + i * 0.25; // y superior de la banda
  const nivel = i => BASE_Y - (BASE_Y - envolvente(i)) * 0.72;
  const picos = { 21: 1, 22: 0.7, 25: 1, 26: 0.8, 29: 0.9, 30: 0.6 };
  let bordeD = '';
  for (let i = 0; i <= NB; i++) bordeD += `${i ? 'L' : 'M'}${(i * PASO).toFixed(1)} ${envolvente(Math.min(i, NB - 1)).toFixed(1)}`;
  const bandaD = `${bordeD}L${PW} ${BASE_Y}L0 ${BASE_Y}Z`;
  let barrasSVG = '';
  for (let i = 0; i < NB; i++) barrasSVG += `<rect data-b="${i}" x="${(i * PASO + (PASO - BW) / 2).toFixed(1)}" y="${BASE_Y}" width="${BW}" height="0" rx="1.2" fill="#002e46"></rect>`;
  const PANEL = { w: PW + 32, h: 144, y: 24, margen: 16 };
  const panel = crear('div', `transform-origin:100% 0;position:absolute;right:${PANEL.margen}px;top:${PANEL.y}px;box-sizing:border-box;width:${PANEL.w}px;height:${PANEL.h}px;padding:12px 15px 0;background:#fff;border:1px solid #d9e2e8;border-radius:10px;box-shadow:0 10px 28px rgba(0,46,70,.10),0 2px 6px rgba(0,46,70,.06);opacity:0`, capa, `
    <div data-k="tPanel" style="font-size:12px;line-height:16px;font-weight:700;color:#002e46;margin-bottom:6px">Transformador</div>
    <svg width="${PW}" height="98" viewBox="0 0 ${PW} 98" style="display:block;max-width:none">
      <path d="${bandaD}" fill="rgba(43,86,113,.12)"></path>
      <path d="${bordeD}" fill="none" stroke="#2b5671" stroke-width="1" stroke-dasharray="3 3"></path>
      <text data-k="tHuella" x="0" y="13" font-size="11" font-weight="600" fill="#2b5671">Huella aprendida</text>
      <rect data-k="zona" x="${(21 * PASO - 3).toFixed(1)}" y="8" width="${(10 * PASO + 6).toFixed(1)}" height="${BASE_Y - 8}" rx="4" fill="rgba(252,159,1,.15)" opacity="0"></rect>
      <g>${barrasSVG}</g>
      <line x1="0" x2="${PW}" y1="${BASE_Y + 0.5}" y2="${BASE_Y + 0.5}" stroke="#2b5671" stroke-width="1"></line>
    </svg>`);
  const barras = Array.from(panel.querySelectorAll('[data-b]'));

  const patron = crear('div', 'transform-origin:50% 0;position:absolute;left:0;top:0;opacity:0;white-space:nowrap;background:#fff;border:1.5px solid #fc9f01;color:#002e46;font-size:13px;font-weight:700;padding:6px 13px;border-radius:999px;box-shadow:0 6px 16px rgba(0,46,70,.10)', capa, 'Patrón: descarga parcial');
  const sello = crear('div', 'position:absolute;left:0;top:0;opacity:0;display:flex;align-items:center;gap:7px;white-space:nowrap;background:#fff;border:2px solid #fc9f01;color:#002e46;font-size:12px;font-weight:700;letter-spacing:.02em;padding:5px 12px 5px 6px;border-radius:999px;transform-origin:50% 0;box-shadow:0 6px 16px rgba(0,46,70,.10)', capa,
    `<svg width="20" height="20" viewBox="0 0 18 18"><circle cx="9" cy="9" r="9" fill="#fc9f01"></circle><path d="M5 9.4l2.6 2.5L13 6.6" fill="none" stroke="#002e46" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>Revisado por especialista`);

  const telefono = crear('div', 'transform-origin:100% 50%;position:absolute;right:34px;top:104px;width:156px;height:310px;opacity:0;box-sizing:border-box;padding:7px;border-radius:26px;background:#002e46;box-shadow:0 18px 40px rgba(0,46,70,.24)', capa, `
    <div style="position:relative;width:100%;height:100%;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,#fbfcfd,#eef1f4)">
      <div style="width:42px;height:10px;border-radius:6px;background:#002e46;margin:7px auto 0"></div>
      <div data-k="notif" style="position:absolute;left:7px;right:7px;top:34px;background:#fff;border-radius:12px;padding:10px 8px 11px;box-shadow:0 6px 18px rgba(0,46,70,.14);font-size:12px;opacity:0">
        <div style="display:flex;align-items:center;gap:6px;font-size:1.08em;font-weight:750;color:#002e46">
          <svg width="16" height="15" viewBox="0 0 14 13"><path d="M7 1L13 12H1Z" fill="#fc9f01" stroke="#fc9f01" stroke-width="1.5" stroke-linejoin="round"></path><rect x="6.3" y="4.5" width="1.4" height="4" rx=".7" fill="#002e46"></rect><circle cx="7" cy="10.1" r=".8" fill="#002e46"></circle></svg>Precaución
        </div>
        <div style="line-height:1.4;color:#002e46;margin-top:5px">Transformador ·<br>Descarga parcial fase&nbsp;C</div>
      </div>
    </div>`);
  const notif = q('notif'), guia = q('guia'), lineaIA = q('lineaIA'), lineaPatron = q('lineaPatron'), nodoA = q('nodoA'), zona = q('zona'), tPanel = q('tPanel'), tHuella = q('tHuella');

  // La columna derecha baja en orden: panel, IA, patrón y sello. En teléfono
  // todo crece y el transformador se corre un poco más para hacerle lugar.
  let col = {};
  function acomodar() {
    const k = Math.min(kR, 1.35), ancho = PANEL.w * k, fondo = PANEL.y + PANEL.h * k, ch = kR > 1;
    tPanel.style.fontSize = ch ? '16px' : '12px'; tHuella.setAttribute('font-size', ch ? 15 : 11); notif.style.fontSize = ch ? '14px' : '12px';
    planoGeneral = encuadre(centro, 318, 306, 0.98);
    planoSensor = encuadre(sensorMundo, 372, 300, 1.75);
    planoPanel = encuadre(centro, ch ? 183 : 232, ch ? 330 : 312, ch ? 0.92 : 1.02);
    const cx = W - PANEL.margen - ancho / 2;
    col = { k, cx, izq: W - PANEL.margen - ancho, fondo, chipY: fondo + 58 * Math.min(kR, 1.2) };
    col.iaY = col.chipY + 36 * Math.min(kR, 1.2) + 26 * kPil + (ch ? 7 : 4);
    col.patronY = col.iaY + 16; col.selloY = col.patronY + 42 * kR;
  }

  // ---------- Tiempo ----------
  function actualizar(t) {
    encuadrar(t);
    // 1 · Equipo crítico
    colocar(rotCritico, aPantalla(anclaCritico), ventana(t, 0.4, 3.4));
    // 2 · Sensor y escucha
    const llega = clamp((t - 3.2) / 0.7), sale = rampa(t, 15.0, 0.6);
    const tam = suave(llega * 2.2) * (1 - sale);
    sensor.visible = tam > 0.06; sensor.scale.setScalar(Math.max(0.0001, tam)); // sin puntito suelto al salir
    sensor.position.z = SENSOR_POS.z + 0.75 * (1 - rebote(llega)) + 0.55 * sale;
    cable.visible = t > 3.7 && sale < 0.75;
    cableGeo.setDrawRange(0, Math.floor(nCable * rampa(t, 3.7, 0.7) * clamp(1 - sale / 0.75)) * 72);
    colocar(rotSensor, aPantalla(anclaSensor), ventana(t, 3.9, 6.4));
    const tt = ventana(t, 3.8, 6.6);
    titulo.style.opacity = tt; titulo.style.transform = `translateY(${(1 - tt) * 6}px) scale(${Math.min(kR, 1.4)})`;
    const oidos = ventana(t, 4.0, 15.3, 0.8);
    halo.material.uniforms.uT.value = t * 0.42; halo.material.uniforms.uA.value = oidos * 0.5;
    enLamina.material.uniforms.uT.value = -t * 0.85; enLamina.material.uniforms.uA.value = oidos * 0.85;
    tapaSensor.emissiveIntensity = oidos * 0.1;
    aspas.forEach((r, i) => { r.rotation.z = -t * Math.PI + i; }); // vuelta exacta al repetir el ciclo
    // 3 · Huella y patrón nuevo
    const pa = ventana(t, 6.6, 12.7);
    panel.style.opacity = pa; panel.style.transform = `translateY(${(1 - pa) * 8}px) scale(${col.k})`;
    const ps = aPantalla(anclaSensor), gx = col.izq + 26 * col.k;
    guia.setAttribute('d', `M${gx} ${col.fondo} C${gx} ${col.fondo + 70} ${ps.x + 14} ${ps.y - 90} ${ps.x} ${ps.y - 4}`);
    guia.setAttribute('opacity', pa.toFixed(3));
    const crece = rampa(t, 6.8, 0.9), anom = rampa(t, 8.2, 0.9);
    barras.forEach((b, i) => {
      const vib = 1 + 0.06 * Math.sin(t * 5 + i * 1.7);
      let y = BASE_Y - (BASE_Y - nivel(i)) * crece * vib;
      const pk = picos[i];
      if (pk) y -= anom * pk * (nivel(i) - envolvente(i) + 4) * (2 + 0.1 * Math.sin(t * 9 + i));
      y = Math.max(y, 12);
      b.setAttribute('y', y.toFixed(1)); b.setAttribute('height', (BASE_Y - y).toFixed(1));
      b.setAttribute('fill', pk && anom > 0.35 ? '#fc9f01' : '#002e46');
    });
    zona.setAttribute('opacity', anom.toFixed(3));
    const falla = ventana(t, 8.4, 15.2, 0.6);
    chispa.material.uniforms.uT.value = t * 1.5; chispa.material.uniforms.uA.value = falla * (0.8 + 0.2 * Math.sin(t * 5.3));
    brillo.material.opacity = falla * (0.24 + 0.06 * Math.sin(t * 7));
    porcelanaC.emissiveIntensity = falla * (0.24 + 0.12 * Math.sin(t * 7));
    colocar(rotFase, aPantalla(anclaFase), ventana(t, 8.7, 12.6));
    // 4 · Algoritmos e IA
    const ek = Math.min(kR, 1.2) / camara.zoom, flota = Math.sin(t * 2) * 3;
    chip.position.set((col.cx - W / 2) / (PXU * camara.zoom), (H / 2 - col.chipY - flota) / (PXU * camara.zoom), -6);
    chip.scale.setScalar(Math.max(0.0001, rebote((t - 9.4) / 0.6) * (1 - rampa(t, 12.4, 0.5))) * 0.88 * ek);
    chip.rotation.set(0.95, Math.sin(t * 0.8) * 0.3 - 0.4, 0, 'XYZ');
    colocar(rotIA, { x: col.cx, y: col.iaY }, ventana(t, 9.7, 12.8));
    const li = rampa(t, 9.9, 0.6), lv = ventana(t, 9.9, 12.8);
    lineaIA.setAttribute('d', `M${col.cx} ${col.fondo} L${col.cx} ${col.chipY - 26}`);
    lineaIA.setAttribute('stroke-dashoffset', (1 - li).toFixed(3)); lineaIA.setAttribute('opacity', lv.toFixed(3));
    nodoA.setAttribute('cx', col.cx); nodoA.setAttribute('cy', col.fondo);
    nodoA.setAttribute('opacity', (lv * suave(li * 4)).toFixed(3));
    const lp = rampa(t, 10.5, 0.4);
    lineaPatron.setAttribute('d', `M${col.cx} ${col.iaY} L${col.cx} ${col.patronY}`);
    lineaPatron.setAttribute('stroke-dashoffset', (1 - lp).toFixed(3)); lineaPatron.setAttribute('opacity', lv.toFixed(3));
    const pp = ventana(t, 10.7, 12.8);
    patron.style.opacity = pp; patron.style.transform = `translate(${col.cx}px,${col.patronY + (1 - pp) * 6}px) translateX(-50%) scale(${kR})`;
    const se = ventana(t, 11.3, 12.8, 0.3);
    sello.style.opacity = se;
    sello.style.transform = `translate(${col.cx}px,${col.selloY}px) translateX(-50%) rotate(-2deg) scale(${(1 + 0.35 * (1 - rampa(t, 11.3, 0.3))) * kR})`;
    // 5 · Alerta
    const tel = ventana(t, 12.7, 15.4, 0.5);
    telefono.style.opacity = tel; telefono.style.transform = `translateY(${(1 - tel) * 24}px) scale(${Math.min(kR, 1.5)})`;
    const no = ventana(t, 13.2, 15.4, 0.4);
    notif.style.opacity = no; notif.style.transform = `translateY(${-(1 - no) * 10}px)`;
  }

  // ---------- Bucle, escala y reducir movimiento ----------
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  const t0 = performance.now();
  function cuadro(ahora) {
    const t = reducir.matches ? T_FIJO : (((ahora || performance.now()) - t0) / 1000) % CICLO;
    actualizar(t);
    renderer.render(escena, camara);
    raf = reducir.matches ? 0 : requestAnimationFrame(cuadro);
  }
  function ajustar() {
    const cw = contenedor.clientWidth || W, ch = contenedor.clientHeight || H;
    const s = Math.min(cw / W, ch / H);
    stage.style.transform = `translate(${(cw - W * s) / 2}px,${(ch - H * s) / 2}px) scale(${s})`;
    renderer.setPixelRatio(Math.min(3, Math.max(1, (window.devicePixelRatio || 1) * s)));
    // En teléfono la escena se reduce a menos de la mitad: los rótulos se
    // agrandan en proporción inversa, con tope, para seguir legibles.
    kR = s < 0.75 ? Math.min(2, 0.8 / s) : 1;
    kPil = Math.min(kR, 1.65);
    todosCentros.forEach(c => { c.style.transform = `translate(-50%,-100%) scale(${kPil})`; });
    acomodar();
    renderer.setSize(W, H, false);
    if (!raf) cuadro();
  }
  const alCambiar = () => { cancelAnimationFrame(raf); raf = 0; cuadro(); };
  if (reducir.addEventListener) reducir.addEventListener('change', alCambiar); else reducir.addListener(alCambiar);
  const ro = new ResizeObserver(ajustar); ro.observe(contenedor);
  ajustar();

  return function limpiar() {
    cancelAnimationFrame(raf); raf = 0;
    ro.disconnect();
    if (reducir.removeEventListener) reducir.removeEventListener('change', alCambiar); else reducir.removeListener(alCambiar);
    E.limpiar();
    renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
    stage.remove();
  };
}
