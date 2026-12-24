/**
 * El estudio de las escenas 3D: luz, reflejos, materiales y piezas que
 * comparten las cinco de monitoreo continuo (cámaras térmicas, cámara sobre
 * riel, sensores acústicos, gases en línea y sensores de vibración), para que
 * se vean de la misma familia y con acabado de equipo real: lámina pintada,
 * acero, cobre, porcelana y hule, con bordes redondeados que atrapan la luz.
 *
 * Recibe THREE (r128) porque las escenas lo cargan por import dinámico. Los
 * colores se escriben como en CSS; aquí se pasan al espacio lineal.
 */
export const TINTA = { marino: 0x002e46, medio: 0x2b5671, naranja: 0xfc9f01, claro: 0xd9e2e8, blanco: 0xf4f6f8 };

export function crearEstudio(THREE, renderer, scene, opciones) {
  var op = Object.assign({ mitad: 9, alto: 16, sombra: 0.2, luz: 1, foco: [0, 0, 0], mapa: 2048 }, opciones || {});
  var basura = [];
  var guarda = function (x) { basura.push(x); return x; };

  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  /** Color escrito como en CSS, listo para la luz. */
  var color = function (hex) { return new THREE.Color(hex).convertSRGBToLinear(); };

  // ---------- Reflejos: un cuarto blanco con dos cajas de luz ----------
  var cuarto = new THREE.Scene();
  var pared = function (hex, fuerza) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(fuerza), side: THREE.DoubleSide }); };
  var pon = function (w, h, d, mat, x, y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); cuarto.add(m); };
  pon(40, 24, 40, pared(0x9fb0bb, 1), 0, 0, 0);
  pon(39, 0.1, 39, pared(0x7f8f99, 1), 0, -11.5, 0);
  pon(15, 0.1, 15, pared(0xffffff, 2.5), 0, 11.5, 0);
  pon(0.1, 13, 17, pared(0xffffff, 3.6), -19, 3, 5);
  pon(9, 15, 0.1, pared(0xffffff, 2.4), 9, 2, 19);
  pon(3, 18, 0.1, pared(0x0b2230, 1), -6, 0, 19);
  pon(0.1, 18, 4, pared(0x0b2230, 1), 19, 0, -3);
  var pmrem = new THREE.PMREMGenerator(renderer);
  var reflejo = pmrem.fromScene(cuarto, 0.035);
  pmrem.dispose();
  cuarto.traverse(function (o) { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  scene.environment = reflejo.texture;

  // ---------- Luz ----------
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c6cf, 0.1 * op.luz));
  var sol = new THREE.DirectionalLight(0xfffaf2, 0.8 * op.luz);
  sol.position.set(op.foco[0] + 5, op.foco[1] + op.alto, op.foco[2] + 9);
  sol.target.position.set(op.foco[0], op.foco[1], op.foco[2]);
  sol.castShadow = true;
  sol.shadow.mapSize.set(op.mapa, op.mapa);
  sol.shadow.radius = 5;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  var sc = sol.shadow.camera;
  sc.left = -op.mitad; sc.right = op.mitad; sc.top = op.mitad; sc.bottom = -op.mitad; sc.near = 0.5; sc.far = op.alto * 3;
  scene.add(sol, sol.target);
  var canto = new THREE.DirectionalLight(0xbfe0ff, 0.22 * op.luz);
  canto.position.set(-8, 5, -7);
  scene.add(canto);

  // ---------- Materiales ----------
  var material = function (hex, r, m, extra) {
    var mt = new THREE.MeshStandardMaterial(Object.assign({ roughness: r, metalness: m, envMapIntensity: 0.62 }, extra || {}));
    mt.color.copy(color(hex));
    return mt;
  };
  var mat = {
    /** Lámina pintada: gabinetes, tanques, carcasas. */
    pintura: function (hex, extra) { return material(hex, 0.42, 0.08, extra); },
    /** Pintura mate, para lo que acompaña y no debe brillar. */
    mate: function (hex, extra) { return material(hex, 0.8, 0, extra); },
    plastico: function (hex, extra) { return material(hex, 0.5, 0, extra); },
    acero: function (extra) { return material(0xc3ccd3, 0.28, 0.9, Object.assign({ envMapIntensity: 0.95 }, extra || {})); },
    aceroOscuro: function (extra) { return material(0x5d6c77, 0.38, 0.85, Object.assign({ envMapIntensity: 0.95 }, extra || {})); },
    cobre: function (extra) { return material(0xd08a55, 0.27, 0.92, Object.assign({ envMapIntensity: 0.95 }, extra || {})); },
    laton: function (extra) { return material(0xd9b25c, 0.28, 0.9, Object.assign({ envMapIntensity: 0.95 }, extra || {})); },
    porcelana: function (hex, extra) { return material(hex || 0xe9e4dc, 0.16, 0, extra); },
    hule: function (extra) { return material(0x1c252c, 0.85, 0, extra); },
    vidrio: function (hex, extra) { return material(hex || 0xcfe3ee, 0.05, 0, Object.assign({ transparent: true, opacity: 0.28, depthWrite: false }, extra || {})); },
    lente: function (extra) { return material(0x081a26, 0.06, 0.6, extra); },
    /** Lo que emite luz: focos, pantallas, puntos calientes. No recibe sombras. */
    luz: function (hex, extra) { var m = new THREE.MeshBasicMaterial(Object.assign({}, extra || {})); m.color.copy(color(hex)); return m; }
  };

  // ---------- Geometrías ----------
  /** Caja con cantos redondeados (r, por omisión, proporcional a la pieza). */
  var caja = function (w, h, d, r) {
    var min = Math.min(w, h, d);
    if (r === undefined) r = Math.min(0.06, min * 0.22);
    r = Math.min(r, min / 2 - 1e-4);
    if (r < 0.004) return new THREE.BoxGeometry(w, h, d);
    var n = 5, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed();
    var P = g.attributes.position.array, N = g.attributes.normal.array, medio = 0.5 / n;
    var bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, v = new THREE.Vector3();
    for (var i = 0; i < P.length; i += 3) {
      var x = P[i], y = P[i + 1], z = P[i + 2];
      v.set(x - Math.sign(x) * medio, y - Math.sign(y) * medio, z - Math.sign(z) * medio).normalize();
      P[i] = bx * Math.sign(x) + v.x * r; P[i + 1] = by * Math.sign(y) + v.y * r; P[i + 2] = bz * Math.sign(z) + v.z * r;
      N[i] = v.x; N[i + 1] = v.y; N[i + 2] = v.z;
    }
    return g;
  };
  /** Cilindro con canto matado. Eje vertical, centrado, como CylinderGeometry. */
  var cil = function (rArriba, rAbajo, h, s, canto) {
    var c = canto === undefined ? Math.min(0.03, h * 0.2, Math.max(rArriba, rAbajo) * 0.2) : canto;
    var p = [[0, -h / 2], [Math.max(0, rAbajo - c), -h / 2], [rAbajo, -h / 2 + c], [rArriba, h / 2 - c], [Math.max(0, rArriba - c), h / 2], [0, h / 2]];
    return torno(p, s || 40);
  };
  /** Pieza de torno: perfil [[radio, altura], …] de abajo hacia arriba, con aristas vivas entre tramos. */
  var torno = function (perfil, s) {
    var pos = [], nor = [], idx = [], n = s || 40;
    for (var i = 0; i < perfil.length - 1; i++) {
      var a = perfil[i], b = perfil[i + 1], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1, base = pos.length / 3;
      for (var k = 0; k <= n; k++) {
        var t = (k / n) * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t);
        pos.push(a[0] * cs, a[1], a[0] * sn, b[0] * cs, b[1], b[0] * sn);
        for (var q = 0; q < 2; q++) nor.push((dy / l) * cs, -dr / l, (dy / l) * sn);
      }
      for (k = 0; k < n; k++) { var o = base + k * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  };
  /** Tubo o cable que pasa por los puntos [[x, y, z], …]. */
  var tubo = function (puntos, r, tension) {
    var c = new THREE.CatmullRomCurve3(puntos.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }), false, 'catmullrom', tension === undefined ? 0.5 : tension);
    return new THREE.TubeGeometry(c, Math.max(16, puntos.length * 12), r, 12, false);
  };
  /** Aislador o boquilla de porcelana con faldones: base en y = 0, sube h. */
  var boquilla = function (r, h, faldones) {
    var p = [[0, 0], [r * 0.62, 0]], n = faldones || 5, paso = h / n;
    for (var i = 0; i < n; i++) {
      var y = i * paso, k = 1 - 0.22 * (i / n);
      p.push([r * 0.6 * k, y + paso * 0.2], [r * k, y + paso * 0.36], [r * 0.97 * k, y + paso * 0.5], [r * 0.58 * k, y + paso * 0.86]);
    }
    p.push([r * 0.42, h], [0, h]);
    return torno(p, 36);
  };

  // ---------- Armado ----------
  /** Pone una pieza en su lugar, con sombra. `giro` = [x, y, z] en radianes. */
  var pieza = function (geo, mt, x, y, z, padre, giro) {
    var m = new THREE.Mesh(geo, mt);
    m.position.set(x || 0, y || 0, z || 0);
    if (giro) m.rotation.set(giro[0], giro[1], giro[2]);
    m.castShadow = true; m.receiveShadow = true;
    (padre || scene).add(m);
    return m;
  };
  /** Muchas piezas iguales en una sola llamada de dibujo: puntos [[x, y, z], …]. */
  var repetir = function (geo, mt, puntos, padre, giro) {
    var im = new THREE.InstancedMesh(geo, mt, puntos.length), o = new THREE.Object3D();
    puntos.forEach(function (p, i) { o.position.set(p[0], p[1], p[2]); if (giro) o.rotation.set(giro[0], giro[1], giro[2]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = true; im.receiveShadow = true;
    (padre || scene).add(im);
    return im;
  };

  // ---------- Piso ----------
  var mancha = guarda((function () {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), im = g.createImageData(128, 128);
    for (var y = 0; y < 128; y++) for (var x = 0; x < 128; x++) {
      var dx = Math.max(0, Math.abs(x - 63.5) - 26) / 37, dy = Math.max(0, Math.abs(y - 63.5) - 26) / 37, d = Math.min(1, Math.hypot(dx, dy)), k = 1 - d;
      var o = (y * 128 + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255;
      im.data[o + 3] = 255 * k * k * (3 - 2 * k);
    }
    g.putImageData(im, 0, 0);
    return new THREE.CanvasTexture(c);
  })());
  /** Sombra de apoyo: lo que asienta al equipo en el piso. Medidas de la huella. */
  var apoyo = function (w, d, x, z, fuerza, padre, y) {
    var mt = new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, opacity: fuerza === undefined ? 0.34 : fuerza });
    mt.color.copy(color(0x06202f));
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.42, d * 1.42), mt);
    m.rotation.x = -Math.PI / 2; m.position.set(x, y === undefined ? 0.004 : y, z); m.renderOrder = 1;
    (padre || scene).add(m);
    return m;
  };
  /** Losa clara con canto redondeado; su cara de arriba queda en y = 0. */
  var losa = function (w, d, x, z, hex) {
    var m = pieza(caja(w, 0.2, d, 0.07), material(hex || 0xd6dee4, 0.8, 0, { envMapIntensity: 0.5 }), x || 0, -0.1, z || 0);
    m.castShadow = false;
    var s = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({ opacity: op.sombra * 0.6 }));
    s.rotation.x = -Math.PI / 2; s.position.y = -0.21; s.receiveShadow = true; scene.add(s);
    apoyo(w * 1.02, d * 1.04, x || 0, z || 0, 0.22, scene, -0.205);
    return m;
  };

  return {
    color: color, mat: mat, material: material, caja: caja, cil: cil, torno: torno, tubo: tubo, boquilla: boquilla,
    pieza: pieza, repetir: repetir, apoyo: apoyo, losa: losa, sol: sol, mancha: mancha,
    /** Suelta geometrías, materiales, texturas y reflejos de toda la escena. */
    limpiar: function () {
      var vistos = new Set();
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.isInstancedMesh && o.dispose) o.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { vistos.add(m); });
      });
      vistos.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
      basura.forEach(function (x) { x.dispose(); });
      if (sol.shadow.map) sol.shadow.map.dispose();
      reflejo.dispose();
      scene.environment = null;
    }
  };
}
