/**
 * Escena del Hero "Ver por dentro": un tren motor, cople y bomba de proceso.
 * Por fuera se ve bien; un plano de luz lo recorre y por donde pasa la carcasa
 * se vuelve transparente: estator, bobinas, rotor, rodamientos e impulsor. Uno
 * de los rodamientos de la bomba (lado cople) tiene una marca en la pista: cada
 * bola que pasa suelta un golpe que viaja al sensor y sale en la gráfica. Entra el hallazgo de
 * IDAP, se corrige, la carcasa se cierra y la vuelta empieza otra vez.
 *
 * Bucle de 16 s que cierra sin corte: cámara, giros, barrido y textos valen lo
 * mismo en t = 0 y en t = 16. t = 0 es el corte abierto a media máquina, y de
 * ahí sale la imagen fija de la portada.
 * Lo fijo se funde por acabado con color por vértice: menos de treinta llamadas
 * de dibujo. La sombra se calcula una vez.
 */
import { crearEstudio, TINTA } from './escena-estudio';

const CICLO = 16, PI = Math.PI, PI2 = PI / 2, G = PI / 180;
const ROJO = 0xef4444, VERDE = 0x10b981, AMARILLO = 0xf5c542;

// Medidas del tren (eje a lo largo de X)
const EY = 1.25, YB = 0.42;               // altura del eje y cara de arriba de la base
const XB1 = 0.44, XB2 = 1.1, BX = 1.86;   // rodamientos de la bomba y centro de la voluta
const CORTE = [26 * G, 140 * G];          // tramo que se abre: 0 = arriba, 90 = al frente
const RESTO = [CORTE[1], CORTE[0] + 2 * PI];
const BOLAS = 9, VUELTAS_EJE = 8, VUELTAS_JAULA = 3; // en un ciclo: relación 0.375, la de esta geometría
const PASO_BOLA = CICLO / (BOLAS * VUELTAS_JAULA);   // cada cuánto pasa una bola por la marca
const MARCA = 103 * G;                    // donde está el golpe en la pista: al frente, a la vista

const CSS = `
.hrx{position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,#d5e0e7 0%,#e6edf1 38%,#f3f6f8 72%,#e9eff3 100%);font-family:inherit;color:#002e46;line-height:1.25}
.hrx canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.hrx-c{position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity;pointer-events:none}
.hrx-lema{left:1.1em;top:auto;bottom:1.1em;font-size:1.42em;font-weight:700;letter-spacing:-.01em;display:flex;align-items:center;gap:.55em;background:#fff;border-radius:.65em;padding:.55em .85em;box-shadow:0 .5em 1.6em rgba(0,46,70,.16)}
.hrx-p{width:.62em;height:.62em;border-radius:50%;flex:none}
.hrx-sen{width:15.6em;background:#002e46;border-radius:.8em;padding:.6em .75em .55em;color:#fff;box-shadow:0 .7em 2em rgba(0,46,70,.28)}
.hrx-sen b{display:block;font-size:1em;font-weight:600;color:#d9e2e8;margin-bottom:.1em}
.hrx-sen svg{display:block;width:100%;height:4.3em;overflow:visible}
.hrx-hilo{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.hrx-tar{white-space:nowrap;width:21.2em;background:#fff;border-radius:.9em;overflow:hidden;box-shadow:0 .9em 2.6em rgba(0,46,70,.24)}
.hrx-cab{display:flex;align-items:center;gap:.5em;background:#002e46;color:#fff;font-weight:700;padding:.5em .85em;letter-spacing:.02em}
.hrx-cab i{width:.6em;height:.6em;border-radius:50%;background:#fc9f01}
.hrx-cue{display:flex;align-items:center;justify-content:space-between;gap:.7em;padding:.7em .85em .65em}
.hrx-cue strong{display:block;font-size:1.18em;font-weight:700}
.hrx-cue span{color:#2b5671}
.hrx-chip{position:relative;flex:none;font-weight:700;border-radius:1em;padding:.28em .75em;background:#fde4e4;color:#a51d1d}
.hrx-chip.ok{background:#d3f4e6;color:#06573d}
.hrx-pie{display:flex;align-items:center;gap:.5em;border-top:1px solid #e3eaee;padding:.55em .85em .6em;color:#2b5671}
.hrx-pie svg{width:1.35em;height:1.35em;flex:none}`;

const HTML = `
<svg class="hrx-hilo" aria-hidden="true"><path fill="none" stroke="#002e46" stroke-width="1.5"/><circle r="3.4" fill="#fff" stroke="#002e46" stroke-width="2"/></svg>
<div class="hrx-c hrx-lema"><span class="hrx-p"></span><span></span></div>
<div class="hrx-c hrx-sen"><b>Vibración</b><svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="#2b5671" stroke-width="1" d="M0 30H200" vector-effect="non-scaling-stroke"/><path class="on" stroke="#fc9f01" fill="none" stroke-width="1.7" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path class="ya" stroke="#4fd6a8" fill="none" stroke-width="1.7" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div>
<div class="hrx-c hrx-tar"><div class="hrx-cab"><i></i>IDAP</div>
<div class="hrx-cue"><div><strong>Bomba de proceso</strong><span>Rodamiento dañado</span></div><div class="hrx-chip">Hoy</div></div>
<div class="hrx-pie"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#fc9f01"/><path d="M4.4 8.3l2.4 2.4 4.8-5" fill="none" stroke="#002e46" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Revisado por un analista certificado</div></div>`;

