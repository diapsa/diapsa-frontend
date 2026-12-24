/**
 * Escena "Cámara sobre riel": una banda transportadora con mineral y, arriba,
 * la cámara que la recorre por su riel con cámara visible, cámara térmica y
 * micrófono. Se detiene en un rodillo caliente, un experto revisa la alerta y
 * en la siguiente ronda el rodillo nuevo trabaja igual que los demás.
 *
 * La historia y los textos vienen de components/organisms/RobotEnBanda.tsx.
 * Mismo montaje que lib/escena-termicas.js: recibe THREE y el contenedor, y
 * devuelve la función de limpieza. El estudio (luz, materiales y piezas) es
 * el de lib/escena-estudio.js. Sin cifras: la vista térmica es ilustrativa.
 */
import { crearEstudio } from './escena-estudio';

export function montarEscenaRiel(THREE, container) {
  var W = 720, H = 540, CYCLE = 16;
  var MID = 0x2b5671, ORANGE = 0xfc9f01;
  var FONT = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", sans-serif';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var uid = 'cr' + Math.random().toString(36).slice(2, 7);

  var ss = function (a, b, x) { var k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  var win = function (x, a, b, c, d) { return ss(a, b, x) * (1 - ss(c, d, x)); };
  // Azar con semilla: el mineral sale igual en cada montaje
  var semilla = 7, azar = function () { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };

  // ---------- Escenario ----------
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  container.style.overflow = 'hidden';
  if (!container.style.aspectRatio && !container.style.height) container.style.aspectRatio = '4 / 3';
  var stage = document.createElement('div');
  stage.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;transform-origin:0 0;overflow:hidden;' +
    'background:linear-gradient(180deg,#fbfcfd 0%,#eef1f4 100%);font-family:' + FONT + ';color:#002e46;user-select:none;';
  var lastCW = -1, lastCH = -1, renderer = null, aplicarRotulos = null, kRot = 1, ultimo = null;
  function fit() {
    var cw = container.clientWidth, ch = container.clientHeight;
    if (cw === lastCW && ch === lastCH) return;
    lastCW = cw; lastCH = ch;
    if (!cw) return;
    var s = ch > 0 ? Math.min(cw / W, ch / H) : cw / W;
    stage.style.transform = 'scale(' + s + ')';
    // En teléfono los rótulos se agrandan en proporción inversa, con tope
    kRot = s < 0.75 ? Math.min(2.2, 0.8 / s) : 1;
    if (aplicarRotulos) aplicarRotulos();
    renderer.setPixelRatio(Math.min(3, Math.max(1, (window.devicePixelRatio || 1) * s)));
    renderer.setSize(W, H, false);
    // Cambiar el tamaño borra el lienzo: se vuelve a dibujar el último cuadro
    if (ultimo) frame(ultimo[0], ultimo[1]);
  }

  // El lienzo se crea antes de tocar el contenedor: sin WebGL no queda nada a medias
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.localClippingEnabled = true;
  renderer.domElement.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;';
  stage.appendChild(renderer.domElement);
  container.appendChild(stage);
  fit();
  var ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
  if (ro) ro.observe(container);
  window.addEventListener('resize', fit);

  var scene = new THREE.Scene();
  var halfH = 5.5, halfW = halfH * W / H;
  var cam = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 200);

  var E = crearEstudio(THREE, renderer, scene, { mitad: 10.5, alto: 14, foco: [-1, 0, 0] });
  var mat = E.mat, caja = E.caja, cil = E.cil, pon = E.pieza, rep = E.repetir, PI2 = Math.PI / 2;
  var acero = mat.acero(), aceroOsc = mat.aceroOscuro(), hule = mat.hule(), blanco = mat.pintura(0xdfe6ea), marino = mat.pintura(0x0a3a56),
    medio = mat.pintura(MID), gris = mat.pintura(0xafbcc6), naranja = mat.pintura(ORANGE), negro = mat.plastico(0x11191e);

  // ---------- Medidas ----------
  var X0 = -0.6, PASO = 1.5;           // rodillo que se calienta y separación entre bases
  var XI = -14, XT = 5.35;             // la banda entra por la izquierda del cuadro y vuelve en el tambor
  var YB = 1.72, RT = 0.4, GR = 0.04;  // lecho de la banda, radio del tambor, grueso del hule
  var PL = 0.36, ALA = 0.56, ANG = Math.PI / 6; // tramo plano, ala y ángulo de la artesa
  var R = 0.13, YL = 1.06, ZL = 1.14;  // radio de rodillo, larguero
  var ZR = 1.5, YR = 3.86;             // riel
  var XS = X0 - 1.85, XA = -5.4;       // dónde se detiene el carro y desde dónde sale

  E.losa(22, 5.6, -4, -0.1);
  // Franja de seguridad pintada a lo largo de la banda
  var raya = pon(new THREE.PlaneGeometry(20.2, 0.07), mat.mate(ORANGE), -4, 0.006, 2.1, scene, [-PI2, 0, 0]); raya.castShadow = false;
  E.apoyo(19, 1.9, -4, 0, 0.26);

  // ---------- Estructura ----------
  var largo = XT + 0.5 - XI, medioX = (XT + 0.5 + XI) / 2;
  rep(caja(largo, 0.22, 0.04, 0.01), gris, [[medioX, YL, ZL], [medioX, YL, -ZL]]);
  rep(caja(largo, 0.03, 0.13, 0.008), gris, [[medioX, YL + 0.1, ZL + 0.05], [medioX, YL - 0.1, ZL + 0.05], [medioX, YL + 0.1, -ZL - 0.05], [medioX, YL - 0.1, -ZL - 0.05]]);
  var patas = [], pies = [], travesanos = [], anclas = [];
  [-9.6, -6.6, -3.6, -1.35, 1.65, 4.75].forEach(function (x) {
    [-ZL, ZL].forEach(function (z) {
      patas.push([x, 0.49, z]); pies.push([x, 0.025, z]);
      [-0.1, 0.1].forEach(function (d) { anclas.push([x + d, 0.07, z + 0.06]); });
    });
    travesanos.push([x, 0.32, 0]);
  });
  rep(caja(0.11, 0.94, 0.09, 0.015), gris, patas);
  rep(caja(0.32, 0.05, 0.26, 0.012), aceroOsc, pies);
  rep(cil(0.024, 0.024, 0.05, 6, 0.005), acero, anclas);
  rep(caja(0.07, 0.07, 2.2, 0.012), gris, travesanos);

  // ---------- Rodillos ----------
  var cs = Math.cos(ANG), sn = Math.sin(ANG);
  // Punto sobre el eje de un rodillo de ala, a distancia s del quiebre de la artesa
  var eje = function (s, lado) { return [YB + s * sn - R * cs, lado * (PL + s * cs + R * sn)]; };
  var LA = 0.76, cA = eje(0.42, 1), cB = eje(0.42, -1), giroA = PI2 - ANG, punta = eje(0.42 + LA / 2, 1);
  var bases = []; for (var n = -8; n <= 2; n++) bases.push(X0 + n * PASO);
  var geoTubo = E.torno([[R - 0.028, -LA / 2 + 0.02], [R - 0.012, -LA / 2], [R, -LA / 2 + 0.012], [R, LA / 2 - 0.012], [R - 0.012, LA / 2], [R - 0.028, LA / 2 - 0.02]], 28);
  // Tapa hundida con su sello y dos marcas, para que se vea girar
  var geoTapa = E.torno([[R - 0.026, 0], [0.07, 0.004], [0.062, 0.022], [0.036, 0.022], [0.034, 0.01], [0, 0.01]], 28);
  var geoFlecha = cil(0.024, 0.024, LA + 0.14, 14, 0.006);
  var frente = bases.filter(function (x) { return x !== X0; });
  rep(geoTubo, acero, frente.map(function (x) { return [x, cA[0], cA[1]]; }), scene, [giroA, 0, 0]);
  rep(geoTubo, acero, bases.map(function (x) { return [x, cB[0], cB[1]]; }), scene, [-giroA, 0, 0]);
  rep(geoTubo, acero, bases.map(function (x) { return [x, YB - R, 0]; }), scene, [PI2, 0, 0]);
  rep(geoFlecha, aceroOsc, bases.map(function (x) { return [x, cA[0], cA[1]]; }), scene, [giroA, 0, 0]);
  rep(geoFlecha, aceroOsc, bases.map(function (x) { return [x, cB[0], cB[1]]; }), scene, [-giroA, 0, 0]);
  var plastTapa = mat.plastico(0x2f414d);
  var enPunta = function (x) { return [x, punta[0], punta[1]]; };
  var quieta = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), giroA);
  var tapas = rep(geoTapa, plastTapa, frente.map(enPunta), scene, [giroA, 0, 0]);
  tapas.castShadow = false;
  var marcaMat = mat.plastico(0xdfe6ea);
  var marcas = rep(caja(0.018, 0.012, 0.034, 0), marcaMat, frente.concat([X0], frente, [X0]).map(enPunta)); marcas.castShadow = false;
  // Bases: ángulo transversal, soportes de los extremos y del centro, y sus tornillos
  rep(caja(0.13, 0.05, 2.36, 0.012), medio, bases.map(function (x) { return [x, YL + 0.145, 0]; }));
  var sopAlto = punta[0] - (YL + 0.12);
  rep(caja(0.075, sopAlto, 0.03, 0.01), medio, bases.reduce(function (l, x) { return l.concat([[x, YL + 0.12 + sopAlto / 2, punta[1] + 0.085], [x, YL + 0.12 + sopAlto / 2, -punta[1] - 0.085]]); }, []));
  rep(caja(0.06, YB - R - YL - 0.14, 0.03, 0.008), medio, bases.reduce(function (l, x) { var y = (YB - R + YL + 0.14) / 2; return l.concat([[x, y, 0.4], [x, y, -0.4]]); }, []));
  rep(cil(0.022, 0.022, 0.04, 6, 0.005), acero, bases.reduce(function (l, x) { return l.concat([[x - 0.035, YL + 0.185, 1.08], [x + 0.035, YL + 0.185, 1.08]]); }, []));

  // El rodillo que se calienta: sus propios materiales, para poder encenderlo
  var tuboCal = mat.acero({ emissive: new THREE.Color(0) }), tapaCal = mat.plastico(0x2f414d, { emissive: new THREE.Color(0) });
  pon(geoTubo, tuboCal, X0, cA[0], cA[1], scene, [giroA, 0, 0]);
  pon(geoTapa, tapaCal, X0, punta[0], punta[1], scene, [giroA, 0, 0]).castShadow = false;
  var P0 = new THREE.Vector3(X0, punta[0] + 0.03, punta[1] + 0.05);

  // Rodillos de retorno, con sus soportes colgados del larguero
  var retorno = [-8.1, -5.1, -2.35, 0.15, 3.1], yRet = YB - 2 * RT - 0.1;
  rep(cil(0.09, 0.09, 2.0, 24, 0.012), acero, retorno.map(function (x) { return [x, yRet, 0]; }), scene, [PI2, 0, 0]);
  rep(caja(0.08, YL - yRet + 0.02, 0.025, 0.008), medio, retorno.reduce(function (l, x) { return l.concat([[x, (YL + yRet) / 2 - 0.06, ZL - 0.08], [x, (YL + yRet) / 2 - 0.06, -ZL + 0.08]]); }, []));

  // ---------- Banda de hule: lecho en artesa, vuelta en el tambor y retorno ----------
  var texB = (function () {
    var c = document.createElement('canvas'); c.width = 512; c.height = 128; var g = c.getContext('2d');
    g.fillStyle = '#39444c'; g.fillRect(0, 0, 512, 128);
    for (var i = 0; i < 260; i++) { g.fillStyle = azar() > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; g.fillRect(azar() * 512, azar() * 128, 20 + azar() * 90, 1 + azar() * 2); }
    // Empalme vulcanizado y marcas de orilla: lo que deja ver que avanza
    g.fillStyle = '#55636d'; g.beginPath(); g.moveTo(60, 0); g.lineTo(68, 0); g.lineTo(108, 128); g.lineTo(100, 128); g.fill();
    g.fillStyle = '#7d8c96'; for (i = 0; i < 4; i++) { g.fillRect(i * 128 + 20, 4, 44, 5); g.fillRect(i * 128 + 20, 119, 44, 5); }
    var t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
  })();
  var PER = 3; // metros de banda por vuelta de textura
  (function () {
    var est = [], s = 0, i;
    var art = function (x) { return 1 - ss(3.4, XT - 0.15, x); };
    for (i = 0; i <= 40; i++) { var x = XI + (XT - XI) * (i < 12 ? i / 12 * 0.8 : 0.8 + (i - 12) / 28 * 0.2); est.push({ x: x, y: YB, nx: 0, ny: 1, k: art(x), s: x - XI }); }
    s = XT - XI;
    for (i = 1; i <= 20; i++) { var a = PI2 - Math.PI * i / 20; est.push({ x: XT + RT * Math.cos(a), y: YB - RT + RT * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a), k: 0, s: s + RT * Math.PI * i / 20 }); }
    s += RT * Math.PI;
    est.push({ x: XI, y: YB - 2 * RT, nx: 0, ny: -1, k: 0, s: s + XT - XI });
    var corte = [], w = PL + ALA; for (i = 0; i <= 14; i++) corte.push(-w + 2 * w * i / 14);
    corte.push(PL, -PL); corte.sort(function (p, q) { return p - q; });
    var pos = [], uv = [], idx = [];
    var punto = function (e, c, alto) {
      var m = Math.max(0, Math.abs(c) - PL), h = m * Math.sin(ANG * e.k), z = Math.sign(c) * (Math.min(Math.abs(c), PL) + m * Math.cos(ANG * e.k)), d = h + alto;
      pos.push(e.x + e.nx * d, e.y + e.ny * d, z); uv.push(e.s / PER, (c + w) / (2 * w));
    };
    // Cuatro tiras: cara de carga, cara interior y las dos orillas
    [[corte, GR, GR, 1], [corte, 0, 0, -1], [[w, w], GR, 0, 1], [[-w, -w], GR, 0, -1]].forEach(function (tira) {
      var m = tira[0].length, base = pos.length / 3;
      est.forEach(function (e) { tira[0].forEach(function (c, j) { punto(e, c, j ? tira[2] : tira[1]); }); });
      for (var i = 0; i < est.length - 1; i++) for (var j = 0; j < m - 1; j++) {
        var o = base + i * m + j;
        if (tira[3] > 0) idx.push(o, o + 1, o + m, o + 1, o + m + 1, o + m); else idx.push(o, o + m, o + 1, o + 1, o + m, o + m + 1);
      }
    });
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    var mb = mat.hule({ map: texB, roughness: 0.78 }); mb.color.set(0xffffff);
    pon(g, mb, 0, 0, 0);
  })();

  // ---------- Tambor de cola: masa, tapas con refuerzos y chumaceras ----------
  var tambor = new THREE.Group(); tambor.position.set(XT, YB - RT, 0); scene.add(tambor);
  pon(cil(RT - 0.012, RT - 0.012, 1.98, 48, 0.02), aceroOsc, 0, 0, 0, tambor, [PI2, 0, 0]);
  pon(E.torno([[0.34, 0], [0.34, 0.012], [0.3, 0.012], [0.3, 0.002]], 40), acero, 0, 0, 0.99, tambor, [PI2, 0, 0]);
  pon(cil(0.13, 0.16, 0.07, 28, 0.015), acero, 0, 0, 1.0, tambor, [PI2, 0, 0]);
  rep(cil(0.045, 0.045, 0.012, 18, 0.003), negro, [0, 1, 2, 3, 4].map(function (i) { var a = i * Math.PI * 0.4; return [Math.cos(a) * 0.225, Math.sin(a) * 0.225, 0.99]; }), tambor, [PI2, 0, 0]);
  pon(cil(0.06, 0.06, 2.66, 24, 0.012), acero, XT, YB - RT, 0, scene, [PI2, 0, 0]);
  var yCh = YL + 0.115;
  rep(caja(0.44, 0.07, 0.15, 0.02), marino, [[XT, yCh + 0.035, 1.21], [XT, yCh + 0.035, -1.21]]);
  rep(cil(0.13, 0.13, 0.13, 28, 0.025), marino, [[XT, YB - RT, 1.21], [XT, YB - RT, -1.21]], scene, [PI2, 0, 0]);
  rep(cil(0.03, 0.03, 0.05, 6, 0.006), acero, [[XT - 0.17, yCh + 0.09, 1.21], [XT + 0.17, yCh + 0.09, 1.21]]);

  // ---------- Tolva de carga y faldones ----------
  var TX = 3.4;
  var faldon = mat.pintura(0x2b5671);
  rep(caja(2.0, 0.46, 0.045, 0.012), faldon, [[TX, YB + 0.38, 0.6], [TX, YB + 0.38, -0.6]]);
  rep(caja(0.05, 0.46, 0.05, 0.01), gris, [-0.8, -0.4, 0, 0.4, 0.8].map(function (d) { return [TX + d, YB + 0.38, 0.64]; }));
  pon(caja(0.045, 0.46, 1.2, 0.012), faldon, TX + 0.98, YB + 0.38, 0);
  pon(caja(1.98, 0.035, 1.24, 0.01), faldon, TX, YB + 0.62, 0);
  var tolG = new THREE.CylinderGeometry(1.0, 0.42, 0.78, 4, 1, true).toNonIndexed(); tolG.rotateY(Math.PI / 4); tolG.scale(1.02, 1, 1.06); tolG.computeVertexNormals();
  pon(tolG, mat.pintura(0x0a3a56, { side: THREE.DoubleSide }), TX + 0.1, YB + 1.03, 0);
  pon(caja(0.64, 0.1, 0.68, 0.015), marino, TX + 0.1, YB + 0.67, 0);
  rep(caja(1.56, 0.09, 0.09, 0.02), gris, [[TX + 0.1, YB + 1.44, 0.75], [TX + 0.1, YB + 1.44, -0.75]]);
  rep(caja(0.09, 0.09, 1.5, 0.02), gris, [[TX + 0.84, YB + 1.44, 0], [TX - 0.64, YB + 1.44, 0]]);
  // Marco que carga la tolva, apoyado en el larguero
  var mx = [TX - 0.64, TX + 0.84];
  rep(caja(0.09, YB + 1.42 - YL - 0.1, 0.09, 0.015), gris, mx.reduce(function (l, x) { return l.concat([[x, (YB + 1.42 + YL + 0.1) / 2, ZL], [x, (YB + 1.42 + YL + 0.1) / 2, -ZL]]); }, []));
  rep(caja(0.08, 0.08, 2.36, 0.015), gris, mx.map(function (x) { return [x, YB + 1.36, 0]; }));

  // ---------- Mineral ----------
  // Corre en grupo y se corta con un plano bajo la tolva, de donde "sale"
  var corteTolva = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), TX + 0.2)];
  var mineral = new THREE.Group(); scene.add(mineral);
  var PM = 5.4, XM = -13, COP = 4;
  var lomo = function (x) { var a = x / PM * Math.PI * 2; return 0.25 + 0.05 * Math.sin(a * 2 + 1) + 0.045 * Math.sin(a * 3) + 0.03 * Math.sin(a * 7 + 2); };
  var alturaM = function (x, z) { var u = z / 0.54; return YB + GR + Math.max(0, Math.abs(z) - PL) * Math.tan(ANG) + Math.max(0, 1 - u * u) * lomo(x); };
  (function () {
    var nx = 160, nz = 14, pos = [], idx = [];
    for (var i = 0; i <= nx; i++) for (var j = 0; j <= nz; j++) {
      var x = i / nx * PM * COP, z = -0.54 + 1.08 * j / nz; pos.push(XM + x, alturaM(x, z) - (j === 0 || j === nz ? 0.02 : 0), z);
      if (i < nx && j < nz) { var o = i * (nz + 1) + j; idx.push(o, o + 1, o + nz + 1, o + 1, o + nz + 2, o + nz + 1); }
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    pon(g, mat.mate(0x6f5b48, { clippingPlanes: corteTolva }), 0, 0, 0, mineral).castShadow = false;
    // Piedra: icosaedro golpeado, con caras planas
    var pg = new THREE.IcosahedronGeometry(1, 1), P = pg.attributes.position, v = new THREE.Vector3();
    for (i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); var k = 0.84 + 0.2 * Math.sin(v.x * 5.1 + v.y * 3.3) * Math.cos(v.z * 4.7 + v.y * 2); P.setXYZ(i, v.x * k, v.y * k * 0.82, v.z * k * 0.92); }
    pg.computeVertexNormals();
    var porP = 135, im = new THREE.InstancedMesh(pg, mat.mate(0xffffff, { clippingPlanes: corteTolva, clipShadows: true, flatShading: true }), porP * COP), ob = new THREE.Object3D();
    var tonos = [0x8f7355, 0xa98a66, 0x7a6350, 0x9b8c7c, 0xb99a6f, 0x6b5a4c].map(E.color);
    for (i = 0; i < porP; i++) {
      var x0 = azar() * PM, z0 = (azar() * 1.3 + azar() * 0.7 - 1) * 0.5, r = 0.045 + azar() * azar() * 0.1, tn = tonos[Math.floor(azar() * tonos.length)];
      ob.rotation.set(azar() * 6, azar() * 6, azar() * 6); ob.scale.setScalar(r);
      for (var c = 0; c < COP; c++) { ob.position.set(XM + x0 + c * PM, alturaM(x0, z0) + r * 0.3, z0); ob.updateMatrix(); im.setMatrixAt(i + c * porP, ob.matrix); im.setColorAt(i + c * porP, tn); }
    }
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; mineral.add(im);
    // Lo que se asoma en la tolva: un montón que llena las esquinas sin salirse de la lámina
    var AX = 0.63, AZ = 0.65, monte = function (u, w) { return YB + 1.28 + 0.27 * (1 - u * u) * (1 - w * w); };
    var tg = new THREE.PlaneGeometry(2, 2, 12, 12), Q = tg.attributes.position;
    for (i = 0; i < Q.count; i++) { var u = Q.getX(i), w = Q.getY(i); Q.setXYZ(i, TX + 0.1 + u * AX, monte(u, w), -w * AZ); }
    tg.computeVertexNormals(); pon(tg, mat.mate(0x6f5b48), 0, 0, 0);
    var enT = 70, imT = new THREE.InstancedMesh(pg, mat.mate(0xffffff, { flatShading: true }), enT);
    for (i = 0; i < enT; i++) {
      var ut = azar() * 1.7 - 0.85, wt = azar() * 1.7 - 0.85, rt = 0.045 + azar() * azar() * 0.1;
      ob.position.set(TX + 0.1 + ut * AX, monte(ut, wt) + rt * 0.3, wt * AZ); ob.rotation.set(azar() * 6, azar() * 6, azar() * 6); ob.scale.setScalar(rt); ob.updateMatrix();
      imT.setMatrixAt(i, ob.matrix); imT.setColorAt(i, tonos[Math.floor(azar() * tonos.length)]);
    }
    imT.castShadow = imT.receiveShadow = true; scene.add(imT);
  })();

  // ---------- Paro de emergencia por cable, a lo largo del pasillo ----------
  var ojillos = [-9, -7.5, -6, -4.35, -3, 0.15, 1.35, 3.1, 3.97], XP = 2.15; // la caja queda libre del sello del experto
  pon(cil(0.013, 0.013, 18, 8, 0), naranja, -5, YL + 0.02, ZL + 0.2, scene, [0, 0, PI2]);
  rep(E.torno([[0.02, 0], [0.034, 0], [0.034, 0.02], [0.02, 0.02]], 14), acero, ojillos.map(function (x) { return [x, YL + 0.02, ZL + 0.2]; }), scene, [0, 0, PI2]);
  rep(caja(0.02, 0.02, 0.16, 0), acero, ojillos.map(function (x) { return [x, YL - 0.015, ZL + 0.1]; }));
  pon(caja(0.24, 0.32, 0.16, 0.03), naranja, XP, YL + 0.02, ZL + 0.16);
  pon(cil(0.05, 0.05, 0.06, 20, 0.012), mat.plastico(0xc4342b), XP, YL + 0.08, ZL + 0.26, scene, [PI2, 0, 0]);

  // ---------- Riel: postes atrás de la banda, ménsulas y viga ----------
  var postes = [6.0, 2.1, -3.2, -7.1, -11], ZP = -1.95, yM = YR + 0.24;
  rep(caja(0.17, yM + 0.1, 0.17, 0.02), marino, postes.map(function (x) { return [x, (yM + 0.1) / 2, ZP]; }));
  rep(caja(0.46, 0.05, 0.46, 0.012), aceroOsc, postes.map(function (x) { return [x, 0.025, ZP]; }));
  rep(cil(0.026, 0.026, 0.05, 6, 0.005), acero, postes.reduce(function (l, x) { return l.concat([[x - 0.16, 0.07, ZP + 0.16], [x + 0.16, 0.07, ZP + 0.16], [x + 0.16, 0.07, ZP - 0.16]]); }, []));
  postes.forEach(function (x) { E.apoyo(0.5, 0.5, x, ZP, 0.3); });
  rep(caja(0.12, 0.15, ZR - ZP + 0.2, 0.02), marino, postes.map(function (x) { return [x, yM, (ZR + ZP) / 2]; }));
  rep(caja(0.07, 1.0, 0.07, 0.012), marino, postes.map(function (x) { return [x, yM - 0.4, ZP + 0.38]; }), scene, [0.82, 0, 0]);
  rep(caja(0.2, 0.09, 0.24, 0.015), acero, postes.map(function (x) { return [x, YR + 0.145, ZR]; }));
  var rL = 6.35 - XI, rX = (6.35 + XI) / 2;
  var viga = mat.pintura(0x84949f);
  rep(caja(rL, 0.028, 0.2, 0.006), viga, [[rX, YR + 0.1, ZR], [rX, YR - 0.1, ZR]]);
  pon(caja(rL, 0.2, 0.03, 0), viga, rX, YR, ZR);
  // Línea de alimentación del carro y tope del extremo
  pon(caja(rL - 0.3, 0.045, 0.02, 0.004), naranja, rX, YR + 0.02, ZR + 0.026);
  pon(caja(0.09, 0.3, 0.28, 0.03), hule, 6.3, YR, ZR);
  // Gabinete de conexiones en el primer poste
  pon(caja(0.42, 0.54, 0.22, 0.03), blanco, 6.0, 2.0, ZP + 0.2);
  pon(E.tubo([[6.0, 2.26, ZP + 0.2], [6.0, 2.7, ZP + 0.17], [6.0, 3.95, ZP + 0.12]], 0.022), hule, 0, 0, 0);

  // ---------- El carro y su cabeza: cámara visible, térmica y micrófono ----------
  var KC = 1.3; // la cabeza va un poco mayor que a escala: es la protagonista
  var carro = new THREE.Group(); carro.position.set(XS, 0, ZR); scene.add(carro);
  rep(caja(0.62, 0.26, 0.035, 0.03), marino, [[0, YR - 0.1, 0.15], [0, YR - 0.1, -0.15]], carro);
  var ruedas = rep(cil(0.055, 0.055, 0.05, 20, 0.01), aceroOsc, [[-0.2, YR - 0.03, 0.105], [0.2, YR - 0.03, 0.105], [-0.2, YR - 0.03, -0.105], [0.2, YR - 0.03, -0.105]], carro, [PI2, 0, 0]);
  ruedas.castShadow = false;
  rep(cil(0.032, 0.032, 0.03, 6, 0.006), acero, [[-0.2, YR - 0.03, 0.175], [0.2, YR - 0.03, 0.175]], carro, [PI2, 0, 0]);
  pon(caja(0.74, 0.25, 0.42, 0.06), marino, 0, YR - 0.31, 0, carro);
  pon(caja(0.745, 0.05, 0.425, 0.02), naranja, 0, YR - 0.36, 0, carro);
  var led = pon(caja(0.11, 0.035, 0.012, 0.005), mat.luz(0x3ddc84), 0.2, YR - 0.27, 0.212, carro); led.castShadow = false;
  pon(cil(0.075, 0.095, 0.1, 28, 0.015), aceroOsc, 0, YR - 0.47, 0, carro);
  pon(E.tubo([[-0.26, YR - 0.4, 0.05], [-0.34, YR - 0.6, 0.08], [-0.24, YR - 0.8, 0.06], [-0.1, YR - 0.82, 0.02]], 0.017), hule, 0, 0, 0, carro);
  var giro = new THREE.Group(); giro.position.set(0, YR - 0.52, 0); giro.scale.setScalar(KC); carro.add(giro);
  pon(caja(0.52, 0.05, 0.16, 0.02), aceroOsc, 0, -0.02, 0, giro);
  rep(caja(0.035, 0.36, 0.14, 0.015), aceroOsc, [[-0.25, -0.19, 0], [0.25, -0.19, 0]], giro);
  rep(cil(0.055, 0.055, 0.03, 20, 0.008), acero, [[-0.275, -0.3, 0], [0.275, -0.3, 0]], giro, [0, 0, PI2]);
  var cabeza = new THREE.Group(); cabeza.position.y = -0.3; giro.add(cabeza);
  pon(caja(0.44, 0.34, 0.5, 0.07), blanco, 0, 0, 0.03, cabeza);
  pon(caja(0.48, 0.035, 0.6, 0.015), blanco, 0, 0.19, 0.06, cabeza);
  pon(caja(0.39, 0.29, 0.04, 0.02), negro, 0, 0, 0.28, cabeza);
  var aros = [[-0.09, 0.03, 0.085], [0.105, 0.055, 0.062]];
  aros.forEach(function (a, i) {
    pon(E.torno([[a[2], 0], [a[2], 0.07], [a[2] - 0.016, 0.075], [a[2] - 0.02, 0.05]], 32), i ? naranja : acero, a[0], a[1], 0.295, cabeza, [PI2, 0, 0]);
    pon(new THREE.SphereGeometry(a[2] - 0.016, 24, 12, 0, Math.PI * 2, 0, PI2), i ? E.material(0x5a2c0c, 0.1, 0.3, { envMapIntensity: 0.3 }) : mat.lente({ envMapIntensity: 0.3 }), a[0], a[1], 0.335, cabeza, [PI2, 0, 0]).scale.set(1, 0.4, 1);
  });
  // Micrófono: rejilla redonda
  pon(cil(0.045, 0.045, 0.03, 24, 0.008), aceroOsc, 0.105, -0.085, 0.305, cabeza, [PI2, 0, 0]);
  rep(cil(0.008, 0.008, 0.01, 8, 0), gris, [0, 1, 2, 3, 4, 5].map(function (i) { var a = i * Math.PI / 3; return [0.105 + Math.cos(a) * 0.025, -0.085 + Math.sin(a) * 0.025, 0.322]; }), cabeza, [PI2, 0, 0]);

  // La cabeza gira en su horquilla (giro) y se inclina (cabeza), sin bajar nada
  var centroCab = new THREE.Vector3(XS, YR - 0.54 - 0.3 * KC, ZR), haciaP = P0.clone().sub(centroCab);
  var girar = { punto: Math.atan2(haciaP.x, haciaP.z), ronda: 1.45 };
  var inclinar = { punto: Math.atan2(-haciaP.y, Math.hypot(haciaP.x, haciaP.z)), ronda: 0.24 };

  // Haz tenue hacia el punto, que se desvanece al llegar
  var texH = (function () { var c = document.createElement('canvas'); c.width = 4; c.height = 128; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,.16)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
  var hazMat = new THREE.MeshBasicMaterial({ map: texH, color: E.color(ORANGE), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  var lente = centroCab.clone().add(haciaP.clone().normalize().multiplyScalar(0.36 * KC)), dirH = lente.clone().sub(P0), distH = dirH.length();
  var haz = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.3, distH, 40, 1, true), hazMat);
  haz.position.copy(P0).add(lente).multiplyScalar(0.5); haz.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirH.normalize()); scene.add(haz);

  // Mancha de calor sobre el rodillo, siempre de frente a quien mira
  var texC = (function () { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.72)'); gr.addColorStop(0.65, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  var brillo = function (hex, w, orden) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: texC, color: E.color(hex), transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
    m.position.copy(P0); m.renderOrder = orden; scene.add(m); return m;
  };
  var calorF = brillo(0xf0441a, 1.5, 5), calorC = brillo(0xffd23a, 0.5, 6);

  // ---------- Capa HTML / SVG ----------
  var pill = 'position:absolute;left:0;top:0;white-space:nowrap;font-size:12px;font-weight:700;letter-spacing:.1px;padding:5px 11px;border-radius:999px;opacity:0;pointer-events:none;display:flex;align-items:center;box-shadow:0 6px 16px rgba(0,46,70,.10);';
  var ov = document.createElement('div');
  ov.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  var rodT = function (x, y, r) { // rodillo en la vista térmica: soporte, tubo y tapa
    return '<path d="M' + x + ' ' + (y + r * 0.6) + ' V 94" stroke="#5a2a8f" stroke-width="' + r * 0.55 + '"/>' +
      '<path d="M' + x + ' ' + y + ' l' + r * 2.5 + ' ' + r * 0.95 + '" stroke="#6b2f98" stroke-width="' + r * 1.9 + '"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#9a3f9f"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.42 + '" fill="#c9528a"/>';
  };
  ov.innerHTML =
    '<svg width="720" height="540" style="position:absolute;left:0;top:0;overflow:visible">' +
      '<g data-k="ondas" fill="none" stroke="#002e46" stroke-width="2.4" stroke-linecap="round">' +
        [0, 1, 2, 3].map(function (n) { return '<path data-k="on' + n + '"/>'; }).join('') + '</g>' +
    '</svg>' +
    // panel: vista térmica y sonido
    '<div data-k="panel" style="position:absolute;right:22px;top:26px;width:252px;box-sizing:border-box;padding:11px 12px 12px;background:#ffffff;border:1px solid #d9e2e8;border-radius:10px;box-shadow:0 10px 28px rgba(0,46,70,.10),0 2px 6px rgba(0,46,70,.06);opacity:0;">' +
      '<div data-k="tit1" style="font-size:12px;font-weight:700;line-height:1.2;margin-bottom:7px">Vista térmica</div>' +
      '<svg width="226" height="112" viewBox="0 0 226 112" style="display:block;border-radius:6px">' +
        '<defs>' +
          '<filter id="' + uid + 'f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.7"/></filter>' +
          '<radialGradient id="' + uid + 'g"><stop offset="0" stop-color="#fffbe0"/><stop offset=".22" stop-color="#ffd84a"/><stop offset=".48" stop-color="#fb7d1d"/><stop offset=".74" stop-color="#d42a5c" stop-opacity=".7"/><stop offset="1" stop-color="#7a1f8a" stop-opacity="0"/></radialGradient>' +
          '<linearGradient id="' + uid + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".2" stop-color="#ffd84a"/><stop offset=".42" stop-color="#fb7d1d"/><stop offset=".64" stop-color="#c42a72"/><stop offset=".84" stop-color="#5a1f93"/><stop offset="1" stop-color="#160a40"/></linearGradient>' +
        '</defs>' +
        '<rect width="226" height="112" fill="#1b0d4a"/>' +
        '<g filter="url(#' + uid + 'f)">' +
          '<path d="M-6 34 q14 -15 30 -9 q12 -12 30 -3 q14 -13 34 -1 q16 -12 32 1 q18 -9 30 3 q16 -9 30 2 q14 -6 26 2 q12 -5 26 4 V 46 H-6 Z" fill="#4a2389"/>' +
          '<path d="M-6 45 L 232 41" stroke="#33176b" stroke-width="10"/>' +
          '<path d="M-6 101 L 232 90" stroke="#47208a" stroke-width="12"/>' +
          rodT(28, 65, 12.5) + rodT(96, 62, 11.5) + rodT(158, 59, 10.5) +
          '<g data-k="calT"><path d="M98 63 l28 10.5" stroke="#fb7d1d" stroke-width="20" opacity=".85"/><circle cx="96" cy="62" r="34" fill="url(#' + uid + 'g)"/></g>' +
        '</g>' +
        '<path data-k="mira" d="M74 48 v-8 h8 M110 40 h8 v8 M118 76 v8 h-8 M82 84 h-8 v-8" fill="none" stroke="#ffffff" stroke-width="1.8"/>' +
        '<rect x="209" y="10" width="7" height="92" rx="3.5" fill="url(#' + uid + 'b)" stroke="#ffffff" stroke-opacity=".5" stroke-width=".8"/>' +
      '</svg>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-top:9px"><div data-k="tit2" style="font-size:12px;font-weight:700;line-height:1">Sonido</div>' +
        '<svg height="30" viewBox="0 0 170 30" preserveAspectRatio="none" style="display:block;flex:1;min-width:0"><line x1="0" x2="170" y1="15" y2="15" stroke="#d9e2e8"/><path data-k="onda" fill="none" stroke="#002e46" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div>' +
    '</div>' +
    // sello del experto (en teléfono, el mismo texto como rótulo)
    '<div data-k="sello" style="position:absolute;right:46px;top:346px;width:122px;height:122px;opacity:0;">' +
      '<svg width="122" height="122" viewBox="0 0 112 112">' +
        '<defs><path id="' + uid + 'arc" d="M56 56 m-42 0 a42 42 0 1 1 84 0 a42 42 0 1 1 -84 0"/></defs>' +
        '<circle cx="56" cy="56" r="53" fill="#ffffff" stroke="#fc9f01" stroke-width="3"/>' +
        '<circle cx="56" cy="56" r="33" fill="none" stroke="#fc9f01" stroke-width="1.4"/>' +
        '<text font-size="9.6" font-weight="700" letter-spacing="1.3" fill="#002e46"><textPath href="#' + uid + 'arc" textLength="258" lengthAdjust="spacing">REVISADO POR UN EXPERTO ·</textPath></text>' +
        '<circle cx="56" cy="56" r="20" fill="#fc9f01"/>' +
        '<path d="M46.5 56.5 l6.5 6.5 l12.5 -13" fill="none" stroke="#002e46" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
    '</div>' +
    '<div data-k="selloT" style="' + pill + 'left:auto;right:14px;top:447px;background:#ffffff;border:1.5px solid #fc9f01;color:#002e46;gap:.5em"><svg width="1.2em" height="1.2em" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#fc9f01"/><path d="M5.5 10.4 l3 3 l6 -6.4" fill="none" stroke="#002e46" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Revisado por un experto</div>' +
    // rótulos proyectados
    '<div data-k="rCam" style="' + pill + 'background:#ffffff;border:1px solid #fc9f01;color:#002e46;gap:.5em"><span data-k="rec" style="width:.6em;height:.6em;border-radius:50%;background:#fc9f01"></span>Cámara, térmica y sonido</div>' +
    '<div data-k="rCal" style="' + pill + 'background:#dc2f27;color:#ffffff;">Rodillo caliente</div>' +
    '<div data-k="rDan" style="' + pill + 'background:#ffffff;border:1.5px solid #fc9f01;color:#002e46;gap:.55em"><span style="width:.65em;height:.65em;border-radius:50%;background:#dc2f27"></span>Rodamiento dañado</div>' +
    '<div data-k="rOk" style="' + pill + 'background:#2f7d5b;color:#ffffff;gap:.5em"><svg width="1em" height="1em" viewBox="0 0 16 16"><path d="M2.5 8.5 l3.8 3.8 l7.2 -8" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Rodillo cambiado</div>' +
    // progreso
    '<div style="position:absolute;left:0;right:0;top:512px;display:flex;justify-content:center;gap:8px;">' +
      [0, 1, 2, 3].map(function (n) { return '<span data-k="st' + n + '" style="width:6px;height:6px;border-radius:3px;background:#d9e2e8;transition:width .35s,background .35s"></span>'; }).join('') +
    '</div>';
  stage.appendChild(ov);
  var el = {};
  ov.querySelectorAll('[data-k]').forEach(function (nodo) { el[nodo.getAttribute('data-k')] = nodo; });
  var chico = false;
  aplicarRotulos = function () {
    var k = kRot; chico = k > 1.15;
    [el.rCam, el.rCal, el.rDan, el.rOk, el.selloT].forEach(function (n) { n.style.fontSize = (12 * k).toFixed(1) + 'px'; n.style.padding = (5 * k).toFixed(1) + 'px ' + (11 * k).toFixed(1) + 'px'; });
    [el.tit1, el.tit2].forEach(function (n) { n.style.fontSize = (12 * k).toFixed(1) + 'px'; });
    el.panel.style.right = el.panel.style.top = chico ? '14px' : '26px';
  };
  aplicarRotulos();

  // ---------- Animación ----------
  var miraBase = new THREE.Vector3(8.5, 6.6, 10.2).normalize().multiplyScalar(40), miraCerca = new THREE.Vector3(9.2, 5.4, 10.4).normalize().multiplyScalar(40);
  var baseT = new THREE.Vector3(-1.1, 1.55, 0), cercaT = new THREE.Vector3(X0 + 0.55, 2.02, 0.9);
  var target = new THREE.Vector3(), off = new THREE.Vector3(), tmpV = new THREE.Vector3(), eYcab = new THREE.Vector3();
  var cAcero = tuboCal.color.clone(), cTapa = tapaCal.color.clone(), cRojo = E.color(0xe0452a), cNuevo = E.color(0xe6edf1), cVerde = E.color(0x2f7d5b);
  function aPantalla(v) { tmpV.copy(v).project(cam); return { x: (tmpV.x + 1) * 0.5 * W, y: (1 - tmpV.y) * 0.5 * H }; }
  function place(node, p, op, ox, oy) {
    node.style.transform = 'translate(' + (p.x + (ox || 0)).toFixed(1) + 'px,' + (p.y + (oy || 0)).toFixed(1) + 'px) translate(-50%,-50%)';
    node.style.opacity = op.toFixed(3);
  }
  // Giro de las tapas: las marcas dan vuelta con el rodillo
  var mG = new THREE.Object3D(), qG = new THREE.Quaternion(), EJE = new THREE.Vector3(0, 1, 0), lado = new THREE.Vector3(), xsM = frente.concat([X0]);
  function girarMarcas(ang) {
    xsM.forEach(function (x, i) {
      qG.setFromAxisAngle(EJE, ang + i * 1.3).premultiply(quieta);
      [1, -1].forEach(function (sg, j) {
        lado.set(0, 0.006, sg * 0.085).applyQuaternion(qG);
        mG.position.set(x, punta[0], punta[1]).add(lado); mG.quaternion.copy(qG); mG.updateMatrix(); marcas.setMatrixAt(i + j * xsM.length, mG.matrix);
      });
    });
    marcas.instanceMatrix.needsUpdate = true;
  }
  var lastStep = -1;

  function frame(t, abs) {
    ultimo = [t, abs];
    // La cámara de la escena: se acerca al rodillo y se aleja al comprobar
    var z = ss(3.1, 4.7, t) * (1 - 0.55 * ss(12.2, 13.8, t)) * (1 - ss(14.9, 15.95, t));
    target.copy(baseT).lerp(cercaT, z);
    off.copy(miraBase).lerp(miraCerca, z);
    cam.position.copy(target).add(off); cam.lookAt(target);
    cam.zoom = 1 + 1.0 * z;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();

    // El carro: llega, se detiene, se va y vuelve en la siguiente ronda
    var ida = 0.15 * Math.min(1, t / 4.3) + 0.85 * ss(0, 4.3, t);
    var lugar = ida * (1 - ss(11.3, 12.5, t) + ss(12.6, 13.8, t)) - ss(14.9, 16, t);
    var x = XA + (XS - XA) * lugar;
    carro.position.x = x;
    var fija = win(t, 3.9, 4.7, 11.0, 11.5) + win(t, 13.4, 13.9, 14.8, 15.2);
    giro.rotation.y = girar.ronda + (girar.punto - girar.ronda) * fija + (reduce ? 0 : 0.2 * Math.sin(abs * 1.5) * (1 - fija));
    cabeza.rotation.x = inclinar.ronda + (inclinar.punto - inclinar.ronda) * fija;

    // La banda, el mineral, el tambor y los rodillos
    var av = abs * 0.8;
    texB.offset.x = (av / PER) % 1;
    mineral.position.x = -(av % PM);
    tambor.rotation.z = av / RT;
    girarMarcas(av / R);

    // Calor
    var cambio = ss(12.0, 12.45, t), calor = ss(4.4, 5.4, t) * (1 - cambio), late = 1 + (reduce ? 0 : 0.06 * Math.sin(abs * 5));
    tuboCal.color.copy(cAcero).lerp(cRojo, 0.85 * calor).lerp(cNuevo, cambio * (1 - ss(14.9, 15.8, t)));
    tuboCal.emissive.copy(cRojo).multiplyScalar(0.55 * calor);
    tapaCal.color.copy(cTapa).lerp(cRojo, 0.8 * calor).lerp(cVerde, cambio * (1 - ss(14.9, 15.8, t)));
    tapaCal.emissive.copy(cRojo).multiplyScalar(0.7 * calor);
    calorF.quaternion.copy(cam.quaternion); calorC.quaternion.copy(cam.quaternion);
    calorF.material.opacity = 0.85 * calor; calorC.material.opacity = 0.95 * calor;
    calorF.scale.setScalar(late); calorC.scale.setScalar(late);
    hazMat.opacity = 0.2 * win(t, 4.5, 5.0, 10.9, 11.3) + 0.16 * win(t, 13.7, 14.0, 14.6, 14.9);

    // Rótulos: siguen al carro o al rodillo
    var kz = 1 + z, k = kRot, pc = aPantalla(eYcab.set(x, YR - 0.6, ZR)), pr = aPantalla(P0);
    place(el.rCam, { x: Math.max(chico ? 172 : 110, Math.min(W - 110, pc.x)), y: pc.y }, win(t, 0.5, 1.0, 3.3, 3.8), 0, -46 - 13 * k);
    var bajo = 40 * kz * 0.62 + 12 * k;
    place(el.rCal, pr, win(t, 5.0, 5.4, 8.2, 8.6), 0, bajo + 14);
    place(el.rDan, pr, win(t, 9.3, 9.7, 11.3, 11.7), 0, bajo + 14);
    place(el.rOk, pr, win(t, 13.6, 14.0, 14.9, 15.3), 0, bajo + 14);

    // Onda de sonido: del rodillo hacia el micrófono
    var son = win(t, 5.2, 5.7, 8.5, 9.0), ph = aPantalla(lente);
    el.ondas.style.opacity = son.toFixed(3);
    if (son > 0) {
      var dir = Math.atan2(ph.y - pr.y, ph.x - pr.x), D = Math.hypot(ph.x - pr.x, ph.y - pr.y);
      [0, 1, 2, 3].forEach(function (n) {
        var f = ((abs * 0.55 + n / 4) % 1), rr = 26 + (D - 42) * f, ap = 0.42 - 0.12 * f;
        var p1 = [pr.x + rr * Math.cos(dir - ap), pr.y + rr * Math.sin(dir - ap)], p2 = [pr.x + rr * Math.cos(dir + ap), pr.y + rr * Math.sin(dir + ap)];
        el['on' + n].setAttribute('d', 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + rr.toFixed(1) + ' ' + rr.toFixed(1) + ' 0 0 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1));
        el['on' + n].style.opacity = (0.75 * Math.sin(Math.PI * Math.min(1, f + 0.06))).toFixed(2);
      });
    }

    // Panel: la misma vista antes y después del cambio
    var pan = win(t, 5.4, 6.0, 11.3, 11.8) + win(t, 13.7, 14.1, 14.9, 15.3);
    el.panel.style.opacity = pan.toFixed(3);
    el.panel.style.transform = 'translateY(' + ((1 - pan) * 10).toFixed(1) + 'px)';
    el.calT.style.opacity = (1 - cambio).toFixed(2);
    el.mira.setAttribute('stroke', cambio > 0.5 ? '#7fe0b4' : '#ffffff');
    if (pan > 0) {
      var d = '', malo = 1 - cambio;
      for (var i = 0; i <= 110; i++) {
        var u = i / 110 * 9 + abs * 2.2, golpe = Math.pow(Math.max(0, 1 - ((u * 0.62) % 1) * 1.7), 2);
        var y = 15 + (1.4 + malo * (1 + 11 * golpe)) * Math.sin(u * 13) * (0.8 + 0.2 * Math.sin(u * 5.3));
        d += (i ? 'L' : 'M') + (i / 110 * 170).toFixed(1) + ' ' + y.toFixed(1);
      }
      el.onda.setAttribute('d', d); el.onda.setAttribute('stroke', malo > 0.5 ? '#dc2f27' : '#2f7d5b');
    }

    // El experto
    var st = ss(8.7, 9.1, t), sal = 1 - ss(11.3, 11.7, t);
    el.sello.style.opacity = (chico ? 0 : st * sal).toFixed(3);
    el.sello.style.transform = 'rotate(' + (-10 + 4 * st).toFixed(1) + 'deg) scale(' + (1.35 - 0.35 * st).toFixed(3) + ')';
    el.selloT.style.opacity = (chico ? st * sal : 0).toFixed(3);

    var step = t < 4.5 ? 0 : t < 8.6 ? 1 : t < 12.1 ? 2 : 3;
    if (step !== lastStep) {
      [0, 1, 2, 3].forEach(function (i) { var n = el['st' + i]; n.style.width = i === step ? '18px' : '6px'; n.style.background = i === step ? '#002e46' : '#d9e2e8'; });
      lastStep = step;
    }
    el.rec.style.opacity = (0.55 + 0.45 * Math.sin(abs * 4)).toFixed(2);
    renderer.render(scene, cam);
  }

  // Fuera de pantalla no se dibuja; el reloj sigue
  var raf = 0, start = performance.now(), visible = true;
  var ojo = window.IntersectionObserver ? new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; }) : null;
  if (ojo) ojo.observe(container);

  if (reduce) {
    frame(10.4, 0.3);
  } else {
    var loop = function (now) {
      fit();
      var abs = Math.max(0, (now - start) / 1000);
      if (visible) frame(abs % CYCLE, abs);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  return function cleanup() {
    cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    if (ojo) ojo.disconnect();
    window.removeEventListener('resize', fit);
    E.limpiar();
    renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
    if (stage.parentNode) stage.parentNode.removeChild(stage);
  };
}
