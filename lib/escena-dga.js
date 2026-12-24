/**
 * Escena "DGA en línea": el transformador crítico, el monitor que toma
 * aceite, extrae los gases al vacío y los mide cada hora, la tendencia de
 * gases saliendo de su nivel normal, el módulo de algoritmos e IA con el
 * patrón de descarga interna, el sello del especialista y la alerta.
 *
 * La historia y los tiempos vienen de docs/designs/dga-en-linea-escena.html;
 * el equipo está armado con el estudio compartido (lib/escena-estudio.js),
 * igual que las cámaras térmicas. Recibe THREE (r128) y el contenedor, y
 * devuelve la limpieza. La cámara se acerca al monitor mientras el aceite
 * entra y regresa, y se abre cuando aparece la tendencia. En pantallas
 * angostas los rótulos y la columna derecha crecen, y la densidad de píxeles
 * sigue a la escala.
 */
/* eslint-disable */
import { crearEstudio } from './escena-estudio';

export function montarEscenaDga(THREE, container) {
  const W = 720, H = 540, CYCLE = 16, BASE = 75;
  const C = { navy: '#002e46', mid: '#2b5671', grey: '#d9e2e8', orange: '#fc9f01' };
  const FONT = "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif";
  const uid = 'dga' + Math.random().toString(36).slice(2, 7);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const suave = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const ramp = (t, a, b) => suave((t - a) / (b - a));
  const OUT_A = 15.1, OUT_B = 15.7;
  const win = (t, a, b, c = OUT_A, d = OUT_B) => ramp(t, a, b) * (1 - ramp(t, c, d));

  // ---------- DOM ----------
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  const stage = document.createElement('div');
  stage.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;overflow:hidden;background:linear-gradient(180deg,#fbfcfd 0%,#eef1f4 100%);font-family:${FONT};color:${C.navy};-webkit-font-smoothing:antialiased;`;
  container.appendChild(stage);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(W, H, false);
  renderer.domElement.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;`;
  stage.appendChild(renderer.domElement);

  const overlay = document.createElement('div');
  overlay.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;`;
  stage.appendChild(overlay);

  // ---------- Escena ----------
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-W / 2 / BASE, W / 2 / BASE, H / 2 / BASE, -H / 2 / BASE, 0.1, 120);
  const hacia = new THREE.Vector3(7, 7.5, 11).normalize();
  const der = new THREE.Vector3(0, 1, 0).cross(hacia).normalize(), arr = hacia.clone().cross(der).normalize();
  const E = crearEstudio(THREE, renderer, scene, { mitad: 6.2, alto: 15, foco: [1.3, 0.6, 0] });
  const { mat, caja, cil, torno, tubo } = E, PI2 = Math.PI / 2;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // Lo que no se mueve se junta al final en una malla por material: así el
  // detalle (pernos, aletas, herrajes) no cuesta llamadas de dibujo.
  const fijas = [];
  const pon = (geo, mt, x, y, z, padre, giro) => { const m = E.pieza(geo, mt, x, y, z, padre, giro); fijas.push(m); return m; };
  const varias = (geo, mt, puntos, padre, giro) => puntos.forEach((p) => pon(geo, mt, p[0], p[1], p[2], padre, giro));
  function fundir() {
    scene.updateMatrixWorld(true);
    const porMat = new Map();
    fijas.forEach((m) => { if (!porMat.has(m.material)) porMat.set(m.material, []); porMat.get(m.material).push(m); });
    const v = new THREE.Vector3(), nm = new THREE.Matrix3();
    porMat.forEach((mallas, mt) => {
      let nv = 0, ni = 0;
      mallas.forEach(({ geometry: g }) => { const n = g.attributes.position.count; nv += n; ni += g.index ? g.index.count : n; });
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), I = new Uint32Array(ni);
      let bv = 0, bi = 0;
      mallas.forEach((m) => {
        const g = m.geometry, p = g.attributes.position, n = g.attributes.normal;
        nm.getNormalMatrix(m.matrixWorld);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).toArray(P, (bv + i) * 3);
          v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (bv + i) * 3);
        }
        if (g.index) for (let i = 0; i < g.index.count; i++) I[bi++] = bv + g.index.getX(i);
        else for (let i = 0; i < p.count; i++) I[bi++] = bv + i;
        bv += p.count;
        m.parent.remove(m);
      });
      mallas.forEach((m) => m.geometry.dispose());
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      g.setIndex(new THREE.BufferAttribute(I, 1));
      const m = new THREE.Mesh(g, mt);
      m.castShadow = !mt.transparent && !mt.isMeshBasicMaterial; m.receiveShadow = true;
      if (mt.transparent) m.renderOrder = 6;
      scene.add(m);
    });
  }

  const M = {
    tanque: mat.pintura(0x07324c, { emissive: E.color(C.orange), emissiveIntensity: 0 }),
    marino: mat.pintura(0x07324c), medio: mat.pintura(0x2f5f7c), claro: mat.pintura(0xe3e9ed), gris: mat.pintura(0xc9d3da),
    interior: mat.mate(0xcdd8df, { emissive: E.color(0xffffff), emissiveIntensity: 0.05 }),
    acero: mat.acero(), oscuro: mat.aceroOscuro(), cobre: mat.cobre(), laton: mat.laton(), hule: mat.hule(),
    naranja: mat.pintura(C.orange), porcelana: mat.porcelana(0xc4bdb2), negro: mat.plastico(0x141d23), blanco: mat.pintura(0xf7f9fa),
    tarjeta: mat.plastico(0x14506b), concreto: mat.mate(0xb4c0c8),
    vidrio: mat.vidrio(0xdcebf3, { opacity: 0.26 }), forro: mat.vidrio(0x8fb0c2, { opacity: 0.26 }), celda: mat.vidrio(0xdcebf3, { opacity: 0.12 }),
  };
  const plana = (w, h, mt, x, y, z, padre, giro) => pon(new THREE.PlaneGeometry(w, h), mt, x, y, z, padre, giro);

  E.losa(6.9, 3.5, 1.45, 0.25);
  // Franja de seguridad pintada alrededor del equipo
  [[6.4, 0.05, 1.45, 1.78], [6.4, 0.05, 1.45, -1.28], [0.05, 3.11, -1.75, 0.25], [0.05, 3.11, 4.65, 0.25]].forEach(([w, d, x, z]) => plana(w, d, M.naranja, x, 0.006, z, scene, [-PI2, 0, 0]));

  // ---------- Transformador ----------
  const tr = new THREE.Group(); scene.add(tr);
  const TT = 2.42; // cara de arriba de la tapa
  E.apoyo(3.2, 2.3, 0, 0.2, 0.42);
  [-0.5, 0.5].forEach((z) => { // patín de vigas con ruedas
    pon(caja(3.1, 0.05, 0.22, 0.01), M.oscuro, 0, 0.13, z, tr); pon(caja(3.1, 0.12, 0.07, 0.01), M.oscuro, 0, 0.19, z, tr);
    varias(cil(0.09, 0.09, 0.08, 24, 0.012), M.acero, [[-1.2, 0.09, z + 0.16], [1.2, 0.09, z + 0.16]], tr, [PI2, 0, 0]);
  });
  pon(caja(3.0, 2.02, 1.5, 0.07), M.tanque, 0, 1.27, 0, tr);
  pon(caja(3.14, 0.07, 1.64, 0.02), M.tanque, 0, 2.29, 0, tr);
  pon(caja(3.14, 0.07, 1.64, 0.025), M.medio, 0, 2.385, 0, tr);
  // Pernos de la tapa, por todo el borde
  const pernos = [];
  for (let i = 0; i < 13; i++) [-0.755, 0.755].forEach((z) => pernos.push([-1.44 + i * 0.24, TT + 0.018, z]));
  for (let i = 1; i < 6; i++) [-1.5, 1.5].forEach((x) => pernos.push([x, TT + 0.018, -0.755 + i * 0.252]));
  varias(cil(0.034, 0.034, 0.045, 6, 0.006), M.acero, pernos, tr);
  // Refuerzos y orejas de izaje del costado
  [-0.68, 0.68].forEach((z) => pon(caja(0.07, 1.9, 0.09, 0.015), M.tanque, 1.52, 1.27, z, tr));
  [-1.3, 1.3].forEach((x) => { pon(caja(0.05, 0.2, 0.2, 0.02), M.medio, x, TT + 0.09, 0.62, tr); pon(torno([[0.03, 0], [0.055, 0], [0.055, 0.07], [0.03, 0.07]], 20), M.acero, x - 0.035, TT + 0.13, 0.62, tr, [0, 0, -PI2]); });
  // Radiadores al frente: dos bancos con sus cabezales y válvulas
  [-0.74, 0.74].forEach((bx) => {
    const g = []; for (let i = 0; i < 8; i++) g.push([bx - 0.525 + i * 0.15, 1.2, 1.12]);
    varias(caja(0.05, 1.5, 0.44, 0.02), M.medio, g, tr);
    [1.86, 0.54].forEach((y) => {
      pon(cil(0.062, 0.062, 1.3, 20, 0.02), M.medio, bx, y, 1.12, tr, [0, 0, PI2]);
      pon(cil(0.055, 0.055, 0.42, 18, 0.01), M.medio, bx, y, 0.92, tr, [PI2, 0, 0]);
      pon(cil(0.1, 0.1, 0.05, 24, 0.008), M.acero, bx, y, 0.79, tr, [PI2, 0, 0]);
    });
    [1.6, 0.8].forEach((y) => pon(caja(1.12, 0.035, 0.02, 0.006), M.acero, bx, y, 1.345, tr));
  });
  // Boquillas de alta y de baja, con torreta, pernos y terminal
  const boquilla = (x, z, r, h, n) => {
    pon(cil(r * 1.2, r * 1.32, 0.12, 32, 0.015), M.medio, x, TT + 0.06, z, tr);
    pon(cil(r * 1.36, r * 1.36, 0.035, 32, 0.008), M.acero, x, TT + 0.135, z, tr);
    const g = []; for (let i = 0; i < 6; i++) g.push([x + Math.cos(i * Math.PI / 3) * r * 1.16, TT + 0.16, z + Math.sin(i * Math.PI / 3) * r * 1.16]);
    varias(cil(0.018, 0.018, 0.03, 6, 0.004), M.oscuro, g, tr);
    pon(E.boquilla(r, h, n), M.porcelana, x, TT + 0.15, z, tr);
    pon(cil(r * 0.5, r * 0.56, 0.07, 24, 0.015), M.acero, x, TT + 0.18 + h, z, tr);
    pon(cil(0.028, 0.028, 0.16, 16, 0.006), M.cobre, x, TT + 0.28 + h, z, tr);
    pon(caja(0.035, 0.13, 0.1, 0.008), M.cobre, x, TT + 0.38 + h, z, tr);
  };
  [-0.95, -0.05, 0.85].forEach((x) => boquilla(x, 0.06, 0.17, 0.92, 7));
  [-1.0, -0.4, 0.2, 0.8].forEach((x) => boquilla(x, 0.56, 0.105, 0.36, 3));
  // Conservador: tapas abombadas, carátula de nivel, mirilla, relé y secador
  const cy = TT + 0.98, cz = -0.5;
  pon(torno([[0, -1.2], [0.12, -1.19], [0.24, -1.15], [0.32, -1.08], [0.35, -1.0], [0.35, 1.0], [0.32, 1.08], [0.24, 1.15], [0.12, 1.19], [0, 1.2]], 48), M.marino, -0.2, cy, cz, tr, [0, 0, -PI2]);
  [-0.95, 0.95].forEach((dx) => pon(torno([[0.35, -0.03], [0.375, -0.03], [0.375, 0.03], [0.35, 0.03]], 48), M.medio, -0.2 + dx, cy, cz, tr, [0, 0, PI2]));
  [-0.95, 0.55].forEach((x) => { pon(caja(0.08, 0.72, 0.3, 0.015), M.medio, x, TT + 0.34, cz, tr); pon(caja(0.2, 0.05, 0.42, 0.012), M.medio, x, TT + 0.025, cz, tr); });
  pon(cil(0.2, 0.2, 0.05, 40, 0.012), M.acero, 1.0, cy, cz, tr, [0, 0, PI2]);
  pon(cil(0.17, 0.17, 0.02, 40, 0.004), M.blanco, 1.03, cy, cz, tr, [0, 0, PI2]);
  pon(caja(0.012, 0.13, 0.022, 0.003), M.naranja, 1.045, cy + 0.045, cz + 0.03, tr, [0.6, 0, 0]);
  pon(cil(0.025, 0.025, 0.02, 16, 0.004), M.negro, 1.045, cy, cz, tr, [0, 0, PI2]);
  const aceiteFijo = mat.plastico(0xe9a11c, { emissive: E.color(0xe9a11c), emissiveIntensity: 0.18, roughness: 0.2 });
  [-0.18, 0.18].forEach((dy) => { pon(cil(0.026, 0.026, 0.16, 16, 0.006), M.acero, 0.3, cy + dy, cz + 0.36, tr, [PI2, 0, 0]); pon(caja(0.075, 0.06, 0.07, 0.012), M.acero, 0.3, cy + dy, cz + 0.42, tr); });
  pon(cil(0.024, 0.024, 0.34, 16, 0.004), M.blanco, 0.3, cy, cz + 0.42, tr);
  pon(cil(0.032, 0.032, 0.17, 16, 0.006), aceiteFijo, 0.3, cy - 0.065, cz + 0.42, tr);
  pon(tubo([[0.3, cy - 0.32, cz], [0.3, cy - 0.5, cz], [0.32, TT + 0.32, cz + 0.02], [0.32, TT, cz + 0.02]], 0.045), M.medio, 0, 0, 0, tr);
  pon(caja(0.2, 0.16, 0.18, 0.03), M.gris, 0.31, TT + 0.32, cz + 0.02, tr);
  pon(tubo([[0.86, cy - 0.3, cz], [1.2, cy - 0.42, cz], [1.36, cy - 0.7, cz], [1.36, TT + 0.42, cz]], 0.022), M.acero, 0, 0, 0, tr);
  pon(cil(0.085, 0.085, 0.24, 24, 0.012), M.naranja, 1.36, TT + 0.3, cz, tr);
  [0.43, 0.17].forEach((y) => pon(cil(0.1, 0.1, 0.035, 24, 0.008), M.acero, 1.36, TT + y, cz, tr));
  // Costado: placa de datos, termómetros y tierra
  pon(caja(0.02, 0.3, 0.4, 0.006), M.acero, 1.512, 1.92, 0.36, tr);
  // Encabezado y renglones desiguales: que se lea placa y no rejilla
  const placa = (x, y, z, k, padre) => {
    pon(caja(0.006, 0.05 * k, 0.33 * k, 0.002), M.marino, x, y + 0.095 * k, z, padre);
    [0.3, 0.2, 0.26, 0.14].forEach((w, i) => pon(caja(0.006, 0.014 * k, w * k, 0.002), M.oscuro, x, y + (0.035 - i * 0.045) * k, z + (0.165 - w / 2) * k, padre));
  };
  placa(1.525, 1.92, 0.36, 1, tr);
  [-0.12, -0.42].forEach((z) => {
    pon(cil(0.11, 0.11, 0.06, 32, 0.012), M.oscuro, 1.53, 1.95, z, tr, [0, 0, PI2]);
    pon(cil(0.09, 0.09, 0.012, 32, 0.003), M.blanco, 1.565, 1.95, z, tr, [0, 0, PI2]);
    pon(caja(0.008, 0.075, 0.014, 0.002), M.naranja, 1.575, 1.97, z + 0.015, tr, [0.7, 0, 0]);
    pon(tubo([[1.54, 1.84, z], [1.56, 1.7, z + 0.02], [1.56, 1.5, -0.56], [1.55, 0.9, -0.55], [1.55, 0.66, -0.54]], 0.012), M.hule, 0, 0, 0, tr);
  });
  pon(caja(0.1, 0.24, 0.18, 0.018), M.gris, 1.54, 0.56, -0.53, tr);
  pon(cil(0.04, 0.04, 0.05, 6, 0.008), M.acero, 1.52, 0.4, 0.54, tr, [0, 0, PI2]);
  pon(tubo([[1.5, 0.4, 0.54], [1.6, 0.38, 0.56], [1.63, 0.14, 0.6], [1.68, 0.04, 0.66]], 0.016), M.cobre, 0, 0, 0, tr);
  pon(caja(0.16, 0.03, 0.12, 0.008), M.cobre, 1.7, 0.02, 0.68, tr);

  // Destello interno (sutil), en el costado del tanque, libre de las válvulas
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const textura = (c) => { const x = new THREE.CanvasTexture(c); x.encoding = THREE.sRGBEncoding; return x; };
  const [gc, gx] = lienzo(256, 256);
  const gr = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(252,170,30,.95)'); gr.addColorStop(0.35, 'rgba(252,159,1,.42)'); gr.addColorStop(1, 'rgba(252,159,1,0)');
  gx.fillStyle = gr; gx.fillRect(0, 0, 256, 256);
  gx.lineJoin = 'round'; gx.lineCap = 'round';
  [[[128, 40], [116, 74], [138, 96], [120, 128], [142, 156], [126, 206]], [[120, 128], [92, 144], [84, 172]], [[138, 96], [166, 108], [180, 136]]].forEach((l, i) => {
    [['rgba(255,200,90,.5)', 12], ['#fff6e0', i ? 3 : 5]].forEach(([s, w]) => { gx.strokeStyle = s; gx.lineWidth = w; gx.beginPath(); l.forEach((p, k) => (k ? gx.lineTo(p[0], p[1]) : gx.moveTo(p[0], p[1]))); gx.stroke(); });
  });
  const glowMat = new THREE.MeshBasicMaterial({ map: textura(gc), transparent: true, opacity: 0, depthWrite: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), glowMat);
  glow.position.set(1.507, 1.15, 0.3); glow.rotation.y = PI2; glow.renderOrder = 1; tr.add(glow);

  // ---------- Monitor de gases ----------
  const MX = 3.64, MZ = 0.6, AN = 1.36, FO = 0.74, Y1 = 0.56, Y2 = 2.24; // ancho, fondo, piso y techo del gabinete
  const mon = new THREE.Group(); mon.position.set(MX, 0, MZ); scene.add(mon);
  E.apoyo(1.45, 0.9, MX, MZ, 0.4);
  pon(caja(1.48, 0.09, 0.9, 0.025), M.concreto, 0, 0.045, 0, mon);
  [-0.58, 0.58].forEach((x) => {
    [-0.27, 0.27].forEach((z) => {
      pon(caja(0.07, 0.48, 0.07, 0.012), M.oscuro, x, 0.32, z, mon);
      pon(caja(0.15, 0.025, 0.15, 0.006), M.oscuro, x, 0.1, z, mon);
      varias(cil(0.016, 0.016, 0.03, 6, 0.004), M.acero, [[x - 0.05, 0.125, z + 0.05], [x + 0.05, 0.125, z + 0.05]], mon);
    });
    pon(caja(0.05, 0.05, 0.5, 0.01), M.oscuro, x, 0.5, 0, mon);
  });
  // Gabinete: fondo, costados, piso, techo con vuelo y franja del tablero
  const alto = Y2 - Y1, ym = (Y1 + Y2) / 2;
  pon(caja(AN, alto, 0.05, 0.015), M.claro, 0, ym, -FO / 2 + 0.025, mon);
  pon(caja(AN - 0.1, alto - 0.1, 0.02, 0.004), M.interior, 0, ym, -FO / 2 + 0.06, mon);
  [-1, 1].forEach((s) => pon(caja(0.05, alto, FO, 0.018), M.claro, s * (AN / 2 - 0.025), ym, 0, mon));
  pon(caja(AN, 0.05, FO, 0.018), M.claro, 0, Y1 + 0.025, 0, mon);
  pon(caja(AN + 0.12, 0.07, FO + 0.14, 0.03), M.marino, 0, Y2 + 0.02, 0.02, mon);
  pon(caja(AN + 0.02, 0.4, 0.06, 0.018), M.marino, 0, Y2 - 0.215, FO / 2, mon);
  pon(caja(AN + 0.02, 0.03, 0.065, 0.008), M.naranja, 0, Y2 - 0.43, FO / 2, mon);
  // Puerta: marco, vidrio, bisagras y manija
  const PA = 0.6, PB = Y2 - 0.46, pm = (PA + PB) / 2, zp = FO / 2 + 0.005;
  [PA + 0.03, PB - 0.03].forEach((y) => pon(caja(AN, 0.075, 0.05, 0.014), M.claro, 0, y, zp, mon));
  [-1, 1].forEach((s) => pon(caja(0.085, PB - PA, 0.05, 0.014), M.claro, s * (AN / 2 - 0.042), pm, zp, mon));
  pon(new THREE.PlaneGeometry(AN - 0.16, PB - PA - 0.13), mat.vidrio(0xe6f2f8, { opacity: 0.1 }), 0, pm, zp + 0.01, mon);
  const brillo = mat.luz(0xffffff, { transparent: true, opacity: 0.2, depthWrite: false });
  [[-0.5, 0.2], [-0.22, 0.07]].forEach(([x, w]) => { // reflejo en diagonal: lo que delata al cristal
    const h = PB - PA - 0.13, f = new THREE.Shape([[x, 0], [x + w, 0], [x + w + 0.42, h], [x + 0.42, h]].map((q) => new THREE.Vector2(q[0], q[1])));
    pon(new THREE.ShapeGeometry(f), brillo, 0, PA + 0.065, zp + 0.014, mon);
  });
  [PA + 0.2, PB - 0.2].forEach((y) => pon(cil(0.026, 0.026, 0.15, 16, 0.006), M.acero, -AN / 2 + 0.005, y, zp + 0.03, mon));
  pon(caja(0.045, 0.24, 0.02, 0.008), M.oscuro, AN / 2 - 0.042, pm, zp + 0.035, mon);
  pon(caja(0.03, 0.17, 0.035, 0.012), M.acero, AN / 2 - 0.042, pm - 0.02, zp + 0.06, mon);
  // Costado derecho: rejillas, placa de datos y prensaestopas con su cable
  [0, 1, 2, 3, 4, 5].forEach((n) => pon(caja(0.02, 0.022, 0.4, 0.006), M.oscuro, AN / 2 + 0.002, 1.78 + n * 0.055, 0, mon));
  pon(caja(0.014, 0.2, 0.3, 0.004), M.acero, AN / 2 + 0.004, 1.2, 0.02, mon);
  placa(AN / 2 + 0.013, 1.2, 0.02, 0.72, mon);
  pon(cil(0.045, 0.045, 0.08, 6, 0.008), M.laton, AN / 2 + 0.04, 0.8, -0.1, mon, [0, 0, PI2]);
  pon(tubo([[AN / 2 + 0.06, 0.8, -0.1], [AN / 2 + 0.16, 0.78, -0.1], [AN / 2 + 0.2, 0.6, -0.1], [AN / 2 + 0.2, 0.2, -0.12], [AN / 2 + 0.18, 0.05, -0.35], [AN / 2 + 0.08, 0.04, -0.8], [AN / 2 + 0.02, 0.06, -1.25]], 0.026), M.hule, 0, 0, 0, mon);
  pon(caja(0.4, 0.1, 0.34, 0.02), M.concreto, AN / 2 + 0.02, 0.05, -1.4, mon); pon(caja(0.3, 0.02, 0.25, 0.006), M.oscuro, AN / 2 + 0.02, 0.105, -1.4, mon);
  // Antena de datos y torreta de estado
  pon(cil(0.04, 0.045, 0.05, 20, 0.01), M.negro, 0.42, Y2 + 0.08, -0.2, mon);
  pon(cil(0.012, 0.018, 0.42, 12, 0.004), M.negro, 0.42, Y2 + 0.3, -0.2, mon);
  pon(cil(0.075, 0.08, 0.05, 28, 0.01), M.oscuro, -0.4, Y2 + 0.08, 0.1, mon);
  const estadoMat = mat.luz(0x35c67a);
  const verde = E.color(0x35c67a), naranjaL = E.color(0xff9d00);
  const torreta = E.pieza(cil(0.06, 0.066, 0.13, 28, 0.03), estadoMat, -0.4, Y2 + 0.17, 0.1, mon); torreta.castShadow = false; torreta.receiveShadow = false;
  pon(cil(0.05, 0.062, 0.025, 28, 0.008), M.oscuro, -0.4, Y2 + 0.245, 0.1, mon);

  // Pantalla del tablero: la medición corriendo (sin cifras) y sus botones
  const [pc, px] = lienzo(256, 112), pantTex = textura(pc);
  function pinta(avance, alerta, on) {
    px.fillStyle = '#04202f'; px.fillRect(0, 0, 256, 112);
    px.strokeStyle = 'rgba(130,180,205,.28)'; px.lineWidth = 2;
    [30, 56, 82].forEach((y) => { px.beginPath(); px.moveTo(12, y); px.lineTo(244, y); px.stroke(); });
    if (on) {
      const f = (x) => 80 - 6 * Math.sin(x / 17) - (alerta ? 52 * Math.pow(Math.max(0, (x - 120) / 124), 1.8) : 0);
      px.strokeStyle = '#8fd0ea'; px.lineWidth = 5; px.lineCap = 'round'; px.beginPath();
      for (let x = 14; x <= 14 + 228 * avance; x += 6) (x === 14 ? px.moveTo(x, 64 + 5 * Math.sin(x / 23)) : px.lineTo(x, 64 + 5 * Math.sin(x / 23))); px.stroke();
      px.strokeStyle = '#fc9f01'; px.lineWidth = 6; px.beginPath();
      for (let x = 14; x <= 14 + 228 * avance; x += 6) (x === 14 ? px.moveTo(x, f(x)) : px.lineTo(x, f(x))); px.stroke();
    }
    pantTex.needsUpdate = true;
  }
  pon(caja(0.56, 0.27, 0.03, 0.012), M.negro, -0.24, Y2 - 0.21, FO / 2 + 0.035, mon);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.22), new THREE.MeshBasicMaterial({ map: pantTex }));
  pantalla.position.set(-0.24, Y2 - 0.21, FO / 2 + 0.052); mon.add(pantalla);
  varias(cil(0.028, 0.03, 0.025, 20, 0.006), M.acero, [[0.18, Y2 - 0.16, FO / 2 + 0.04], [0.28, Y2 - 0.16, FO / 2 + 0.04]], mon, [PI2, 0, 0]);
  pon(cil(0.032, 0.034, 0.03, 20, 0.008), M.naranja, 0.18, Y2 - 0.27, FO / 2 + 0.04, mon, [PI2, 0, 0]);
  const piloto = E.pieza(cil(0.028, 0.03, 0.03, 20, 0.008), estadoMat, 0.28, Y2 - 0.27, FO / 2 + 0.04, mon, [PI2, 0, 0]); piloto.castShadow = false;
  pon(cil(0.05, 0.05, 0.03, 24, 0.006), M.oscuro, 0.46, Y2 - 0.21, FO / 2 + 0.04, mon, [PI2, 0, 0]);
  pon(caja(0.02, 0.075, 0.03, 0.006), M.acero, 0.46, Y2 - 0.21, FO / 2 + 0.065, mon);

  // Celda de extracción: vaso de vidrio, bridas de acero y tirantes
  const VX = -0.32, VZ = 0.08, VB = 0.84, VH = 0.44, VR = 0.165;
  [[VB - 0.03, 0.06], [VB + VH + 0.03, 0.06]].forEach(([y, h]) => pon(cil(VR + 0.05, VR + 0.05, h, 40, 0.012), M.acero, VX, y, VZ, mon));
  const tir = [0.5, 1.5, 2.5, 3.5].map((k) => [VX + Math.cos(k * PI2) * (VR + 0.025), VB + VH / 2, VZ + Math.sin(k * PI2) * (VR + 0.025)]);
  varias(cil(0.011, 0.011, VH + 0.16, 10, 0.003), M.oscuro, tir, mon);
  varias(cil(0.022, 0.022, 0.03, 6, 0.004), M.oscuro, tir.map((p) => [p[0], VB + VH + 0.075, p[2]]), mon);
  pon(torno([[VR, 0], [VR, VH]], 40), M.celda, VX, VB, VZ, mon);
  pon(caja(0.1, 0.05, 0.36, 0.01), M.oscuro, VX, VB - 0.09, VZ - 0.15, mon);
  const vasoMat = mat.vidrio(0xdb7a00, { opacity: 0.94, roughness: 0.3, envMapIntensity: 0.25, emissive: E.color(0xe88600), emissiveIntensity: 0.18 });
  const vaso = new THREE.Mesh(cil(VR - 0.012, VR - 0.012, VH, 40, 0.004).translate(0, VH / 2, 0), vasoMat);
  vaso.position.set(VX, VB + 0.002, VZ); vaso.renderOrder = 2; mon.add(vaso);
  // Conducto de gas y celda de medición con su haz
  const GY = 1.49, GX0 = -0.06, GX1 = 0.38;
  pon(tubo([[VX, VB + VH + 0.05, VZ], [VX, GY - 0.06, VZ], [VX + 0.03, GY - 0.01, VZ], [VX + 0.09, GY, VZ], [GX0, GY, VZ]], 0.024, 0.3), M.vidrio, 0, 0, 0, mon);
  pon(cil(0.035, 0.035, 0.05, 6, 0.006), M.laton, VX, VB + VH + 0.08, VZ, mon);
  pon(cil(0.075, 0.075, GX1 - GX0, 28, 0.002), M.vidrio, (GX0 + GX1) / 2, GY, VZ, mon, [0, 0, PI2]);
  [GX0, GX1].forEach((x) => { pon(cil(0.1, 0.1, 0.07, 32, 0.012), M.marino, x, GY, VZ, mon, [0, 0, PI2]); pon(cil(0.108, 0.108, 0.02, 32, 0.004), M.acero, x, GY, VZ, mon, [0, 0, PI2]); });
  const beamMat = mat.luz(0xff7a1a, { transparent: true, opacity: 0, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, GX1 - GX0 - 0.06, 14), beamMat);
  beam.rotation.z = PI2; beam.position.set((GX0 + GX1) / 2, GY, VZ); beam.renderOrder = 4; mon.add(beam);
  // Tarjeta electrónica al fondo y bomba de vacío
  pon(caja(0.38, 0.46, 0.02, 0.004), M.tarjeta, 0.0, 1.16, -0.285, mon);
  [[-0.08, 1.28, 0.12, 0.1], [0.1, 1.3, 0.1, 0.07], [0.12, 1.16, 0.08, 0.1], [-0.08, 1.12, 0.1, 0.05], [0.1, 1.0, 0.12, 0.05]].forEach(([x, y, w, h]) => pon(caja(w, h, 0.035, 0.006), M.negro, x, y, -0.26, mon));
  const ledMat = mat.luz(0xfc9f01, { transparent: true });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), ledMat); led.position.set(0.16, 1.08, -0.26); mon.add(led);
  const BX = 0.32, BY = 0.78, BZ = 0.1;
  pon(cil(0.11, 0.11, 0.2, 32, 0.02), M.medio, BX + 0.06, BY, BZ, mon, [0, 0, PI2]);
  pon(cil(0.12, 0.12, 0.03, 32, 0.006), M.acero, BX - 0.04, BY, BZ, mon, [0, 0, PI2]);
  pon(caja(0.09, 0.19, 0.19, 0.02), M.acero, BX - 0.1, BY, BZ, mon);
  pon(caja(0.32, 0.05, 0.22, 0.01), M.oscuro, BX, 0.65, BZ, mon);
  pon(tubo([[BX - 0.1, 0.87, BZ], [BX - 0.1, 1.05, BZ], [BX - 0.08, 1.2, BZ], [BX - 0.08, GY - 0.06, BZ]], 0.016), M.cobre, 0, 0, 0, mon);

  // ---------- Mangueras de ida y vuelta ----------
  function recorrido(pts, rad) {
    const path = new THREE.CurvePath(); let prev = pts[0].clone();
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], p = pts[i], b = pts[i + 1], rr = Math.min(rad, a.distanceTo(p) / 2, p.distanceTo(b) / 2);
      const s = p.clone().addScaledVector(p.clone().sub(a).normalize(), -rr), e = p.clone().addScaledVector(b.clone().sub(p).normalize(), rr);
      path.add(new THREE.LineCurve3(prev, s)); path.add(new THREE.QuadraticBezierCurve3(s, p.clone(), e)); prev = e;
    }
    path.add(new THREE.LineCurve3(prev, pts[pts.length - 1].clone()));
    return path;
  }
  // El aceite avanza porque la textura corre a lo largo de la manguera
  const [fc, fx] = lienzo(128, 4);
  const fg = fx.createLinearGradient(0, 0, 128, 0);
  [[0, '#d67c04'], [0.45, '#e28a08'], [0.64, '#ffc95c'], [0.7, '#ffd98a'], [0.76, '#cf7300'], [1, '#d67c04']].forEach(([p, c]) => fg.addColorStop(p, c));
  fx.fillStyle = fg; fx.fillRect(0, 0, 128, 4);
  const flujoTex = textura(fc); flujoTex.wrapS = THREE.RepeatWrapping;
  const flujoMat = new THREE.MeshStandardMaterial({ map: flujoTex, emissiveMap: flujoTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.16, roughness: 0.35, metalness: 0, envMapIntensity: 0.3, transparent: true });
  const SEG = 180, RS = 12;
  function manguera(pts) {
    const path = recorrido(pts, 0.13), largo = path.getLength();
    pon(new THREE.TubeGeometry(path, SEG, 0.068, 14, false), M.forro, 0, 0, 0);
    const geo = new THREE.TubeGeometry(path, SEG, 0.046, RS, false), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * largo / 0.42);
    geo.setDrawRange(0, 0);
    const m = new THREE.Mesh(geo, flujoMat); m.renderOrder = 1; scene.add(m);
    return { geo, total: geo.index.count };
  }
  const xV = MX + VX, zV = MZ + VZ, xR = MX + 0.0;
  const ida = manguera([V(1.78, 0.56, 0.36), V(2.16, 0.56, 0.36), V(2.16, 0.17, 0.36), V(2.16, 0.17, zV), V(xV, 0.17, zV), V(xV, VB, zV)]);
  const reg = manguera([V(xV + VR - 0.02, 1.2, zV), V(xR, 1.2, zV), V(xR, 0.36, zV), V(xR, 0.36, 0.2), V(2.2, 0.36, 0.0), V(2.2, 1.42, 0.0), V(1.78, 1.42, 0.0)]);
  // Conexiones: tuercas a la entrada del gabinete, bridas, válvulas y abrazaderas
  [xV, xR].forEach((x) => { pon(cil(0.1, 0.1, 0.06, 6, 0.01), M.acero, x, Y1 - 0.02, zV); pon(cil(0.082, 0.082, 0.1, 24, 0.01), M.laton, x, Y1 - 0.09, zV); pon(cil(0.085, 0.085, 0.04, 6, 0.008), M.acero, x, Y1 + 0.07, zV); });
  pon(cil(0.08, 0.08, 0.07, 6, 0.01), M.acero, xV + VR + 0.045, 1.2, zV, scene, [0, 0, PI2]);
  [[0.56, 0.36], [1.42, 0]].forEach(([y, z]) => {
    pon(cil(0.15, 0.15, 0.05, 32, 0.01), M.acero, 1.525, y, z, scene, [0, 0, PI2]);
    varias(cil(0.018, 0.018, 0.03, 6, 0.004), M.oscuro, [0, 1, 2, 3].map((k) => [1.56, y + Math.sin(k * PI2 + 0.78) * 0.115, z + Math.cos(k * PI2 + 0.78) * 0.115]), scene, [0, 0, PI2]);
    pon(cil(0.075, 0.075, 0.2, 24, 0.01), M.laton, 1.64, y, z, scene, [0, 0, PI2]);
    pon(cil(0.1, 0.1, 0.07, 6, 0.012), M.laton, 1.66, y, z, scene, [0, 0, PI2]);
    pon(cil(0.085, 0.085, 0.07, 6, 0.01), M.acero, 1.78, y, z, scene, [0, 0, PI2]);
    pon(cil(0.025, 0.025, 0.12, 12, 0.005), M.acero, 1.66, y + 0.13, z);
    pon(caja(0.24, 0.025, 0.05, 0.01), M.naranja, 1.74, y + 0.19, z);
  });
  // Poste que sostiene el tramo de regreso
  pon(caja(0.05, 1.3, 0.05, 0.01), M.oscuro, 2.2, 0.65, -0.12); pon(caja(0.2, 0.03, 0.2, 0.008), M.oscuro, 2.2, 0.015, -0.12);
  [0.62, 1.12].forEach((y) => pon(caja(0.17, 0.05, 0.2, 0.012), M.acero, 2.2, y, -0.03));
  [2.55, 3.0].forEach((x) => pon(caja(0.05, 0.16, 0.18, 0.012), M.acero, x, 0.12, zV));

  // Burbujas: los gases salen del aceite y pasan a la celda de medición
  const NB = 16, gasMat = mat.luz(0xffffff, { transparent: true, opacity: 0.95, depthWrite: false });
  const burbujas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 12, 10), gasMat, NB), bub = [], mi = new THREE.Matrix4();
  const cBlanca = E.color(0xfff3d6), cGas = E.color(0xff8a00), cTmp = new THREE.Color();
  burbujas.renderOrder = 5; burbujas.frustumCulled = false; mon.add(burbujas);
  for (let i = 0; i < NB; i++) {
    const a = i * 2.4, rr = 0.03 + 0.09 * ((i * 7) % 5) / 5;
    const pts = [V(VX + Math.cos(a) * rr, VB + 0.05, VZ + Math.sin(a) * rr), V(VX + Math.cos(a) * rr * 0.5, VB + VH, VZ + Math.sin(a) * rr * 0.5), V(VX, GY, VZ), V(GX0, GY, VZ), V(GX1 - 0.05, GY, VZ)];
    const lens = [0]; for (let k = 1; k < pts.length; k++) lens.push(lens[k - 1] + pts[k].distanceTo(pts[k - 1]));
    bub.push({ pts, lens, total: lens[lens.length - 1], ph: i / NB }); burbujas.setColorAt(i, cBlanca);
  }
  const bp = new THREE.Vector3();
  function lugar(b, uu) {
    const d = uu * b.total; let k = 1; while (k < b.lens.length - 1 && b.lens[k] < d) k++;
    return bp.copy(b.pts[k - 1]).lerp(b.pts[k], (d - b.lens[k - 1]) / (b.lens[k] - b.lens[k - 1]));
  }
  fundir();
  // Nada de lo que da sombra se mueve: el mapa se calcula una sola vez
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;

  // ---------- Encuadres ----------
  // Cada vista dice qué punto del mundo cae en qué pixel, y a qué escala.
  const vista = (p, sx, sy, k) => ({ k, c: p.clone().addScaledVector(der, (W / 2 - sx) / k).addScaledVector(arr, (sy - H / 2) / k) });
  const VISTAS = [vista(V(1.35, 1.3, 0.25), 364, 288, 84), vista(V(3.05, 1.2, 0.6), 304, 262, 186), vista(V(1.35, 1.3, 0.25), 268, 326, 70)];
  const foco = new THREE.Vector3(), tmp = new THREE.Vector3();
  function encuadra(t) {
    const cerca = ramp(t, 2.3, 3.4) * (1 - ramp(t, 5.0, 6.0)), lado = ramp(t, 5.0, 6.0) * (1 - ramp(t, 15.3, 16));
    const p = [Math.max(0, 1 - cerca - lado), cerca, lado], s = p[0] + p[1] + p[2];
    let k = 0; foco.set(0, 0, 0);
    VISTAS.forEach((v, i) => { k += Math.log(v.k) * p[i] / s; foco.addScaledVector(v.c, p[i] / s); });
    camera.position.copy(foco).addScaledVector(hacia, 40); camera.lookAt(foco);
    camera.zoom = Math.exp(k) / BASE; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    return cerca;
  }
  const proj = (v) => { tmp.copy(v).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; };

  // ---------- Capa HTML ----------
  function tag(text, kind, dir, ancla, icon = '') {
    const w = document.createElement('div');
    w.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;opacity:0;';
    const lineCss = { up: 'left:-0.5px;top:-34px;width:1px;height:30px;', down: 'left:-0.5px;top:4px;width:1px;height:24px;', lejos: 'left:-0.5px;top:4px;width:1px;height:34px;', right: 'left:4px;top:-0.5px;width:10px;height:1px;' }[dir];
    const labCss = { up: 'left:0;top:-34px;transform:translate(-50%,-100%);', down: 'left:0;top:28px;transform:translate(-50%,0);', lejos: 'left:0;top:38px;transform:translate(-50%,0);', right: 'left:14px;top:0;transform:translate(0,-50%);' }[dir];
    const skin = kind === 'crit'
      ? `background:${C.navy};color:#fff;border:1px solid ${C.navy};`
      : `background:rgba(255,255,255,.95);color:${C.navy};border:1px solid ${C.grey};box-shadow:0 4px 12px rgba(0,46,70,.08);`;
    const dotC = kind === 'crit' ? C.navy : C.mid;
    w.innerHTML = `<div style="position:absolute;left:-3.5px;top:-3.5px;width:7px;height:7px;border-radius:50%;background:${dotC};box-shadow:0 0 0 3px rgba(255,255,255,.9)"></div>
      <div style="position:absolute;${lineCss}background:${dotC};opacity:.6"></div>
      <div style="position:absolute;${labCss}white-space:nowrap;display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:.01em;${skin}">${kind === 'crit' ? `<span style="width:7px;height:7px;border-radius:50%;background:${C.orange}"></span>` : ''}${icon}${text}</div>`;
    overlay.appendChild(w); return { w, ancla };
  }
  const clock = `<svg width="12" height="12" viewBox="0 0 12 12" style="display:block"><circle cx="6" cy="6" r="5" fill="none" stroke="${C.mid}" stroke-width="1.3"/><path d="M6 3.2V6l2 1.3" fill="none" stroke="${C.mid}" stroke-width="1.3" stroke-linecap="round"/></svg>`;
  const antena = V(MX + 0.42, Y2 + 0.52, MZ - 0.2);
  const T = {
    crit: tag('Equipo crítico', 'crit', 'lejos', V(-0.74, 0.52, 1.35)),
    mon: tag('Monitor en línea', '', 'up', V(MX, Y2 + 0.06, MZ + 0.12)),
    toma: tag('Toma aceite', '', 'down', V(2.42, 0.15, zV + 0.05)),
    mide: tag('Mide cada hora', '', 'right', V(MX + AN / 2 + 0.01, 1.62, MZ + 0.27), clock),
  };
  const pega = (g, v) => {
    const [x, y] = proj(g.ancla);
    g.w.style.left = x.toFixed(1) + 'px'; g.w.style.top = y.toFixed(1) + 'px'; show(g.w, v);
  };

  const panel = document.createElement('div');
  panel.style.cssText = `position:absolute;right:18px;top:18px;width:284px;height:186px;box-sizing:border-box;background:rgba(255,255,255,.97);border:1px solid ${C.grey};border-radius:10px;box-shadow:0 10px 28px rgba(0,46,70,.08);opacity:0;transform-origin:100% 0;`;
  const sw = (css) => `<span style="display:block;width:12px;${css}"></span>`;
  panel.innerHTML = `
    <div data-tit style="position:absolute;left:12px;top:10px;font-size:12px;font-weight:700;color:${C.navy}">Tendencia de gases</div>
    <div data-ley style="position:absolute;right:12px;top:11px;display:flex;gap:9px;align-items:center;font-size:11px;color:${C.mid}">
      <span style="display:flex;gap:4px;align-items:center">${sw(`height:2.5px;background:${C.orange}`)}H₂</span>
      <span style="display:flex;gap:4px;align-items:center">${sw(`height:2.5px;background:linear-gradient(90deg,${C.orange} 5px,transparent 5px 8px,${C.orange} 8px);width:13px`)}C₂H₂</span>
      <span style="display:flex;gap:4px;align-items:center">${sw(`height:1.5px;background:${C.mid};opacity:.55`)}Otros</span>
    </div>
    <svg style="position:absolute;left:12px;top:36px;overflow:visible" width="260" height="120" viewBox="0 0 260 120">
      <defs>
        <clipPath id="${uid}rev"><rect x="0" y="-10" width="0" height="140"/></clipPath>
        <clipPath id="${uid}hi"><rect x="0" y="-10" width="270" height="68"/></clipPath>
      </defs>
      <rect x="0" y="58" width="252" height="46" rx="3" fill="${C.grey}" opacity=".7"/>
      <text data-nn x="4" y="52" font-size="11" fill="${C.mid}" font-family="${FONT}">Nivel normal</text>
      <line x1="0" y1="110.5" x2="252" y2="110.5" stroke="${C.grey}" stroke-width="1"/>
      <g clip-path="url(#${uid}rev)" fill="none" stroke-linecap="round">
        <path d="M0 88 C 40 85, 70 90, 110 86 S 190 84, 252 87" stroke="${C.mid}" stroke-width="1.4" opacity=".5"/>
        <path d="M0 72 C 50 70, 90 75, 140 71 S 210 73, 252 70" stroke="${C.mid}" stroke-width="1.4" opacity=".5"/>
        <path d="M0 98 C 50 97, 100 99, 150 96 S 220 97, 252 95" stroke="${C.mid}" stroke-width="1.4" opacity=".5"/>
        <path d="M140 110 C 175 108, 215 88, 252 44" stroke="${C.mid}" stroke-width="1.8" stroke-dasharray="4 3"/>
        <path d="M0 80 C 40 79, 90 81, 140 78 C 185 74, 215 55, 252 12" stroke="${C.navy}" stroke-width="2"/>
        <g clip-path="url(#${uid}hi)">
          <path d="M140 110 C 175 108, 215 88, 252 44" stroke="${C.orange}" stroke-width="2" stroke-dasharray="4 3"/>
          <path d="M0 80 C 40 79, 90 81, 140 78 C 185 74, 215 55, 252 12" stroke="${C.orange}" stroke-width="2.6"/>
        </g>
      </g>
      <circle data-dot cx="252" cy="12" r="4" fill="${C.orange}" stroke="#fff" stroke-width="1.5" opacity="0"/>
    </svg>
    <div data-sem style="position:absolute;left:12px;top:160px;font-size:11px;color:${C.mid}">Últimas 8 semanas</div>
    <div data-ppm style="position:absolute;right:76px;top:39px;padding:3px 9px;border-radius:999px;background:${C.orange};color:${C.navy};font-size:11px;font-weight:700;white-space:nowrap;opacity:0;">+40 ppm por día</div>`;
  overlay.appendChild(panel);
  const revRect = panel.querySelector(`#${uid}rev rect`), hDot = panel.querySelector('[data-dot]'), ppm = panel.querySelector('[data-ppm]');
  const [tit, ley, nn, sem] = ['tit', 'ley', 'nn', 'sem'].map((k) => panel.querySelector(`[data-${k}]`));

  const links = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  links.setAttribute('width', W); links.setAttribute('height', H);
  links.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;';
  links.innerHTML = `
    <path data-k="data" fill="none" stroke="${C.mid}" stroke-width="1.3" stroke-dasharray="3 4" opacity="0"/>
    <circle data-k="ddot" r="3" fill="${C.mid}" opacity="0"/>
    <path data-k="ai" pathLength="1" fill="none" stroke="${C.orange}" stroke-width="1.6" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <circle data-k="adot" r="3" fill="${C.orange}" opacity="0"/>`;
  overlay.insertBefore(links, panel);
  const [dataPath, dDot, aiPath, aDot] = ['data', 'ddot', 'ai', 'adot'].map((k) => links.querySelector(`[data-k=${k}]`));

  const chip = document.createElement('div');
  chip.style.cssText = 'position:absolute;right:18px;width:44px;height:44px;opacity:0;transform-origin:100% 0;';
  const pins = [15, 22, 29].map(p => `<line x1="1" y1="${p}" x2="7" y2="${p}"/><line x1="37" y1="${p}" x2="43" y2="${p}"/><line x1="${p}" y1="1" x2="${p}" y2="7"/><line x1="${p}" y1="37" x2="${p}" y2="43"/>`).join('');
  chip.innerHTML = `<div data-halo style="position:absolute;left:4px;top:4px;width:36px;height:36px;border-radius:9px;box-shadow:0 0 0 0 rgba(252,159,1,.35)"></div>
    <svg width="44" height="44" viewBox="0 0 44 44" style="position:absolute;left:0;top:0">
      <g stroke="${C.mid}" stroke-width="2" stroke-linecap="round">${pins}</g>
      <rect x="7" y="7" width="30" height="30" rx="6" fill="${C.orange}"/>
      <g stroke="${C.navy}" stroke-width="1.6"><line x1="15" y1="16" x2="29" y2="16"/><line x1="15" y1="16" x2="22" y2="29"/><line x1="29" y1="16" x2="22" y2="29"/></g>
      <g fill="${C.navy}"><circle cx="15" cy="16" r="2.8"/><circle cx="29" cy="16" r="2.8"/><circle cx="22" cy="29" r="2.8"/></g>
    </svg>`;
  overlay.appendChild(chip);
  const halo = chip.querySelector('[data-halo]');
  const texto = (css, html) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;white-space:nowrap;color:${C.navy};opacity:0;transform-origin:100% 0;${css}`; d.innerHTML = html; overlay.appendChild(d); return d; };
  const aiTxt = texto('font-size:13px;font-weight:700;', 'Algoritmos e IA');
  const patt = texto(`padding:3px 9px;border-radius:999px;background:#fff3dc;border:1px solid ${C.orange};font-size:11px;font-weight:600;`, 'Patrón: descarga interna');
  const stamp = texto(`display:flex;align-items:center;gap:6px;padding:5px 10px;border:2px solid ${C.orange};border-radius:8px;background:#fff;font-size:12px;font-weight:700;transform:rotate(-3deg);`,
    `<svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="6.2" fill="${C.orange}"/><path d="M4 7.2l2 2 4-4.2" fill="none" stroke="${C.navy}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Revisado por especialista`);

  const phone = document.createElement('div');
  phone.style.cssText = `position:absolute;right:12px;bottom:12px;width:140px;height:196px;box-sizing:border-box;padding:6px;border-radius:22px;background:${C.navy};box-shadow:0 16px 32px rgba(0,46,70,.2);opacity:0;transform-origin:100% 100%;`;
  phone.innerHTML = `<div style="position:relative;width:100%;height:100%;border-radius:17px;background:linear-gradient(180deg,#fbfcfd,#eef1f4);overflow:hidden">
    <div style="position:absolute;left:50%;top:6px;width:34px;height:5px;border-radius:3px;background:${C.navy};transform:translateX(-50%)"></div>
    <div data-notif style="position:absolute;left:6px;right:6px;top:22px;box-sizing:border-box;padding:8px 9px;background:#fff;border:1px solid ${C.grey};border-radius:11px;box-shadow:0 6px 14px rgba(0,46,70,.1);opacity:0">
      <div style="display:flex;gap:5px;align-items:center;font-size:11px;color:${C.mid}"><span style="width:10px;height:10px;border-radius:3px;background:${C.navy}"></span>DGA en línea</div>
      <div style="display:flex;margin-top:7px"><span style="background:${C.orange};color:${C.navy};font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px">Crítico</span></div>
      <div style="margin-top:6px;font-size:12px;font-weight:700;line-height:1.25;color:${C.navy}">Transformador principal</div>
      <div style="margin-top:3px;font-size:11px;line-height:1.3;color:${C.navy}">Acetileno en aumento</div>
    </div></div>`;
  overlay.appendChild(phone);
  const notif = phone.querySelector('[data-notif]'), renglones = [...notif.children];

  const show = (el, v, dy = 6) => { el.style.opacity = v.toFixed(3); el.style.translate = `0 ${(dy * (1 - v)).toFixed(2)}px`; };

  // ---------- Animación ----------
  let kR = 1, kL = 1, pB = 204, cT = 232, cX = 680, dX = 448, pintado = '';
  function update(t) {
    const calm = 1 - ramp(t, OUT_A, OUT_B);
    const cerca = encuadra(t);
    pega(T.crit, win(t, 0.3, 0.9) * (1 - Math.min(1, cerca * 6)));
    pega(T.mon, ramp(t, 0.9, 1.5) * (1 - ramp(t, 2.5, 2.9)));
    pega(T.toma, win(t, 2.9, 3.4));
    // En teléfono cede su lugar al sello del especialista
    pega(T.mide, kR > 1 ? win(t, 4.3, 4.8, 11.0, 11.4) : win(t, 4.3, 4.8));

    // Aceite: sale del tanque, llena la celda y regresa
    flujoTex.offset.x = -((t * 0.95) % 1);
    flujoMat.opacity = calm; vasoMat.opacity = 0.94 * calm;
    [[ida, ramp(t, 2.6, 3.6)], [reg, ramp(t, 4.4, 5.2)]].forEach(([p, f]) => {
      const vuelta = RS * 6; p.geo.setDrawRange(0, Math.floor(p.total * f / vuelta) * vuelta);
    });
    const nivel = ramp(t, 3.3, 4.2);
    vaso.visible = nivel > 0.01 && calm > 0.01; vaso.scale.y = Math.max(0.01, nivel * 0.88);

    // Burbujas y haz
    const bOn = ramp(t, 3.6, 4.1) * calm;
    burbujas.visible = bOn > 0.01;
    bub.forEach((b, i) => {
      const uu = (t * 0.3 + b.ph) % 1, p = lugar(b, uu);
      const orilla = uu < 0.06 ? uu / 0.06 : uu > 0.92 ? (1 - uu) / 0.08 : 1;
      const s = Math.max(0.0001, bOn * orilla * (0.8 + 0.3 * Math.sin(b.ph * 20)));
      mi.makeScale(s, s, s).setPosition(p.x, p.y, p.z); burbujas.setMatrixAt(i, mi);
      burbujas.setColorAt(i, cTmp.copy(cBlanca).lerp(cGas, ramp(p.y, VB + VH - 0.05, VB + VH + 0.1)));
    });
    burbujas.instanceMatrix.needsUpdate = true; burbujas.instanceColor.needsUpdate = true;
    beamMat.opacity = (0.55 + 0.35 * (0.5 + 0.5 * Math.sin(t * 5))) * ramp(t, 4.0, 4.5) * calm;
    ledMat.opacity = ramp(t, 4.0, 4.5) * calm * (Math.sin(t * Math.PI) > 0.6 ? 1 : 0.25);

    // Pantalla y luz de estado: verde midiendo, naranja con el patrón
    const alerta = t > 7.4 && t < OUT_B, av = Math.min(1, Math.max(0, (t - 4.0) / 1.2)) * (alerta ? Math.min(1, 0.5 + (t - 7.4) / 2.8) : 1);
    const clave = t > 4 && t < OUT_B ? `${alerta}${Math.round(av * 40)}` : '-';
    if (clave !== pintado) { pinta(av, alerta, clave !== '-'); pintado = clave; }
    const av1 = win(t, 10.7, 11.0);
    estadoMat.color.copy(verde).lerp(naranjaL, av1).multiplyScalar(1 - av1 * (0.2 + 0.2 * Math.sin(t * 6)));

    // Enlace de datos y panel
    const dl = win(t, 5.7, 6.2);
    if (dl > 0) {
      const [ax, ay] = proj(antena), P = [[ax, ay], [ax, ay - 46], [dX, pB + 52], [dX, pB]];
      dataPath.setAttribute('d', `M${P[0]} C${P[1]} ${P[2]} ${P[3]}`);
      const u = (t * 0.55) % 1, w = 1 - u, b = [w * w * w, 3 * w * w * u, 3 * w * u * u, u * u * u];
      dDot.setAttribute('cx', P.reduce((s, p, i) => s + p[0] * b[i], 0).toFixed(1)); dDot.setAttribute('cy', P.reduce((s, p, i) => s + p[1] * b[i], 0).toFixed(1));
    }
    dataPath.setAttribute('opacity', (0.7 * dl).toFixed(3)); dDot.setAttribute('opacity', dl.toFixed(3));
    show(panel, win(t, 5.8, 6.4), 8);
    revRect.setAttribute('width', (140 * ramp(t, 6.2, 7.4) + 125 * ramp(t, 7.4, 8.8)).toFixed(1));
    hDot.setAttribute('opacity', win(t, 8.6, 8.9).toFixed(3));
    hDot.setAttribute('r', (4 + 1.2 * Math.max(0, Math.sin(t * 5))).toFixed(2));
    show(ppm, win(t, 8.7, 9.2), 4);

    // Destello interno
    const flick = 0.4 + 0.6 * Math.pow(Math.max(0, Math.sin(t * 17) * Math.sin(t * 5.3 + 1)), 1.4);
    const fl = ramp(t, 7.6, 8.2) * (1 - ramp(t, 12.4, 13.4)) * flick;
    glowMat.opacity = Math.min(1, 1.25 * fl); M.tanque.emissiveIntensity = 0.008 * fl;

    // Algoritmos e IA
    show(chip, win(t, 9.5, 10.0), 6); show(aiTxt, win(t, 9.6, 10.1), 6);
    aiPath.setAttribute('stroke-dashoffset', (1 - ramp(t, 9.9, 10.6)).toFixed(3));
    aiPath.setAttribute('opacity', calm.toFixed(3));
    aDot.setAttribute('cy', (pB + (cT - pB) * ((t * 0.9) % 1)).toFixed(1));
    aDot.setAttribute('opacity', (ramp(t, 10.6, 10.9) * calm).toFixed(3));
    const pOn = win(t, 10.7, 11.2);
    show(patt, pOn, 5);
    halo.style.boxShadow = `0 0 0 ${(pOn * (4 + 3 * (0.5 + 0.5 * Math.sin(t * 4)))).toFixed(1)}px rgba(252,159,1,.22)`;
    const st = win(t, 11.4, 11.8);
    stamp.style.opacity = st.toFixed(3); stamp.style.scale = ((1.25 - 0.25 * ramp(t, 11.4, 11.8)) * kL).toFixed(3);

    // Teléfono
    const ph = win(t, 12.4, 13.0);
    phone.style.opacity = Math.min(1, ph * 1.5).toFixed(3);
    // En teléfono el sello quedaría bajo el teléfono: se desvanece al entrar y ya no vuelve.
    if (kR > 1) stamp.style.opacity = (st * (1 - ramp(t, 12.4, 12.8))).toFixed(3);
    phone.style.translate = `0 ${(40 * (1 - ph)).toFixed(1)}px`;
    const bz = t > 13.4 && t < 13.9 ? Math.sin((t - 13.4) * 60) * 2.2 * (1 - (t - 13.4) / 0.5) : 0;
    phone.style.rotate = `${bz.toFixed(2)}deg`;
    show(notif, win(t, 13.1, 13.5), -10);
  }

  // ---------- Escalado y bucle ----------
  let scale = 1, raf = 0, t0 = performance.now(), viva = true;
  function fit() {
    if (!viva) return;
    const cw = container.clientWidth, ch = container.clientHeight;
    if (!cw || !ch) { requestAnimationFrame(fit); return; }
    scale = Math.min(cw / W, ch / H);
    stage.style.transform = `translate(${(cw - W * scale) / 2}px,${(ch - H * scale) / 2}px) scale(${scale})`;
    renderer.setPixelRatio(Math.min(3, Math.max(1, (window.devicePixelRatio || 1) * scale)));
    // En teléfono la escena se reduce a menos de la mitad: los rótulos y los
    // textos de la columna derecha crecen hacia adentro para seguir legibles.
    kR = scale < 0.75 ? Math.min(2, 0.8 / scale) : 1;
    const kT = Math.min(kR, 1.6), kC = Math.min(kR, 1.2);
    Object.values(T).forEach((g) => { g.w.style.scale = kT; });
    // La columna derecha se acomoda debajo del panel, según lo que mida
    pB = 18 + 186 * kC; cT = pB + 26; cX = W - 18 - 22 * kC; dX = W - 18 - 254 * kC;
    const der0 = 18 + 52 * kC, tel = kR > 1, y1 = cT + 2 * kC;
    kL = Math.min(kR, 1.35);
    panel.style.scale = chip.style.scale = kC; aiTxt.style.scale = patt.style.scale = kL;
    // En teléfono la leyenda baja junto al eje para que quepan letras más grandes
    tit.style.fontSize = tel ? '16px' : '12px'; nn.setAttribute('font-size', tel ? 14 : 11);
    ley.style.top = tel ? '157px' : '11px'; ley.style.gap = tel ? '7px' : '9px';
    ley.style.fontSize = sem.style.fontSize = tel ? '13px' : '11px'; sem.style.top = tel ? '157px' : '160px';
    ppm.style.fontSize = tel ? '14px' : '11px';
    [12, 12, 13, 12].forEach((px, i) => { renglones[i].style.fontSize = (tel ? px : [11, 11, 12, 11][i]) + 'px'; });
    chip.style.top = cT + 'px';
    aiTxt.style.right = patt.style.right = der0 + 'px'; stamp.style.right = (tel ? 18 : der0) + 'px';
    aiTxt.style.top = y1 + 'px'; patt.style.top = (y1 + 20 * kL) + 'px'; stamp.style.top = (y1 + 51 * kL) + 'px';
    aiPath.setAttribute('d', `M${cX} ${pB} L${cX} ${cT}`); aDot.setAttribute('cx', cX);
    phone.style.scale = Math.min(kR, 1.15); phone.style.height = tel ? '174px' : '196px'; phone.style.bottom = tel ? '8px' : '12px';
    renderer.setSize(W, H, false);
    if (reduce.matches) renderStill();
  }
  const dibuja = () => renderer.render(scene, camera);
  function renderStill() { update(11.95); dibuja(); }
  function frame(now) {
    // El primer cuadro puede traer una marca de tiempo anterior a t0.
    update((Math.max(0, now - t0) / 1000) % CYCLE); dibuja();
    raf = requestAnimationFrame(frame);
  }
  function start() { cancelAnimationFrame(raf); if (reduce.matches) renderStill(); else { t0 = performance.now(); raf = requestAnimationFrame(frame); } }
  const ro = new ResizeObserver(fit); ro.observe(container);
  window.addEventListener('resize', fit);
  document.addEventListener('visibilitychange', fit);
  const onMotion = () => start();
  reduce.addEventListener ? reduce.addEventListener('change', onMotion) : reduce.addListener(onMotion);
  fit(); start();

  function cleanup() {
    viva = false; cancelAnimationFrame(raf); ro.disconnect();
    window.removeEventListener('resize', fit); document.removeEventListener('visibilitychange', fit);
    reduce.removeEventListener ? reduce.removeEventListener('change', onMotion) : reduce.removeListener(onMotion);
    E.limpiar(); renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
    stage.remove();
  }
  cleanup.seek = (t) => { cancelAnimationFrame(raf); update(t); dibuja(); };
  return cleanup;
}