const topa = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const k = topa((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const suave2 = (a, b, x) => { const k = topa((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
/** Aparece entre a y b y se va entre c y d. */
const ventana = (t, a, b, c, d) => suave(a, b, t) * (1 - suave(c, d, t));

// ---------- Guion ----------
const X0 = 1.36, XI = -3.35, XD = 2.95, VEL = (X0 - XI) / 2.3; // el barrido abre a velocidad pareja
const CIERRA = [10.5, 12.9];
/** Dónde va el plano de luz: a su izquierda la máquina está abierta. */
function barrido(t) {
  if (t < CIERRA[0]) return Math.min(XD, X0 + VEL * t);
  if (t < CICLO - 2.3) return XD + (XI - XD) * suave(CIERRA[0], CIERRA[1], t);
  return X0 - VEL * (CICLO - t);
}
/** 1 = marca activa, 0 = corregido. Vuelve a encender cuando el plano pasa por él. */
const danio = t => Math.max(1 - suave(8.9, 9.3, t), suave(CICLO - 0.42, CICLO - 0.12, t));
const LEMAS = [
  ['Por dentro ya hay un daño', '#ef4444', t => Math.max(1 - suave(2.3, 2.7, t), suave(15.2, 15.6, t))],
  ['Corregido antes de que falle', '#10b981', t => ventana(t, 10.6, 11, 12.7, 13)],
  ['Por fuera se ve bien', '#8fa4b2', t => ventana(t, 13.1, 13.4, 14.8, 15.1)]
];
// Cámara: giro, altura (grados), distancia y punto que mira
const CAM_A = [30, 18.5, 9.6, -0.02, 1.2, 0], CAM_B = [36, 20, 3.55, 0.6, 1.475, 0];

/**
 * @param {typeof import("three")} THREE
 * @param {HTMLElement} container  recuadro 16:9
 * @param {{ medir?: boolean }} [opciones]
 * @returns {() => void} limpieza
 */
export function montarHeroRadiografia(THREE, container, opciones) {
  const op = opciones || {};
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.createElement('div');
  raiz.className = 'hrx';
  raiz.innerHTML = `<style>${CSS}</style>${HTML}`;
  const $ = s => raiz.querySelector(s);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  raiz.insertBefore(renderer.domElement, $('.hrx-hilo'));
  container.appendChild(raiz); // después del renderer: si no hay WebGL, no queda nada montado
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(22, 16 / 9, 1, 40);
  const E = crearEstudio(THREE, renderer, scene, { mitad: 4.6, alto: 13, foco: [0.1, 0, -0.3], mapa: 1024, sombra: 0.3 });

  /* ===================== Acopio de piezas ===================== */
  // Cada cubo junta geometría ya colocada, con su color por vértice.
  const cubos = {};
  const cubo = k => cubos[k] || (cubos[k] = { p: [], n: [], c: [], i: [] });
  const cacheColor = {};
  const lineal = hex => cacheColor[hex] || (cacheColor[hex] = E.color(hex));
  const M4 = new THREE.Matrix4(), M3 = new THREE.Matrix3(), V = new THREE.Vector3(), O = new THREE.Object3D();
  /** Agrega una geometría de three al cubo k: posición y giro. */
  function pon(k, geo, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const c = cubo(k), base = c.p.length / 3, P = geo.attributes.position, N = geo.attributes.normal, col = lineal(hex);
    O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.updateMatrix(); M4.copy(O.matrix); M3.getNormalMatrix(M4);
    for (let i = 0; i < P.count; i++) {
      V.fromBufferAttribute(P, i).applyMatrix4(M4); c.p.push(V.x, V.y, V.z);
      V.fromBufferAttribute(N, i).applyMatrix3(M3).normalize(); c.n.push(V.x, V.y, V.z);
      c.c.push(col.r, col.g, col.b);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) c.i.push(base + geo.index.array[i]);
    else for (let i = 0; i < P.count; i++) c.i.push(base + i);
  }
  /**
   * Pieza de revolución alrededor de X. `perfil`: polígono cerrado [x, radio,
   * peso], por fuera de izquierda a derecha y de regreso por dentro. Opciones:
   * a0 y a1 (tramo), n (lados), y, tapa (color del corte), sale(ángulo) (cuánto
   * crece el radio) y dentro (color desde ese punto del perfil).
   */
  function giro(k, perfil, hex, o = {}) {
    const a0 = o.a0 || 0, a1 = o.a1 === undefined ? 2 * PI : o.a1, n = Math.max(3, Math.round((o.n || 64) * (a1 - a0) / (2 * PI)));
    const y0 = o.y === undefined ? EY : o.y, c = cubo(k), m = perfil.length, sale = o.sale || (() => 0);
    const norm = perfil.map((a, i) => { const b = perfil[(i + 1) % m], dx = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dx, dr) || 1; return [-dr / l, dx / l]; });
    const junta = (i, j) => { // normal suavizada si el quiebre es corto
      const a = norm[i], b = norm[j];
      if (a[0] * b[0] + a[1] * b[1] < 0.74) return a;
      const l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l];
    };
    const radio = (p, a) => p[1] + (p[2] ? p[2] * sale(a) : 0);
    for (let i = 0; i < m; i++) {
      const A = perfil[i], B = perfil[(i + 1) % m];
      if (A[1] < 1e-4 && B[1] < 1e-4) continue;
      const nA = junta(i, (i + m - 1) % m), nB = junta(i, (i + 1) % m), base = c.p.length / 3;
      const col = lineal(o.dentro && i >= o.dentro[0] ? o.dentro[1] : hex);
      for (let q = 0; q <= n; q++) {
        const a = a0 + (a1 - a0) * q / n, cs = Math.cos(a), sn = Math.sin(a);
        [[A, nA], [B, nB]].forEach(([p, w]) => { const r = radio(p, a); c.p.push(p[0], y0 + cs * r, sn * r); c.n.push(w[0], w[1] * cs, w[1] * sn); c.c.push(col.r, col.g, col.b); });
      }
      for (let q = 0; q < n; q++) { const e = base + q * 2; c.i.push(e, e + 2, e + 1, e + 1, e + 2, e + 3); }
    }
    if (o.tapa !== undefined) [[a0, -1], [a1, 1]].forEach(([a, s]) => {
      const pts = perfil.map((p, i) => {
        const u = junta(i, (i + m - 1) % m), w = junta((i + m - 1) % m, i); return new THREE.Vector2(p[0] - (u[0] + w[0]) * 0.002, radio(p, a) - (u[1] + w[1]) * 0.002);
      }), base = c.p.length / 3, col = lineal(o.tapa), cs = Math.cos(a), sn = Math.sin(a);
      pts.forEach(p => { c.p.push(p.x, y0 + cs * p.y, sn * p.y); c.n.push(0, -sn * s, cs * s); c.c.push(col.r, col.g, col.b); });
      THREE.ShapeUtils.triangulateShape(pts, []).forEach(([i, j, l]) => {
        const area = (pts[j].x - pts[i].x) * (pts[l].y - pts[i].y) - (pts[j].y - pts[i].y) * (pts[l].x - pts[i].x);
        c.i.push(base + i, ...(area * s > 0 ? [base + j, base + l] : [base + l, base + j]));
      });
    });
  }
  /** Carcasa partida: el resto queda fijo, el frente se abre con el barrido. */
  function carcasa(perfil, hex, o = {}) {
    giro('fijoP', perfil, hex, Object.assign({ a0: RESTO[0], a1: RESTO[1], tapa: 0xd3d1ca }, o, { a0: o.fin || CORTE[1] }));
    const f = Object.assign({}, o, { a0: CORTE[0], a1: o.fin || CORTE[1], tapa: undefined }), tras = 0.6 * G; // un traslape mínimo tapa la junta
    giro('abreP', perfil, hex, Object.assign({}, f, { a0: f.a0 - tras, a1: f.a1 + tras }));
    giro('fantasma', perfil.slice(0, o.piel || perfil.length), hex, f);
  }
  const enCorte = a => { const b = ((a % (2 * PI)) + 2 * PI) % (2 * PI); return b > CORTE[0] && b < CORTE[1]; };
  const { caja, cil, tubo } = E, EN_X = -PI2;
  const cilX = (k, r, l, hex, x, y = EY, z = 0, s = 32, canto) => pon(k, cil(r, r, l, s, canto), hex, x, y, z, 0, 0, EN_X);
  /** Tornillos en círculo con eje en X; se reparten entre lo fijo y lo que se abre. */
  const hexX = cil(0.034, 0.034, 0.05, 6, 0.006), hexY = cil(0.04, 0.04, 0.06, 6, 0.008), rondana = cil(0.06, 0.06, 0.014, 18, 0.003);
  const circulo = (cuantos, r, x, fase, junto) => { for (let i = 0; i < cuantos; i++) { const a = fase + i / cuantos * 2 * PI; pon(!junto && enCorte(a) ? 'abreM' : 'fijoM', hexX, 0xaab6bf, x, EY + Math.cos(a) * r, Math.sin(a) * r, 0, 0, EN_X); } };
  const ancla = (x, y, z) => { pon('fijoM', rondana, 0xaab6bf, x, y + 0.007, z); pon('fijoM', hexY, 0xc3ccd3, x, y + 0.036, z); };

  /* ===================== Base ===================== */
  const PINT = 0x1f5372, MARINO = 0x0a3a56, SOP = 0x35708f, ACERO = 0xaab5bd, OSC = 0x5d6c77, COBRE = 0xd58a50, BRONCE = 0xd9b25c, IMP = 0xc2985a, DENTRO = 0x4d6878;
  pon('fijoH', caja(5.9, 0.16, 1.86, 0.03), 0xb3bec6, -0.36, 0.08, 0);
  [-1, 1].forEach(s => {
    pon('fijoP', caja(5.6, 0.2, 0.06, 0.012), 0x4d5d69, -0.36, 0.29, s * 0.7);
    pon('fijoP', caja(5.6, 0.03, 0.22, 0.01), 0x4d5d69, -0.36, 0.175, s * 0.78);
    [-2.9, -1.9, -0.9, 0.1, 1.1, 2.1].forEach(x => ancla(x, 0.19, s * 0.82));
  });
  pon('fijoP', caja(5.66, 0.05, 1.48, 0.015), 0x5a6b77, -0.36, 0.395, 0);

  /* ===================== Motor ===================== */
  const MX = -1.75;
  carcasa([[-2.6, 0.2], [-2.6, 0.52], [-2.55, 0.63], [-2.5, 0.67], [-2.38, 0.67], [-2.35, 0.62], [-1.15, 0.62], [-1.12, 0.67], [-1.0, 0.67], [-0.96, 0.64], [-0.93, 0.56], [-0.88, 0.36], [-0.8, 0.31], [-0.8, 0.17],
    [-0.86, 0.17], [-0.86, 0.29], [-1.08, 0.29], [-1.0, 0.52], [-1.1, 0.57], [-2.4, 0.57], [-2.5, 0.52], [-2.42, 0.29], [-2.56, 0.29], [-2.56, 0.2]], PINT, { n: 80, piel: 14, dentro: [14, DENTRO] });
  // Aletas de enfriamiento
  const aleta = caja(1.16, 0.1, 0.026, 0.01);
  for (let i = 0; i < 40; i++) {
    const a = (i + 0.5) / 40 * 2 * PI;
    if (Math.cos(a) > 0.93 || Math.cos(a) < -0.86) continue;
    pon(enCorte(a) ? 'abreP' : 'fijoP', aleta, PINT, MX, EY + Math.cos(a) * 0.655, Math.sin(a) * 0.655, a);
  }
  circulo(8, 0.6, -0.93, 0.39);
  // Tapa del ventilador, con sus rejillas
  carcasa([[-3.06, 0.14], [-3.06, 0.5], [-3.01, 0.62], [-2.93, 0.67], [-2.58, 0.685], [-2.58, 0.66], [-2.92, 0.645], [-2.99, 0.6], [-3.03, 0.5], [-3.03, 0.14]], MARINO, { n: 72, dentro: [5, DENTRO] });
  // Patas
  [-0.42, 0.42].forEach(d => {
    pon('fijoP', caja(0.28, 0.4, 0.8, 0.04), PINT, MX + d, YB + 0.18, 0);
    pon('fijoP', caja(0.32, 0.07, 1.2, 0.02), PINT, MX + d, YB + 0.035, 0);
    [-0.52, 0.52].forEach(z => ancla(MX + d, YB + 0.07, z));
  });
  // Caja de conexiones con su cable y cáncamo
  pon('fijoP', caja(0.46, 0.12, 0.38, 0.02), PINT, MX - 0.12, EY + 0.66, -0.06);
  pon('fijoP', caja(0.6, 0.25, 0.52, 0.04), SOP, MX - 0.12, EY + 0.84, -0.06);
  pon('fijoP', caja(0.64, 0.05, 0.56, 0.02), SOP, MX - 0.12, EY + 0.98, -0.06);
  [-0.26, 0.26].forEach(x => [-0.22, 0.22].forEach(z => pon('fijoM', hexY, ACERO, MX - 0.12 + x, EY + 1.02, z - 0.06)));
  pon('fijoM', cil(0.07, 0.07, 0.12, 6, 0.01), BRONCE, MX - 0.47, EY + 0.84, -0.06, 0, 0, EN_X);
  pon('fijoH', tubo([[MX - 0.5, EY + 0.84, -0.06], [MX - 0.8, EY + 0.8, -0.1], [MX - 1.35, EY + 0.35, -0.3], [MX - 1.5, 0.5, -0.5], [MX - 1.5, 0.02, -0.5]], 0.04), 0x1c252c);
  pon('fijoM', new THREE.TorusGeometry(0.08, 0.024, 10, 24), ACERO, MX + 0.44, EY + 0.76, 0, 0, 0.5);

  // Estator: paquete de láminas, abierto un poco menos que la carcasa
  const S0 = 44 * G, S1 = 128 * G, X_E = [-2.28, -1.24], lam = [];
  for (let i = 0; i <= 13; i++) { const x = X_E[0] + (X_E[1] - X_E[0]) * i / 13; lam.push([x, 0.545]); if (i < 13) lam.push([x + 0.06, 0.545], [x + 0.065, 0.525], [x + 0.075, 0.525]); }
  giro('fijoM', lam.concat([[X_E[1], 0.335], [X_E[0], 0.335]]), 0x7d8b95, { a0: S1, a1: S0 + 2 * PI, n: 60, tapa: 0x8d9aa3 });
  // Bobinas: lado recto dentro de la ranura (cara del corte) y cabezas a los dos lados
  [S0, S1].forEach((a, i) => { const d = a + (i ? -0.03 : 0.03); [0.365, 0.408, 0.451, 0.494].forEach((q, j) => cilX('fijoM', 0.021, 1.14, j % 2 ? 0xc4753c : COBRE, MX - 0.01, EY + Math.cos(d) * q, Math.sin(d) * q, 10, 0.004)); });
  const lazo = a => { // vuelta de una bobina, en el sentido del eje
    const P = [[0, 0.385, 0], [0.09, 0.39, 0.06], [0.16, 0.42, 0.26], [0.16, 0.465, 0.46], [0.09, 0.495, 0.66], [0, 0.5, 0.72]];
    return new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], Math.cos(a + p[2]) * p[1], Math.sin(a + p[2]) * p[1])));
  };
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * 2 * PI;
    if (a < S1 && a + 0.72 > S0) continue; // solo donde sigue el estator
    const g = new THREE.TubeGeometry(lazo(a), 10, 0.029, 6, false);
    pon('fijoM', g, i % 3 ? COBRE : 0xc4753c, X_E[1], EY, 0);
    pon('fijoM', new THREE.TubeGeometry(lazo(-a - 0.72), 10, 0.029, 6, false), i % 3 ? COBRE : 0xc4753c, X_E[0], EY, 0, 0, PI);
  }
  [[X_E[1], 1], [X_E[0], -1]].forEach(([x, s]) => { const p = [[x, 0.4], [x, 0.49], [x + s * 0.1, 0.48], [x + s * 0.13, 0.44], [x + s * 0.1, 0.4]]; giro('fijoM', s > 0 ? p : p.slice().reverse(), 0xb5682f, { a0: S1 + 0.1, a1: S0 + 2 * PI - 0.1, tapa: COBRE, n: 40 }); });

  /* ===================== Lo que gira ===================== */
  // El eje se arma con centro en y = 0; el grupo lo sube.
  const g0 = (k, perfil, hex, o) => giro(k, perfil, hex, Object.assign({ y: 0 }, o));
  const barra = (x0, x1, r, c = 0.015) => [[x0, 0], [x0, r - c], [x0 + c, r], [x1 - c, r], [x1, r - c], [x1, 0]];
  g0('ejeM', barra(-2.95, -0.56, 0.12), ACERO, { n: 28 });
  g0('ejeM', barra(-2.3, -1.12, 0.15), ACERO, { n: 28 });
  g0('ejeM', barra(-0.05, 1.78, 0.13), ACERO, { n: 28 });
  g0('ejeM', barra(0.6, 0.96, 0.165), ACERO, { n: 28 });
  g0('ejeM', barra(-2.26, -1.26, 0.315, 0.012), 0x74828d, { n: 56 });
  [[-2.36, -2.25], [-1.27, -1.16]].forEach(([a, b]) => g0('ejeM', barra(a, b, 0.305, 0.03), 0xdfe5e9, { n: 48 }));
  for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; pon('ejeM', caja(1.0, 0.014, 0.034, 0), 0xe3e9ed, MX - 0.01, Math.cos(a) * 0.315, Math.sin(a) * 0.315, a, 0.1); }
  // Ventilador del motor
  g0('ejeP', barra(-2.9, -2.72, 0.17, 0.02), 0x2b5671, { n: 28 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; pon('ejeP', caja(0.17, 0.4, 0.03, 0.01), 0x3d6c89, -2.81, Math.cos(a) * 0.36, Math.sin(a) * 0.36, a); }
  // Cople: mazas, bridas, elemento flexible y tornillos
  [[-0.72, -0.5], [-0.12, 0.1]].forEach(([a, b]) => g0('ejeM', barra(a, b, 0.19, 0.02), 0xaeb9c1, { n: 36 }));
  [[-0.52, -0.44], [-0.18, -0.1]].forEach(([a, b]) => g0('ejeM', barra(a, b, 0.29, 0.015), ACERO, { n: 44 }));
  g0('ejeP', [[-0.44, 0], [-0.44, 0.24], [-0.38, 0.265], [-0.24, 0.265], [-0.18, 0.24], [-0.18, 0]], 0x2a3a45, { n: 40 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; [-0.545, -0.075].forEach(x => pon('ejeM', hexX, 0x7d8b95, x, Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0, 0, EN_X)); }

  // Impulsor: disco, cubo y álabes curvados hacia atrás
  g0('ejeM', [[BX - 0.1, 0.13], [BX - 0.1, 0.5], [BX - 0.08, 0.52], [BX - 0.055, 0.52], [BX - 0.04, 0.4], [BX + 0.0, 0.24], [BX + 0.1, 0.17], [BX + 0.17, 0.1], [BX + 0.2, 0], [BX - 0.1, 0]], IMP, { n: 60 });
  for (let v = 0; v < 6; v++) {
    const N = 12, pos = [], nor = [], idx = [];
    const cara = (f) => { // tira de la raíz a la punta
      const base = pos.length / 3; for (let q = 0; q <= N; q++) f(q / N).forEach(([p, n]) => { pos.push(...p); nor.push(...n); });
      for (let q = 0; q < N; q++) { const e = base + q * 2; idx.push(e, e + 1, e + 2, e + 1, e + 3, e + 2, e, e + 2, e + 1, e + 1, e + 2, e + 3); }
    };
    const pt = u => { const r = 0.17 + 0.35 * u, a = v / 6 * 2 * PI - 1.15 * Math.pow(u + 1e-3, 0.85); return [Math.cos(a) * r, Math.sin(a) * r]; };
    const en = u => { const p = pt(u), q = pt(u + 0.01), dy = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dy, dz); return { p, n: [0, -dz / l, dy / l], alto: 0.17 - 0.09 * u }; };
    [-1, 1].forEach(s => cara(u => { const e = en(u), h = 0.018 * s, y = e.p[0] + e.n[1] * h, z = e.p[1] + e.n[2] * h, n = e.n.map(q => q * s); return [[[BX - 0.08, y, z], n], [[BX + e.alto - 0.02, y, z], n]]; }));
    cara(u => { const e = en(u); return [-1, 1].map(s => [[BX + e.alto - 0.02, e.p[0] + e.n[1] * 0.018 * s, e.p[1] + e.n[2] * 0.018 * s], [1, 0, 0]]); });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    pon('ejeM', g, 0xd0a868);
  }

  /* ===================== Rodamientos ===================== */
  /** Rodamiento rígido de bolas en x, a escala k. `anillo`: cubo del anillo de afuera; al frente es translúcido. */
  function rodamiento(x, k, anillo, hex, fino) {
    const w = 0.085 * k, R = 0.285 * k, b = 0.072 * k;
    const pista = ext => [-1, -0.5, 0, 0.5, 1].map(q => { const u = q * 0.78, h = Math.sqrt(1 - u * u) * b * 1.03; return [x + (ext ? -u : u) * b, ext ? R + h : R - h]; });
    const FUERA = [[x - w, 0.345 * k], [x - w, 0.408 * k], [x - w + 0.012, 0.419 * k], [x + w - 0.012, 0.419 * k], [x + w, 0.408 * k], [x + w, 0.345 * k]];
    // Anillo de afuera: se recorre por fuera y regresa por la pista
    giro(anillo, [...FUERA, ...pista(true)], hex, { n: fino ? 90 : 54, y: fino ? 0 : EY, a0: 140 * G, a1: 422 * G, tapa: fino ? 0xffd9d6 : 0xd6f5ea });
    giro(fino ? 'aroR' : 'aroV', FUERA, hex, { n: 80, a0: 62 * G, a1: 140 * G });
    g0('ejeM', [[x - w, 0.13 * k], [x - w, 0.225 * k], ...pista(false), [x + w, 0.225 * k], [x + w, 0.13 * k]], 0x8f9ca6, { n: fino ? 60 : 40 });
    const bola = new THREE.SphereGeometry(b, fino ? 24 : 14, fino ? 16 : 10);
    for (let i = 0; i < BOLAS; i++) { const a = i / BOLAS * 2 * PI; pon('jaula', bola, 0xd4dbe0, x, Math.cos(a) * R, Math.sin(a) * R); }
    // Jaula de latón: dos aros y un travesaño entre cada par de bolas
    [-1, 1].forEach(q => { const c = x + q * (b + 0.004), h = 0.008; g0('jaula', [[c - h, R - 0.022 * k], [c - h, R + 0.02 * k], [c + h, R + 0.02 * k], [c + h, R - 0.022 * k]], BRONCE, { n: fino ? 72 : 48 }); });
    for (let i = 0; i < BOLAS; i++) { const a = (i + 0.5) / BOLAS * 2 * PI; pon('jaula', caja(b * 2, 0.04 * k, 0.034 * k, 0), BRONCE, x, Math.cos(a) * R, Math.sin(a) * R, a); }
  }
  const VERDE_M = 0x14b583;
  rodamiento(XB1, 1, 'estrella', 0xffffff, true);
  rodamiento(XB2, 1, 'fijoM', VERDE_M, false);
  rodamiento(-0.97, 0.68, 'fijoM', VERDE_M, false);
  rodamiento(-2.49, 0.68, 'fijoM', VERDE_M, false);

  /* ===================== Cople: guarda ===================== */
  for (let i = 0; i < 3; i++) for (let q = 0; q < 2; q++) { // tres aros, partidos por el corte
    const [a0, a1] = q ? CORTE : [250 * G, 386 * G], x = -0.72 + i * 0.42;
    giro(q ? 'abreP' : 'fijoP', [[x - 0.022, 0.4], [x - 0.022, 0.43], [x + 0.022, 0.43], [x + 0.022, 0.4]], TINTA.naranja, { a0, a1: q ? 110 * G : a1, n: 60, tapa: TINTA.naranja });
  }
  for (let i = 0; i <= 13; i++) { const a = (-110 + i * 220 / 13) * G; pon(enCorte(a) ? 'abreP' : 'fijoP', caja(0.88, 0.016, 0.016, 0), TINTA.naranja, -0.3, EY + Math.cos(a) * 0.415, Math.sin(a) * 0.415, a); }
  [-0.72, 0.12].forEach(x => [-1, 1].forEach(s => { const q = s > 0 ? 'abreP' : 'fijoP'; pon(q, caja(0.05, EY - YB - 0.12, 0.03, 0.006), TINTA.naranja, x, (EY + YB - 0.14) / 2, s * 0.4); pon(q, caja(0.12, 0.03, 0.14, 0.008), TINTA.naranja, x, YB + 0.015, s * 0.44); }));

  /* ===================== Bomba: soporte de rodamientos ===================== */
  carcasa([[0.26, 0.2], [0.26, 0.36], [0.3, 0.46], [0.33, 0.51], [0.55, 0.51], [0.6, 0.455], [0.94, 0.455], [0.99, 0.51], [1.21, 0.51], [1.25, 0.47], [1.32, 0.47], [1.5, 0.62], [1.59, 0.62], [1.59, 0.32],
    [1.52, 0.32], [1.5, 0.55], [1.34, 0.42], [1.26, 0.36], [1.24, 0.2], [1.2, 0.2], [1.2, 0.425], [1.0, 0.425], [0.95, 0.37], [0.6, 0.37], [0.54, 0.425], [0.34, 0.425], [0.31, 0.2]], SOP, { n: 72, fin: 155 * G, piel: 14, dentro: [14, DENTRO] });
  circulo(6, 0.285, 0.25, 0.2);
  pon('fijoP', caja(0.36, 0.5, 0.34, 0.04), SOP, 0.77, YB + 0.24, 0);
  pon('fijoP', caja(0.44, 0.07, 1.0, 0.02), SOP, 0.77, YB + 0.035, 0);
  [-0.42, 0.42].forEach(z => ancla(0.77, YB + 0.07, z));
  pon('fijoM', cil(0.035, 0.035, 0.12, 14), BRONCE, 0.8, EY + 0.5, 0);
  // Sello mecánico
  giro('fijoM', [[1.4, 0.15], [1.4, 0.24], [1.46, 0.24], [1.46, 0.29], [1.52, 0.29], [1.52, 0.15]], 0x9aa7b0, { n: 40 });

  /* ===================== Bomba: voluta, succión y descarga ===================== */
  const sale = a => { const u = (((a - 12 * G) % (2 * PI)) + 2 * PI) % (2 * PI) / (2 * PI); return 0.2 * u; };
  /** Media sección redonda de la voluta: semieje a lo ancho, radio del costado y de la cresta. */
  const arco = (w, r0, r1, n) => Array.from({ length: n + 1 }, (_, i) => { const q = PI * i / n, h = Math.pow(Math.sin(q), 0.6), e = Math.cos(q); return [BX - w * Math.sign(e) * Math.pow(Math.abs(e), 0.62), r0 + (r1 - r0) * h, 0.35 + 0.65 * h]; });
  const VOL = [[BX - 0.27, 0.3], ...arco(0.27, 0.5, 0.735, 14), [BX + 0.27, 0.4], [BX + 0.31, 0.32], [BX + 0.39, 0.26], [BX + 0.62, 0.235], [BX + 0.62, 0.18]];
  carcasa([...VOL, [BX + 0.36, 0.18], [BX + 0.24, 0.24], [BX + 0.2, 0.34], ...arco(0.2, 0.44, 0.655, 14).reverse(), [BX - 0.2, 0.3]], PINT, { n: 96, sale, piel: VOL.length, dentro: [VOL.length, DENTRO] });
  // Junta atornillada con el soporte y costillas de la succión
  carcasa([[BX - 0.345, 0.3], [BX - 0.345, 0.7], [BX - 0.335, 0.71], [BX - 0.28, 0.71], [BX - 0.27, 0.7], [BX - 0.27, 0.3]], PINT, { n: 84 });
  circulo(12, 0.665, BX - 0.36, 0.13);
  const cost = new THREE.Shape([[0, 0], [0.3, 0], [0.3, 0.02], [0, 0.27]].map(p => new THREE.Vector2(p[0], p[1]))), costG = new THREE.ExtrudeGeometry(cost, { depth: 0.04, bevelEnabled: false });
  costG.translate(0, 0, -0.02);
  [0, 60, 120, 180, 240, 300].forEach(g => pon(enCorte(g * G) ? 'abreP' : 'fijoP', costG, PINT, BX + 0.255, EY + Math.cos(g * G) * 0.23, Math.sin(g * G) * 0.23, g * G));
  pon('fijoP', caja(0.34, 0.24, 0.7, 0.03), PINT, BX, YB + 0.1, 0);
  pon('fijoP', caja(0.4, 0.06, 1.1, 0.02), PINT, BX, YB + 0.03, 0);
  [-0.48, 0.48].forEach(z => ancla(BX, YB + 0.06, z));
  // Succión: brida contra brida y tubería que sale del cuadro
  const TUB = 0x93a6b3, SX = BX + 0.62;
  cilX('fijoP', 0.37, 0.075, PINT, SX, EY, 0, 48, 0.012);
  cilX('fijoP', 0.37, 0.075, TUB, SX + 0.085, EY, 0, 48, 0.012);
  circulo(8, 0.29, SX + 0.135, 0.39, true); circulo(8, 0.29, SX - 0.05, 0.39, true);
  cilX('tubo', 0.2, 4, TUB, SX + 2.1, EY, 0, 36, 0.002);
  // Descarga: sale por arriba, al centro, y la tubería se va hacia atrás
  const DZ = 0, DY = EY + 1.15;
  pon('fijoP', cil(0.19, 0.26, 0.46, 40, 0.004), PINT, BX, DY - 0.23, DZ);
  pon('fijoP', cil(0.36, 0.36, 0.075, 48, 0.012), PINT, BX, DY, DZ);
  pon('fijoP', cil(0.36, 0.36, 0.075, 48, 0.012), TUB, BX, DY + 0.085, DZ);
  for (let i = 0; i < 8; i++) { const a = 0.39 + i / 8 * 2 * PI; pon('fijoM', hexY, ACERO, BX + Math.cos(a) * 0.285, DY + 0.15, DZ + Math.sin(a) * 0.285); }
  pon('tubo', cil(0.19, 0.19, 0.16, 36, 0.002), TUB, BX, DY + 0.18, DZ);
  pon('tubo', new THREE.TorusGeometry(0.36, 0.19, 18, 22, PI2), TUB, BX, DY + 0.24, DZ - 0.36, 0, -PI2, 0);
  pon('tubo', cil(0.19, 0.19, 5, 36, 0.002), TUB, BX, DY + 0.6, DZ - 2.84, PI2);

  /* ===================== Sensores de vibración ===================== */
  function sensor(x, y, tapa) {
    const k = 0.76, va = (c, r0, r1, h, n, canto, hex, alto) => pon(c, cil(r0 * k, r1 * k, h * k, n, canto), hex, x, y + alto * k, 0);
    va('fijoM', 0.12, 0.135, 0.06, 28, 0.008, ACERO, 0.02); va('fijoM', 0.1, 0.1, 0.05, 6, 0.006, OSC, 0.065);
    va('fijoP', 0.115, 0.115, 0.19, 36, 0.012, TINTA.naranja, 0.185); va('fijoH', 0.1, 0.1, 0.02, 32, 0.002, 0x11191e, 0.285);
    const hex = tapa === 'fijoP' ? 0xdfe5e8 : 0xffffff, domo = new THREE.SphereGeometry(0.115 * k, 36, 12, 0, 2 * PI, 0, PI2);
    va(tapa, 0.115, 0.115, 0.06, 36, 0, hex, 0.323);
    domo.scale(1, 0.72, 1); domo.computeVertexNormals(); pon(tapa, domo, hex, x, y + 0.353 * k, 0);
  }
  sensor(XB1, EY + 0.505, 'tapa');
  sensor(-1.06, EY + 0.665, 'fijoP');

  /* ===================== Otros equipos, apenas insinuados ===================== */
  const LEJ = 0xbfcdd7, LEJ2 = 0xb0c1cc, pines = [], ESC = 0.62;
  const lejos = (x, z, estado, alto, arma) => { arma((g, hex, a, b, c, rx, ry, rz) => { g.scale(ESC, ESC, ESC); pon('lejos', g, hex, x + a * ESC, b * ESC, z + c * ESC, rx, ry, rz); }); pines.push([x, alto * ESC, z, estado]); };
  lejos(-3.45, -4.6, VERDE, 2.95, p => { // compresor: tanque horizontal con motor encima
    p(cil(0.55, 0.55, 2.6, 28, 0.2), LEJ, 0, 0.9, 0, 0, 0, EN_X); [-0.8, 0.8].forEach(d => p(caja(0.16, 0.5, 0.9, 0.03), LEJ2, d, 0.25, 0));
    p(cil(0.34, 0.34, 0.9, 24, 0.05), LEJ2, -0.5, 1.8, 0, 0, 0, EN_X); p(caja(0.7, 0.8, 0.7, 0.08), LEJ, 0.6, 1.8, 0);
  });
  lejos(-0.95, -4.9, AMARILLO, 3.5, p => { // ventilador de extracción
    p(cil(0.95, 0.95, 0.7, 36, 0.08), LEJ, 0, 1.35, 0, PI2); p(caja(0.8, 1.5, 0.66, 0.04), LEJ, 0.55, 2.0, 0); p(cil(0.42, 0.42, 0.3, 28, 0.03), LEJ2, 0, 1.35, 0.45, PI2);
    p(caja(2.1, 0.5, 0.9, 0.04), LEJ2, 0, 0.25, 0);
  });
  lejos(-6.2, -4.4, VERDE, 2.7, p => { // otra bomba con su motor
    p(caja(2.8, 0.3, 1.1, 0.03), LEJ2, 0, 0.15, 0); p(cil(0.5, 0.5, 1.2, 28, 0.06), LEJ, -0.6, 0.95, 0, 0, 0, EN_X); p(cil(0.62, 0.62, 0.45, 28, 0.1), LEJ, 0.8, 0.95, 0, 0, 0, EN_X); p(cil(0.2, 0.2, 1.2, 20, 0.02), LEJ2, 0.8, 1.7, -0.3);
    p(caja(0.4, 0.3, 0.4, 0.04), LEJ2, -0.6, 1.55, 0);
  });

  /* ===================== Materiales con barrido ===================== */
  const uS = { value: 0 }, uL = { value: 1 };
  const uN = { value: E.color(0xffa817) };
  /** Línea de luz sobre la superficie que toca el plano; `abre`: lo ya barrido no se dibuja. */
  function barre(m, abre) {
    m.onBeforeCompile = s => {
      s.uniforms.uS = uS; s.uniforms.uL = uL; s.uniforms.uN = uN;
      s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vBar;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vBar = (modelMatrix * vec4(transformed, 1.0)).x;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vBar; uniform float uS, uL; uniform vec3 uN;\nvoid main() {' + (abre ? '\n if (vBar < uS) discard;' : ''))
        .replace('#include <tonemapping_fragment>', 'float dB = abs(vBar - uS); gl_FragColor.rgb = mix(gl_FragColor.rgb, uN, uL * (smoothstep(0.022, 0.010, dB) + 0.30 * smoothstep(0.20, 0.0, dB)));');
    };
    m.customProgramCacheKey = () => 'hrx' + (abre ? 1 : 0);
    return m;
  }
  const VC = { vertexColors: true }, DOS = { vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.BackSide };
  const metal = () => E.material(0xffffff, 0.3, 0.85, { vertexColors: true, envMapIntensity: 0.86 });
  const matP = barre(E.mat.pintura(0xffffff, DOS)), matM = barre(metal()), matH = barre(E.mat.mate(0xffffff, VC));
  const matPA = barre(E.mat.pintura(0xffffff, DOS), true), matMA = barre(metal(), true);
  const matEst = barre(E.material(VERDE, 0.36, 0.15, { envMapIntensity: 0.5 })), matTapa = E.mat.plastico(VERDE, { envMapIntensity: 0.45 });
  /** Lo que se vuelve transparente: tenue de frente y marcado en el filo. */
  const cristal = (a, b, base, filo) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uS, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) }, uK: { value: new THREE.Vector2(base, filo) } },
    vertexShader: 'varying vec3 vN, vP; varying float vX; void main(){ vec4 w = modelMatrix * vec4(position,1.); vX = w.x; vec4 m = viewMatrix * w; vP = -m.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'uniform float uS; uniform vec3 uA, uB; uniform vec2 uK; varying vec3 vN, vP; varying float vX; void main(){ if (vX > uS) discard; float f = 1. - abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(mix(uA, uB, f), uK.x + uK.y * pow(f, 2.4)); }'
  });
  const matFan = cristal(0xcce3f0, 0x4d809e, 0.07, 0.6), matAroR = cristal(ROJO, 0xb91c1c, 0.3, 0.6), matAroV = cristal(VERDE, 0x067a55, 0.3, 0.6);

  const tren = new THREE.Group(), eje = new THREE.Group(), jaula = new THREE.Group();
  eje.position.y = jaula.position.y = EY;
  scene.add(tren, eje, jaula);
  function malla(k, mt, padre, sombra = true) {
    const c = cubos[k], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(c.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.n, 3));
    if (mt.vertexColors) g.setAttribute('color', new THREE.Float32BufferAttribute(c.c, 3));
    g.setIndex(c.i); delete cubos[k];
    const m = E.pieza(g, mt, 0, 0, 0, padre); m.castShadow = sombra;
    return m;
  }
  malla('fijoP', matP, tren); malla('fijoM', matM, tren); malla('fijoH', matH, tren); malla('tubo', matP, tren, false);
  malla('abreP', matPA, tren, false); malla('abreM', matMA, tren, false);
  malla('ejeM', matM, eje); malla('ejeP', matP, eje); malla('jaula', matM, jaula);
  const estrella = malla('estrella', matEst, tren); estrella.position.y = EY;
  malla('tapa', matTapa, tren);
  const fantasma = malla('fantasma', matFan, tren, false); fantasma.receiveShadow = false; fantasma.renderOrder = 4;
  [['aroR', matAroR], ['aroV', matAroV]].forEach(([k, mt]) => { const m = malla(k, mt, tren, false); m.receiveShadow = false; m.renderOrder = 3; });
  const fondo = malla('lejos', E.mat.mate(0xffffff, VC), scene, false); fondo.receiveShadow = false;

  // Piso: sombra real, apoyo y franja de seguridad
  const plano = (w, d, mt, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mt); m.rotation.x = -PI2; m.position.set(x, y, z); scene.add(m); return m; };
  plano(30, 16, new THREE.ShadowMaterial({ opacity: 0.2 }), 0, 0, 0).receiveShadow = true;
  E.apoyo(6.3, 2.2, -0.36, 0, 0.5);
  [[-3.45, -4.6, 1.9, 0.8], [-0.95, -4.9, 1.5, 0.8], [-6.2, -4.4, 1.9, 0.9]].forEach(([x, z, w, d]) => E.apoyo(w, d, x, z, 0.16));
  plano(30, 0.09, E.mat.luz(TINTA.naranja, { transparent: true, opacity: 0.75 }), 0, 0.005, 1.75);

  // Puntos de condición de los equipos vecinos
  const pinMat = E.mat.luz(0xffffff, { vertexColors: true });
  const pinesM = pines.map(([x, y, z, hex]) => {
    cubo('pin'); pon('pin', new THREE.PlaneGeometry(0.018, 0.34), 0x8fa4b2, 0, -0.25, -0.004); pon('pin', new THREE.CircleGeometry(0.135, 28), 0xffffff); pon('pin', new THREE.CircleGeometry(0.09, 28), hex, 0, 0, 0.004);
    const m = malla('pin', pinMat, scene, false); m.position.set(x, y, z); m.receiveShadow = false; return m;
  });

  // La marca: un desprendimiento de contorno irregular en la pista de afuera
  const enMarca = (a, r, x = XB1) => new THREE.Vector3(x, EY + Math.cos(a) * r, Math.sin(a) * r);
  const matMarca = E.mat.luz(ROJO, { side: THREE.DoubleSide }), gMarca = new THREE.BufferGeometry(), pM = [];
  const borde = [1, 0.86, 1.04, 0.84, 1, 1.06, 0.84, 0.98, 0.88, 1.05, 0.85, 0.96].map((q, i, l) => { const a = i / l.length * 2 * PI; return enMarca(MARCA + Math.sin(a) * q * 0.19, 0.366, XB1 + Math.cos(a) * q * 0.058); });
  borde.forEach((p, i) => pM.push(enMarca(MARCA, 0.369), p, borde[(i + 1) % borde.length]));
  gMarca.setFromPoints(pM);
  const marca = new THREE.Mesh(gMarca, matMarca); marca.renderOrder = 2; tren.add(marca);
  const ondas = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), E.mat.luz(ROJO, { transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 6; m.position.copy(enMarca(MARCA, 0.37)); scene.add(m); return m; });
  // El golpe viaja por el alojamiento hasta el sensor
  const uV = { value: 0 }, uO = { value: 0 }, ruta = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14, a = (MARCA - 0.16) * (1 - u); ruta.push(enMarca(a, 0.4 + 0.145 * suave(0, 0.3, u))); }
  const viaje = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ruta), 80, 0.007, 8, false), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms: { uV, uO },
    vertexShader: 'uniform float uV; varying float vG; void main(){ float d = uV - uv.x; vG = step(uV, 1.8) * (d > 0. ? exp(-d * 7.) : smoothstep(-.05, 0., d)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * .013 * vG, 1.); }',
    fragmentShader: 'uniform float uO; varying float vG; void main(){ gl_FragColor = vec4(.99, .62 + .12 * vG, .004, uO * max(.45, vG)); }'
  }));
  viaje.renderOrder = 7; scene.add(viaje);

  // El plano de luz
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.15), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uL },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform float uL; varying vec2 vU; void main(){ vec2 d = min(vU, 1. - vU) * vec2(2.3, 2.15); float b = min(d.x, d.y); float a = .09 + .10 * smoothstep(.35, 0., b) + .77 * smoothstep(.020, .010, b); gl_FragColor = vec4(.99, .63, .05, a * uL); }'
  }));
  hoja.rotation.y = PI2; hoja.position.y = YB + 0.02 + 2.15 / 2; hoja.renderOrder = 5; scene.add(hoja);

  /* ===================== Textos encima ===================== */
  const lema = $('.hrx-lema'), lemaP = $('.hrx-p'), lemaT = lema.lastElementChild, sen = $('.hrx-sen'), onda = $('.on'), calma = $('.ya'), tar = $('.hrx-tar'), chip = $('.hrx-chip');
  const hilo = $('.hrx-hilo'), hiloL = hilo.querySelector('path'), hiloP = hilo.querySelector('circle');
  let W = 680, H = 383, lemaVa = -1;
  const ver = (el, o) => { el.style.opacity = o.toFixed(3); el.style.visibility = o < 0.004 ? 'hidden' : 'visible'; };

  /** Señal en el instante T: un golpe que se apaga por cada bola que pasa por la marca. */
  function senal(T) {
    let v = 2.2 * Math.sin(T * 9.4) + 1.3 * Math.sin(T * 23.1 + 1);
    const k = Math.floor(T / PASO_BOLA);
    for (let i = k; i > k - 2; i--) { const d = T - i * PASO_BOLA, amp = danio(topa(i * PASO_BOLA, 0, 15)); v += amp * 27 * (i % 3 === 0 ? 1 : 0.84) * Math.exp(-d * 9) * Math.sin(d * 62 + 0.9); }
    return v;
  }

  /* ===================== Un cuadro ===================== */
  const tRojo = new THREE.Color(ROJO), tFilo = new THREE.Color(0xb91c1c), cRojo = E.color(ROJO), cVerde = E.color(VERDE), cBlanco = E.color(0xf4f6f8), cHueco = E.color(0x4a0a0e), cGolpe = E.color(0xffb020), cam = CAM_A.slice(), mira = new THREE.Vector3(), tmp = new THREE.Vector3();
  function dibujar(t) {
    const s = barrido(t), k = danio(t), giroEje = t / CICLO * 2 * PI;
    uS.value = s; uL.value = topa((s + 3.25) / 0.2) * topa((2.75 - s) / 0.2);
    hoja.position.x = s; hoja.visible = uL.value > 0.01;
    eje.rotation.x = giroEje * VUELTAS_EJE; jaula.rotation.x = giroEje * VUELTAS_JAULA + MARCA % (2 * PI / BOLAS);

    // Cámara: se acerca al rodamiento y regresa; un vaivén lento que cierra con el ciclo
    const c = suave2(1.0, 3.9, t) * (1 - suave2(9.7, 12.7, t));
    for (let i = 0; i < 6; i++) cam[i] = CAM_A[i] + (CAM_B[i] - CAM_A[i]) * c;
    const az = (cam[0] + 2.2 * Math.sin(giroEje)) * G, el = (cam[1] + 0.8 * Math.sin(giroEje * 2)) * G;
    mira.set(cam[3], cam[4], cam[5]);
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(cam[2]).add(mira);
    camera.lookAt(mira); camera.updateMatrixWorld();
    pinesM.forEach(p => p.quaternion.copy(camera.quaternion));

    // Rodamiento: con cada bola que pasa por la marca, un golpe
    const f = (t % PASO_BOLA) / PASO_BOLA, golpe = Math.exp(-f * 5) * k;
    matEst.color.copy(cVerde).lerp(cRojo, k).lerp(cBlanco, 2.4 * k * (1 - k)); // cruza por claro, no por café
    matEst.emissive.copy(cRojo); matEst.emissiveIntensity = k * (0.12 + 0.4 * golpe);
    matTapa.color.copy(matEst.color); matTapa.emissive.copy(cRojo); matTapa.emissiveIntensity = k * (0.1 + 0.45 * golpe);
    marca.visible = k > 0.02 && s > XB1; matMarca.color.copy(cHueco).lerp(cGolpe, golpe).lerp(matEst.color, 1 - k);
    matAroR.uniforms.uA.value.setHex(VERDE).lerp(tRojo, k); matAroR.uniforms.uB.value.setHex(0x067a55).lerp(tFilo, k);
    const cerca = s > XB1 ? k : 0;
    ondas.forEach((m, i) => { const q = topa((f - i * 0.16) / 0.7); m.visible = cerca > 0.02 && q > 0 && q < 1; m.quaternion.copy(camera.quaternion); m.scale.setScalar(0.07 + q * 0.13); m.material.opacity = (1 - q) * 0.9 * cerca; });
    uV.value = f * 2.6; uO.value = cerca * c; viaje.visible = uO.value > 0.01;

    /* Textos */
    const lv = LEMAS.map(l => l[2](t)), cual = lv[0] > 0.002 ? 0 : lv[1] > 0.002 ? 1 : 2;
    if (cual !== lemaVa) { lemaVa = cual; lemaT.textContent = LEMAS[cual][0]; lemaP.style.background = LEMAS[cual][1]; }
    ver(lema, lv[cual]);

    const oS = ventana(t, 3.1, 3.6, 10.1, 10.5);
    ver(sen, oS); hilo.style.opacity = oS.toFixed(3);
    if (oS > 0.004) {
      const em = parseFloat(raiz.style.fontSize), aw = (W < 560 ? 12.4 : 15.6) * em, x = W * 0.045, y = H * 0.075 + (1 - oS) * 8;
      sen.style.width = aw.toFixed(1) + 'px'; sen.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      tmp.set(XB1 - 0.075, EY + 0.505 + 0.25, 0.03).project(camera);
      const px = (tmp.x + 1) / 2 * W, py = (1 - tmp.y) / 2 * H, my = topa(py, y + 0.9 * em, y + 5.6 * em);
      hiloL.setAttribute('d', `M${(x + aw).toFixed(1)} ${my.toFixed(1)}H${px.toFixed(1)}${Math.abs(my - py) > 1 ? 'V' + py.toFixed(1) : ''}`);
      hiloP.setAttribute('cx', px.toFixed(1)); hiloP.setAttribute('cy', py.toFixed(1));
      let d = '', d2 = ''; const N = 150, VENT = 2.6, VIAJE = 0.21; // naranja con el daño, verde ya corregido
      for (let i = 0; i <= N; i++) {
        const T = t - VENT * (1 - i / N), p = `${(i / N * 200).toFixed(1)} ${(30 - senal(T - VIAJE)).toFixed(1)}`;
        if (T <= 9.3) d += (d ? 'L' : 'M') + p; if (T >= 9.28) d2 += (d2 ? 'L' : 'M') + p;
      }
      onda.setAttribute('d', d); calma.setAttribute('d', d2);
    }
    const oT = ventana(t, 5.2, 5.7, 10.1, 10.5);
    ver(tar, oT);
    if (oT > 0.004) {
      tar.style.transform = `translate(${(W - tar.offsetWidth - W * 0.03).toFixed(1)}px,${(H * 0.055 + (1 - suave(5.2, 5.8, t)) * 14).toFixed(1)}px)`;
      const listo = k < 0.5; if (chip.classList.contains('ok') !== listo) { chip.classList.toggle('ok', listo); chip.textContent = listo ? 'Corregido' : 'Hoy'; }
    }
    renderer.render(scene, camera);
  }

  /* ===================== Tamaño, pausa y reloj ===================== */
  const FIJO = 7.84;
  let acumulado = 0, antes = null, raf = 0, enVista = true, vivo = true;
  function medir() {
    W = Math.max(1, container.clientWidth); H = Math.max(1, container.clientHeight || Math.round(W * 9 / 16));
    raiz.style.fontSize = topa(W / 680 * 11.2, 10.6, 12.6).toFixed(2) + 'px';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  const pintar = () => dibujar(quieto ? FIJO : acumulado % CICLO);
  function paso(ahora) {
    raf = requestAnimationFrame(paso);
    if (antes !== null) acumulado += Math.max(0, ahora - antes) / 1000;
    antes = ahora; pintar();
  }
  /** Corre solo si está en pantalla y la pestaña al frente; al volver sigue donde iba. */
  function revisar() {
    const corre = vivo && !quieto && enVista && !document.hidden;
    if (corre && !raf) { antes = null; raf = requestAnimationFrame(paso); }
    if (!corre && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  medir();
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; // nada de lo que gira cambia su silueta
  camera.position.set(4, 4, 8); renderer.compile(scene, camera);
  pintar();

  const obsTam = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (container.clientWidth && container.clientWidth !== W) { medir(); pintar(); } }) : null;
  if (obsTam) obsTam.observe(container);
  const obsVista = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => { enVista = es[es.length - 1].isIntersecting; revisar(); }, { rootMargin: '60px' }) : null;
  if (obsVista) obsVista.observe(container);
  document.addEventListener('visibilitychange', revisar);
  revisar();
  if (op.medir) window.__info = () => ({ llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles });

  return () => {
    vivo = false; cancelAnimationFrame(raf); raf = 0;
    if (obsTam) obsTam.disconnect();
    if (obsVista) obsVista.disconnect();
    document.removeEventListener('visibilitychange', revisar);
    if (op.medir) delete window.__info;
    E.limpiar();
    renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
    raiz.remove();
  };
}
