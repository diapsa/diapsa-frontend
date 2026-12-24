/**
 * Lógica de la escena "del sensor a tu teléfono" de sensores de vibración:
 * un tren motor, cople y bomba de proceso con tres sensores inalámbricos que
 * mandan su lectura a la estación base; la estación la envía a la
 * plataforma, donde la tendencia sale de su banda normal; un analista la
 * revisa y el aviso llega al teléfono. Bucle de doce segundos.
 *
 * La historia, los tiempos y los textos vienen del diseño hecho en Claude
 * Diseño (docs/designs/sensores-vibracion-escena.html). El equipo se modeló
 * de nuevo con el estudio compartido (lib/escena-estudio.js), para que se
 * vea de la misma familia que las demás escenas de monitoreo continuo.
 *
 * Three.js llega por parámetro; los paneles se insertan dentro del cuadro
 * que da el componente y todo se busca ahí, no en `document`; los textos se
 * pueden sobrescribir; y la función devuelve una limpieza completa.
 */
import { crearEstudio } from './escena-estudio';

const MARCADO = `  <div class="escenario" id="escenario">
    <div class="capa" id="capa">
      <div class="ancla rotulo" id="rotuloLectura"></div>

      <div class="ancla panel" id="plataforma">
        <div class="cab">
          <div><div class="tit" id="pTitulo"></div><div class="sub" id="pSub"></div></div>
          <span class="pill" id="pPill"></span>
        </div>
        <div class="grafica" id="grafica">
          <svg viewBox="0 0 230 96" width="230" height="96" aria-hidden="true">
            <rect id="banda" x="0" y="0" width="230" height="0" rx="3" fill="#ffffff" fill-opacity="0.12"></rect>
            <polyline id="lineaNormal" fill="none" stroke="#d9e2e8" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" points=""></polyline>
            <polyline id="lineaCambio" fill="none" stroke="#fc9f01" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" points=""></polyline>
            <circle id="cabeza" r="3.2" fill="#d9e2e8" cx="-20" cy="-20"></circle>
          </svg>
          <div class="banda-txt" id="bandaTxt"></div>
          <div class="cambio" id="cambioTxt"></div>
        </div>
        <div class="pie"><span id="pieIni"></span><span id="pieFin"></span></div>
      </div>

      <div class="ancla panel" id="analista">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <circle cx="9" cy="9" r="9" fill="#2b5671"></circle>
          <circle cx="9" cy="7" r="2.8" fill="#d9e2e8"></circle>
          <path d="M3.8 14.6c.9-2.4 2.9-3.6 5.2-3.6s4.3 1.2 5.2 3.6" fill="#d9e2e8"></path>
        </svg>
        <span class="txt" id="aTexto"></span>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="8" fill="#fc9f01"></circle>
          <path id="palomita" d="M4.4 8.3l2.4 2.4 4.8-5" fill="none" stroke="#002e46" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="12" stroke-dashoffset="12"></path>
        </svg>
      </div>

      <div class="ancla" id="telefono" style="width:134px;height:226px;box-sizing:border-box;padding:6px;border-radius:21px;background:#002e46;box-shadow:0 16px 34px rgba(0,46,70,.26),inset 0 0 0 1px rgba(255,255,255,.16)">
        <div style="position:relative;height:100%;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#fbfcfd,#dfe7ec)">
          <div style="position:absolute;left:50%;top:6px;width:36px;height:8px;margin-left:-18px;border-radius:5px;background:#002e46"></div>
          <div class="panel" id="aviso" style="position:absolute;left:6px;top:24px;border-radius:11px">
            <div class="cab"><span class="tit" id="nApp"></span><span class="tit" id="nHora"></span></div>
            <div class="t1" id="nT1"></div>
            <div class="t2" id="nT2"></div>
            <span class="pill on" id="nPill"></span>
            <div class="t3" id="nT3"></div>
          </div>
          <div style="position:absolute;left:50%;bottom:6px;width:42px;height:3px;margin-left:-21px;border-radius:2px;background:#8fa4b2"></div>
        </div>
      </div>
    </div>
    <div class="fundido" id="fundido"></div>
  </div>`;

/**
 * @param {typeof import("three")} THREE
 * @param {HTMLElement} cuadro  marco 4:3 que da el componente (clase .escsen)
 * @param {Record<string, string>} [textos]  textos que sustituyen a los del diseño
 * @returns {() => void} limpieza
 */
export function montarEscenaSensores(THREE, cuadro, textos) {
  /* =====================================================================
     CONSTANTES — tiempos (segundos), colores y textos
     ===================================================================== */
  const CICLO = 12;                    // bucle completo
  const T = {
    lecturaFin: 3,                     // 0–3 s: pulsos de los sensores
    envioFin: 6,                       // 3–6 s: estación base → plataforma
    cambioFin: 8,                      // 6–8 s: la tendencia sale de la banda
    analistaFin: 10,                   // 8–10 s: revisión del analista
    fundidoIni: 11.55,                 // 10–12 s: aviso en teléfono y fundido
    final: 11.3                        // cuadro fijo con prefers-reduced-motion
  };
  const VEL_EJE = 1.4;                 // rad/s, giro lento del eje
  const INCLINACION_MAX = 2;           // grados, inclinación con el cursor

  const COLOR = { marino: 0x002e46, medio: 0x2b5671, naranja: 0xfc9f01 };

  const TEXTO_BASE = {
    lectura: 'Lectura cada 10 min',
    panelTitulo: 'Bomba de proceso',
    panelSub: 'Rodamiento lado acoplamiento',
    estadoNormal: 'Normal',
    estadoAlerta: 'Precaución',
    banda: 'Comportamiento normal',
    cambio: 'Cambio de tendencia',
    pieIni: 'Hace 30 días',
    pieFin: 'Hoy',
    analista: 'Revisado por especialista Cat. III',
    avisoApp: 'Aviso',
    avisoHora: 'ahora',
    aviso1: 'Bomba de proceso',
    aviso2: 'rodamiento lado acoplamiento',
    aviso3: 'Precaución',
    aviso4: 'Programar cambio en la siguiente ventana'
  };

  const TEXTO = { ...TEXTO_BASE, ...(textos ?? {}) };

  /* ---------- Textos al DOM ---------- */
  cuadro.innerHTML = MARCADO;
  const $ = id => cuadro.querySelector('#' + id);
  $('rotuloLectura').textContent = TEXTO.lectura;
  $('pTitulo').textContent = TEXTO.panelTitulo;
  $('pSub').textContent = TEXTO.panelSub;
  $('bandaTxt').textContent = TEXTO.banda;
  $('cambioTxt').textContent = TEXTO.cambio;
  $('pieIni').textContent = TEXTO.pieIni;
  $('pieFin').textContent = TEXTO.pieFin;
  $('aTexto').textContent = TEXTO.analista;
  $('nApp').textContent = TEXTO.avisoApp;
  $('nHora').textContent = TEXTO.avisoHora;
  $('nT1').textContent = TEXTO.aviso1;
  $('nT2').textContent = TEXTO.aviso2;
  $('nPill').textContent = TEXTO.aviso3;
  $('nT3').textContent = TEXTO.aviso4;

  /* ---------- Utilidades ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const W = 720, H = 540, PX = 94;     // píxeles por unidad de la escena

  /* ---------- Render, escena, cámara ---------- */
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const escenario = $('escenario');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);
  escenario.insertBefore(renderer.domElement, escenario.firstChild);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-W / PX / 2, W / PX / 2, H / PX / 2, -H / PX / 2, 0.1, 100);
  const CAM_BASE = new THREE.Vector3(3.2, 3.7, 5.4).multiplyScalar(4); // desde el punto que mira
  const MIRA = new THREE.Vector3(1.1, 1.68, 0);
  camera.position.copy(CAM_BASE).add(MIRA);
  camera.lookAt(MIRA);
  camera.updateMatrixWorld();

  // Ejes de pantalla de la cámara base, para anclar los paneles por píxel
  const EJE_DER = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const EJE_ARRIBA = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const plano = (sx, sy) => MIRA.clone().addScaledVector(EJE_DER, (sx - W / 2) / PX).addScaledVector(EJE_ARRIBA, (H / 2 - sy) / PX);

  /* ---------- Estudio y materiales ---------- */
  const E = crearEstudio(THREE, renderer, scene, { mitad: 5.2, alto: 13, foco: [0.4, 0, -0.3] });
  const { mat, caja, cil, torno, tubo, pieza: pon } = E;
  const PI2 = Math.PI / 2, EN_X = [0, 0, -PI2], EN_Z = [PI2, 0, 0];
  const acero = mat.acero(), aceroOsc = mat.aceroOscuro(), hule = mat.hule(), laton = mat.laton();
  const marino = mat.pintura(0x0a3a56), medio = mat.pintura(COLOR.medio), gris = mat.pintura(0xb4c1cb), tuberia = mat.pintura(0xa3b4c0), blanco = mat.pintura(0xf1f4f6);
  const naranjaP = mat.pintura(COLOR.naranja), concreto = mat.mate(0xaebac2), negroP = mat.plastico(0x11191e);
  const plano_ = (hex, op = 1) => mat.luz(hex, { transparent: true, opacity: op, depthWrite: false });

  /** Piezas iguales con giro propio, en una sola llamada: [x, y, z, rx, ry, rz]. */
  function varias(geo, mt, lista, padre) {
    const im = E.repetir(geo, mt, lista, padre), o = new THREE.Object3D();
    lista.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    return im;
  }
  /** Círculo de n puntos con eje en X (tornillería de tapas y bridas). */
  const circuloX = (n, r, x, y, z = 0, fase = 0) => Array.from({ length: n }, (_, i) => { const a = fase + i / n * Math.PI * 2; return [x, y + Math.cos(a) * r, z + Math.sin(a) * r, 0, 0, -PI2]; });
  const circuloY = (n, r, x, y, z, fase = 0) => Array.from({ length: n }, (_, i) => { const a = fase + i / n * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; });

  /* =====================================================================
     TREN MOTOR, COPLE Y BOMBA SOBRE SU BASE (eje a lo largo de X)
     ===================================================================== */
  E.losa(7.3, 4.7, 0.35, -0.42, 0xc2c5c7);
  const tren = new THREE.Group(); tren.name = 'tren_motor_bomba'; scene.add(tren);
  const EJE_Y = 1.17, YB = 0.4;        // altura del eje y cara superior de la base
  const tornillos = [], tuercas = [];  // con eje en X y con eje vertical

  // Franja de seguridad pintada en el piso
  const franja = mat.mate(COLOR.naranja);
  [[6.5, 0.07, 0.24, 1.42], [0.07, 3.6, 3.455, -0.345]].forEach(([w, d, x, z]) => { pon(new THREE.PlaneGeometry(w, d), franja, x, 0.006, z, scene, [-PI2, 0, 0]).castShadow = false; });

  // Cimiento y base de acero anclada
  E.apoyo(5.0, 1.75, -0.17, 0, 0.42);
  pon(caja(4.9, 0.14, 1.66, 0.03), concreto, -0.17, 0.07, 0, tren);
  [-0.6, 0.6].forEach(z => {
    pon(caja(4.6, 0.2, 0.05, 0.01), aceroOsc, -0.17, 0.26, z * 0.93, tren);
    pon(caja(4.6, 0.03, 0.24, 0.01), aceroOsc, -0.17, 0.155, z * 1.08, tren);
    [-2.2, -1.1, 0, 1.1, 1.85].forEach(x => { tuercas.push([x, 0.2, z * 1.17]); });
  });
  varias(caja(0.03, 0.18, 0.13, 0.006), aceroOsc, [-1.65, -0.55, 0.55, 1.5].reduce((l, x) => l.concat([[x, 0.26, 0.63], [x, 0.26, -0.63]]), []), tren);
  pon(caja(4.66, 0.05, 1.28, 0.015), aceroOsc, -0.17, 0.375, 0, tren);

  // Motor: carcasa con aletas, tapas atornilladas, ventilador y patas
  const MX = -1.36;
  pon(cil(0.46, 0.46, 1.26, 56, 0.02), medio, MX, EJE_Y, 0, tren, EN_X);
  varias(caja(1.18, 0.1, 0.026, 0.01), medio, Array.from({ length: 30 }, (_, i) => i / 30 * Math.PI * 2 + 0.05)
    .filter(a => Math.cos(a) < 0.93 && Math.cos(a) > -0.8)
    .map(a => [MX, EJE_Y + Math.cos(a) * 0.49, Math.sin(a) * 0.49, a, 0, 0]), tren);
  [-0.67, 0.67].forEach(d => pon(cil(0.55, 0.55, 0.13, 56, 0.03), medio, MX + d, EJE_Y, 0, tren, EN_X));
  pon(torno([[0, 0], [0.5, 0], [0.5, 0.03], [0.4, 0.09], [0.24, 0.11], [0.22, 0.17], [0, 0.17]], 48), medio, MX + 0.73, EJE_Y, 0, tren, EN_X);
  pon(torno([[0, 0], [0.4, 0], [0.5, 0.08], [0.52, 0.3], [0, 0.3]], 48), marino, MX - 1.02, EJE_Y, 0, tren, EN_X);
  tornillos.push(...circuloX(8, 0.455, MX + 0.77, EJE_Y, 0, 0.39));
  [-0.45, 0.45].forEach(d => {
    pon(caja(0.26, 0.42, 0.84, 0.04), medio, MX + d, YB + 0.21, 0, tren);
    pon(caja(0.3, 0.07, 1.14, 0.02), medio, MX + d, YB + 0.035, 0, tren);
    [-0.49, 0.49].forEach(z => tuercas.push([MX + d, YB + 0.09, z]));
  });
  // Caja de conexiones con su cable, cáncamo y placa de datos
  pon(caja(0.42, 0.1, 0.38, 0.02), medio, MX - 0.16, EJE_Y + 0.52, 0, tren);
  pon(caja(0.54, 0.24, 0.5, 0.04), gris, MX - 0.16, EJE_Y + 0.67, 0, tren);
  pon(caja(0.58, 0.05, 0.54, 0.02), gris, MX - 0.16, EJE_Y + 0.81, 0, tren);
  [-0.23, 0.23].forEach(x => [-0.21, 0.21].forEach(z => tuercas.push([MX - 0.16 + x, EJE_Y + 0.845, z])));
  pon(cil(0.075, 0.075, 0.1, 6, 0.01), laton, MX - 0.28, EJE_Y + 0.66, 0.29, tren, EN_Z);
  pon(tubo([[MX - 0.28, EJE_Y + 0.66, 0.32], [MX - 0.31, EJE_Y + 0.6, 0.55], [MX - 0.42, EJE_Y + 0.2, 0.78], [MX - 0.55, 0.75, 1.0], [MX - 0.58, 0.4, 1.06], [MX - 0.58, 0.1, 1.06]], 0.036), hule, 0, 0, 0, tren);
  pon(cil(0.06, 0.06, 0.22, 20, 0.01), acero, MX - 0.58, 0.11, 1.06, tren);
  pon(cil(0.13, 0.13, 0.03, 28, 0.008), aceroOsc, MX - 0.58, 0.015, 1.06, tren);
  pon(new THREE.TorusGeometry(0.075, 0.022, 10, 24), acero, MX + 0.38, EJE_Y + 0.55, 0, tren, [0, 0.6, 0]);
  const placa = new THREE.Group(); placa.position.set(MX + 0.16, EJE_Y + 0.08, 0.545); placa.rotation.x = -0.08; tren.add(placa);
  pon(caja(0.42, 0.25, 0.02, 0.008), acero, 0, 0, 0, placa);
  [[0.3, 0.075], [0.34, 0.025], [0.34, -0.02], [0.2, -0.065]].forEach(([w, y]) => pon(caja(w, 0.016, 0.006, 0), marino, (w - 0.34) / 2, y, 0.012, placa));

  // Flecha y cople: giran
  const eje = new THREE.Group(); eje.name = 'eje_giratorio'; eje.position.set(0, EJE_Y, 0);
  const enEje = (geo, mt, x) => pon(geo, mt, x, 0, 0, eje, EN_X);
  enEje(cil(0.075, 0.075, 1.0, 24, 0.01), acero, -0.05);
  [-0.21, 0.13].forEach((x, i) => {
    enEje(cil(0.13, 0.13, 0.17, 32, 0.015), acero, x + (i ? 0.09 : -0.09));
    enEje(cil(0.235, 0.235, 0.07, 40, 0.012), acero, x);
  });
  enEje(cil(0.19, 0.19, 0.26, 32, 0.03), marino, -0.04);
  varias(cil(0.03, 0.03, 0.42, 6, 0.006), naranjaP, circuloX(6, 0.185, -0.04, 0), eje);
  pon(caja(0.16, 0.03, 0.05, 0.006), blanco, -0.3, 0.13, 0, eje);
  pon(caja(0.16, 0.03, 0.05, 0.006), blanco, 0.22, 0.13, 0, eje);

  // Guarda del cople: costados de lámina y malla arriba, para ver girar el eje
  const GX0 = -0.34, GX1 = 0.26, GR = 0.36;
  [GR, -GR].forEach(z => {
    pon(caja(GX1 - GX0 + 0.06, EJE_Y - YB - 0.12, 0.03, 0.008), medio, (GX0 + GX1) / 2, (EJE_Y + YB - 0.12) / 2, z, tren);
    pon(caja(GX1 - GX0 + 0.06, 0.03, 0.14, 0.008), medio, (GX0 + GX1) / 2, YB + 0.015, z * 1.18, tren);
  });
  varias(new THREE.TorusGeometry(GR, 0.02, 8, 28, Math.PI), naranjaP, [GX0, (GX0 + GX1) / 2, GX1].map(x => [x, EJE_Y, 0, 0, PI2, 0]), tren);
  varias(caja(GX1 - GX0, 0.014, 0.014, 0), naranjaP, Array.from({ length: 8 }, (_, i) => (i / 7) * Math.PI)
    .map(a => [(GX0 + GX1) / 2, EJE_Y + Math.sin(a) * GR, Math.cos(a) * GR, 0, 0, 0]), tren);
  varias(caja(0.035, 0.13, 0.02, 0), naranjaP, [GX0, GX1].reduce((l, x) => l.concat([[x, EJE_Y - 0.06, GR], [x, EJE_Y - 0.06, -GR]]), []), tren);

  // Soporte de rodamientos de la bomba, con mirilla de aceite y respiradero
  const RX = 0.36;
  pon(torno([[0, 0], [0.19, 0], [0.2, 0.05], [0.31, 0.06], [0.34, 0.09], [0.34, 0.25], [0.31, 0.28], [0.25, 0.32], [0.25, 0.6], [0.31, 0.64], [0.34, 0.67], [0.34, 0.83], [0.31, 0.86], [0.22, 0.88], [0, 0.88]], 48), gris, RX, EJE_Y, 0, tren, EN_X);
  tornillos.push(...circuloX(6, 0.27, RX + 0.05, EJE_Y, 0, 0.5));
  pon(caja(0.34, 0.5, 0.3, 0.04), gris, RX + 0.46, YB + 0.3, 0, tren);
  pon(caja(0.42, 0.07, 0.86, 0.02), gris, RX + 0.46, YB + 0.035, 0, tren);
  [-0.35, 0.35].forEach(z => tuercas.push([RX + 0.46, YB + 0.09, z]));
  pon(cil(0.075, 0.075, 0.05, 28, 0.01), laton, RX + 0.46, EJE_Y - 0.05, 0.26, tren, EN_Z);
  pon(cil(0.052, 0.052, 0.02, 28, 0.004), mat.porcelana(0xe0a13a), RX + 0.46, EJE_Y - 0.05, 0.287, tren, EN_Z);
  pon(cil(0.035, 0.035, 0.09, 16), laton, RX + 0.46, EJE_Y + 0.28, 0, tren);

  // Voluta: espiral que crece hasta la descarga, con canto redondo
  const BX = 1.66;
  const espiral = [];
  for (let i = 0; i <= 60; i++) { const g = (42 + 318 * i / 60) * Math.PI / 180, r = 0.52 + 0.2 * i / 60; espiral.push([Math.cos(g) * r, Math.sin(g) * r]); }
  for (let i = 1; i <= 4; i++) espiral.push([0.72, i * 0.235]);
  for (let i = 0; i <= 3; i++) espiral.push([0.39, 0.94 - i * 0.18]);
  function cuerpoRedondeado(contorno, ancho, r) {
    const n = contorno.length, pos = [], nor = [], idx = [], sec = [];
    const normales = contorno.map((_, i) => {
      const a = contorno[(i + n - 1) % n], b = contorno[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    });
    for (let k = 0; k <= 7; k++) { const f = -PI2 + k / 7 * PI2; sec.push([f, -ancho / 2 + r]); }
    for (let k = 0; k <= 7; k++) { const f = k / 7 * PI2; sec.push([f, ancho / 2 - r]); }
    const punto = (i, f) => { const d = r * (Math.cos(f) - 1); return [contorno[i][0] + normales[i][0] * d, contorno[i][1] + normales[i][1] * d]; };
    sec.forEach(([f, z]) => contorno.forEach((_, i) => {
      const p = punto(i, f), c = Math.cos(f), s = Math.sin(f);
      pos.push(p[0], p[1], z + r * s); nor.push(normales[i][0] * c, normales[i][1] * c, s);
    }));
    for (let k = 0; k < sec.length - 1; k++) for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = k * n + i, b = k * n + j; idx.push(a, b, a + n, b, b + n, a + n);
    }
    [-1, 1].forEach(lado => {
      const base = pos.length / 3, cara = contorno.map((_, i) => new THREE.Vector2(...punto(i, PI2)));
      cara.forEach(p => { pos.push(p.x, p.y, lado * ancho / 2); nor.push(0, 0, lado); });
      THREE.ShapeUtils.triangulateShape(cara, []).forEach(t => idx.push(base + t[0], base + t[lado > 0 ? 1 : 2], base + t[lado > 0 ? 2 : 1]));
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  }
  pon(torno([[0.24, 0], [0.3, 0.02], [0.44, 0.16], [0.5, 0.17], [0.5, 0.24], [0, 0.24]], 48), marino, RX + 0.86, EJE_Y, 0, tren, EN_X);
  pon(cuerpoRedondeado(espiral, 0.44, 0.13), marino, BX, EJE_Y, 0, tren, [0, PI2, 0]);
  pon(caja(0.3, 0.3, 0.6, 0.03), marino, BX, YB + 0.15, 0, tren);
  pon(caja(0.36, 0.06, 0.96, 0.02), marino, BX, YB + 0.03, 0, tren);
  [-0.42, 0.42].forEach(z => tuercas.push([BX, YB + 0.08, z]));
  // Tapa de succión atornillada
  pon(torno([[0, 0], [0.44, 0], [0.44, 0.05], [0.42, 0.07], [0.32, 0.08], [0.23, 0.16], [0.21, 0.32], [0, 0.32]], 48), marino, BX + 0.21, EJE_Y, 0, tren, EN_X);
  tornillos.push(...circuloX(10, 0.385, BX + 0.295, EJE_Y));

  // Tubería: succión que baja al piso y descarga que sube y vuelve atrás
  const TR = 0.17, brida = cil(0.32, 0.32, 0.06, 44, 0.012), SX = BX + 0.55;
  [SX, SX + 0.068].forEach(x => pon(brida, x < SX + 0.03 ? marino : tuberia, x, EJE_Y, 0, tren, EN_X));
  tornillos.push(...circuloX(8, 0.25, SX + 0.115, EJE_Y, 0, 0.39), ...circuloX(8, 0.25, SX - 0.045, EJE_Y, 0, 0.39));
  const tubo_ = (l, x, y, z, giro) => pon(cil(TR, TR, l, 32, 0.002), tuberia, x, y, z, tren, giro);
  const codo = new THREE.TorusGeometry(0.34, TR, 20, 24, PI2);
  tubo_(0.22, SX + 0.2, EJE_Y, 0, EN_X);
  pon(codo, tuberia, SX + 0.31, EJE_Y - 0.34, 0, tren);
  const VX = SX + 0.65;
  tubo_(EJE_Y - 0.34, VX, (EJE_Y - 0.34) / 2, 0);
  pon(cil(0.32, 0.32, 0.06, 44, 0.012), tuberia, VX, 0.03, 0, tren); E.apoyo(0.66, 0.66, VX, 0, 0.35);
  tuercas.push(...circuloY(8, 0.25, VX, 0.08, 0, 0.39));
  const DZ = -0.555, DY = EJE_Y + 0.95;
  pon(brida, marino, BX, DY, DZ, tren); pon(brida, tuberia, BX, DY + 0.068, DZ, tren);
  tuercas.push(...circuloY(8, 0.25, BX, DY + 0.115, DZ, 0.39));
  tubo_(0.18, BX, DY + 0.18, DZ);
  pon(codo, tuberia, BX, DY + 0.27, DZ - 0.34, tren, [0, -PI2, 0]);
  tubo_(0.62, BX, DY + 0.61, DZ - 0.65, EN_Z);
  pon(codo, tuberia, BX, DY + 0.27, DZ - 0.96, tren, [0, PI2, 0]);
  const PZ = DZ - 1.3;
  tubo_(DY + 0.27, BX, (DY + 0.27) / 2, PZ);
  pon(cil(0.32, 0.32, 0.06, 44, 0.012), tuberia, BX, 0.03, PZ, tren); E.apoyo(0.66, 0.66, BX, PZ, 0.35);
  tuercas.push(...circuloY(8, 0.25, BX, 0.08, PZ, 0.39));
  // Manómetro en la descarga
  pon(cil(0.022, 0.022, 0.2, 12, 0.004), laton, BX, EJE_Y + 0.76, -0.31, tren, EN_Z);
  pon(cil(0.022, 0.022, 0.16, 12, 0.004), laton, BX, EJE_Y + 0.83, -0.22, tren);
  const mano = new THREE.Group(); mano.position.set(BX, EJE_Y + 0.99, -0.2); mano.rotation.y = 0.5; tren.add(mano);
  pon(cil(0.12, 0.12, 0.07, 32, 0.012), acero, 0, 0, 0, mano, EN_Z);
  pon(cil(0.1, 0.1, 0.01, 32, 0.002), blanco, 0, 0, 0.036, mano, EN_Z);
  pon(caja(0.012, 0.085, 0.006, 0), negroP, 0.02, 0.025, 0.044, mano, [0, 0, -0.7]);

  varias(cil(0.032, 0.032, 0.045, 6, 0.006), acero, tornillos, tren);
  E.repetir(cil(0.036, 0.036, 0.06, 6, 0.008), acero, tuercas, tren);
  E.repetir(cil(0.055, 0.055, 0.014, 20, 0.003), acero, tuercas.map(p => [p[0], p[1] - 0.026, p[2]]), tren);

  /* ---------- Sensores inalámbricos ---------- */
  // Dos en los rodamientos de la bomba y uno en el motor, lado acoplamiento
  const SENSORES_POS = [[MX + 0.67, EJE_Y + 0.54, 0], [RX + 0.17, EJE_Y + 0.33, 0], [RX + 0.75, EJE_Y + 0.33, 0]];
  const SENSOR_ALERTA = 1;             // bomba, lado acoplamiento: el que cambia
  // Tapas algo por debajo del blanco: con la luz del estudio se quemaban y
  // perdían la forma contra el piso.
  const TAPA = 0xc6cbcf, matAlerta = mat.plastico(TAPA), tapaS = mat.plastico(TAPA), cuerpoS = mat.plastico(COLOR.naranja);
  const ALTO_S = 0.44;
  const sensores = SENSORES_POS.map((p, i) => {
    const g = new THREE.Group(); g.name = 'sensor_' + (i + 1); g.position.set(...p); tren.add(g);
    pon(cil(0.115, 0.13, 0.05, 28, 0.01), acero, 0, 0.02, 0, g);
    pon(cil(0.1, 0.1, 0.05, 6, 0.008), aceroOsc, 0, 0.065, 0, g);
    pon(cil(0.112, 0.112, 0.18, 36, 0.016), cuerpoS, 0, 0.18, 0, g);
    pon(cil(0.1, 0.1, 0.02, 36, 0.002), negroP, 0, 0.275, 0, g);
    pon(torno([[0, 0], [0.112, 0], [0.112, 0.06], [0.1, 0.1], [0.07, 0.135], [0.03, 0.15], [0, 0.152]], 36), i === SENSOR_ALERTA ? matAlerta : tapaS, 0, 0.283, 0, g);
    return g;
  });

  /* =====================================================================
     ESTACIÓN BASE SOBRE POSTE
     ===================================================================== */
  const estacion = new THREE.Group(); estacion.name = 'estacion_base'; estacion.position.set(-0.55, 0, -1.8); scene.add(estacion);
  E.apoyo(0.6, 0.6, 0, 0, 0.32, estacion);
  pon(cil(0.27, 0.3, 0.06, 36, 0.015), aceroOsc, 0, 0.03, 0, estacion);
  E.repetir(cil(0.034, 0.034, 0.05, 6, 0.006), acero, circuloY(4, 0.2, 0, 0.08, 0, 0.78), estacion);
  pon(cil(0.055, 0.055, 2.6, 24, 0.01), acero, 0, 1.33, 0, estacion);
  const gabinete = new THREE.Group(); gabinete.name = 'gabinete'; gabinete.position.set(0, 2.36, 0.16); gabinete.rotation.y = 0.32; estacion.add(gabinete);
  [-0.16, 0.16].forEach(y => pon(caja(0.2, 0.06, 0.2, 0.015), aceroOsc, 0, y, -0.14, gabinete));
  pon(caja(0.74, 0.56, 0.22, 0.05), blanco, 0, 0, 0, gabinete);
  pon(caja(0.66, 0.48, 0.03, 0.012), gris, 0, 0, 0.11, gabinete);
  pon(caja(0.66, 0.09, 0.034, 0.01), naranjaP, 0, -0.17, 0.112, gabinete);
  pon(caja(0.8, 0.03, 0.3, 0.01), blanco, 0, 0.3, 0.02, gabinete);
  E.repetir(caja(0.26, 0.018, 0.012, 0), aceroOsc, [0, 1, 2, 3].map(i => [-0.15, 0.13 - i * 0.05, 0.128]), gabinete);
  const matLed = mat.luz(0x5d6c77), geoLed = new THREE.SphereGeometry(0.03, 16, 12);
  [0, 1].forEach(i => { pon(geoLed, i ? mat.luz(0x3ddc84) : matLed, 0.13 + i * 0.11, 0.1, 0.13, gabinete).castShadow = false; });
  const ANT_Y = 0.9;
  [-0.27, 0.27].forEach(x => {
    pon(cil(0.036, 0.036, 0.08, 6, 0.006), laton, x, 0.35, 0, gabinete);
    pon(cil(0.018, 0.028, ANT_Y - 0.38, 16, 0.008), negroP, x, 0.38 + (ANT_Y - 0.38) / 2, 0, gabinete);
  });
  [-0.2, -0.06].forEach(x => pon(cil(0.032, 0.032, 0.06, 6, 0.006), laton, x, -0.3, 0, gabinete));
  pon(tubo([[-0.19, 2.06, 0.22], [-0.19, 1.88, 0.2], [-0.07, 1.68, 0.05], [-0.06, 1.0, 0.03], [-0.06, 0.1, 0.03]], 0.02), hule, 0, 0, 0, estacion);

  /* ---------- Menos llamadas de dibujo ---------- */
  // Lo que no se mueve se une en una sola pieza por material: en teléfono son
  // las llamadas de dibujo, y no los triángulos, lo que tira los cuadros.
  function fundir(grupo) {
    grupo.updateMatrixWorld(true);
    const porMat = new Map();
    grupo.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.material.transparent || o.material === matLed) return;
      if (!porMat.has(o.material)) porMat.set(o.material, []);
      porMat.get(o.material).push(o);
    });
    const aGrupo = new THREE.Matrix4().copy(grupo.matrixWorld).invert();
    porMat.forEach((mallas, mt) => {
      if (mallas.length < 2) return;
      const P = [], N = [], I = [];
      mallas.forEach(m => {
        const g = m.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(aGrupo, m.matrixWorld));
        const base = P.length / 3, p = g.attributes.position.array, nn = g.attributes.normal.array;
        for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(nn[i]); }
        if (g.index) for (let i = 0; i < g.index.count; i++) I.push(base + g.index.array[i]);
        else for (let i = 0; i < p.length / 3; i++) I.push(base + i);
        m.parent.remove(m);
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      g.setIndex(I);
      pon(g, mt, 0, 0, 0, grupo);
    });
  }
  scene.updateMatrixWorld(true);
  const puntaSensor = sensores.map(s => s.localToWorld(new THREE.Vector3(0, ALTO_S, 0)));
  const puntaAntena = gabinete.localToWorld(new THREE.Vector3(-0.27, ANT_Y, 0));
  const frenteCaja = gabinete.localToWorld(new THREE.Vector3(0.4, 0.05, 0.1));
  fundir(tren); fundir(eje); fundir(estacion);
  // La sombra del gabinete caía justo detrás de los sensores y los ensuciaba.
  estacion.traverse(o => { o.castShadow = false; });
  tren.add(eje);
  // Solo gira el cople, bajo su guarda: la sombra se calcula una vez.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  /* =====================================================================
     ELEMENTOS ANIMADOS: pulsos, puntos viajeros y flujo
     ===================================================================== */
  const geoAnillo = new THREE.RingGeometry(0.9, 1, 56);
  const geoPunto = new THREE.SphereGeometry(0.055, 16, 10);
  const suelto = (geo, hex, nombre) => { const m = new THREE.Mesh(geo, plano_(hex, 0)); m.name = nombre; m.renderOrder = 3; scene.add(m); return m; };
  const pulsos = sensores.map(() => suelto(geoAnillo, COLOR.medio, 'pulso'));
  const viajeros = sensores.map(() => suelto(geoPunto, COLOR.naranja, 'lectura'));
  const FLUJO_N = 7;
  const flujo = Array.from({ length: FLUJO_N }, () => suelto(geoPunto, COLOR.naranja, 'dato'));
  // Resplandor detrás del sensor que da el aviso
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), plano_(COLOR.naranja, 0));
  halo.material.map = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, 1], [0.35, 0.62], [0.7, 0.16], [1, 0]].forEach(([p, a]) => gr.addColorStop(p, `rgba(255,255,255,${a})`));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })(); halo.quaternion.copy(camera.quaternion);
  halo.position.copy(puntaSensor[SENSOR_ALERTA]).add(new THREE.Vector3(0, -0.2, 0)).addScaledVector(CAM_BASE.clone().normalize(), -0.3);
  halo.renderOrder = 2; scene.add(halo);

  /* Anclas 3D de los paneles HTML (proyectadas a pantalla en cada cuadro) */
  const ANCLA = {
    lectura: plano(34, 118),
    plataforma: plano(452, 122),
    analista: plano(702, 234),
    telefono: plano(702, 506),
    // En teléfono: el analista abajo a la izquierda, sobre piso libre, y el
    // aviso asomado por la orilla de abajo.
    analistaCh: plano(16, 526),
    telefonoCh: plano(706, H)
  };
  const arcos = puntaSensor.map(p => {
    const medio_ = p.clone().lerp(puntaAntena, 0.5); medio_.y += 0.7;
    return new THREE.QuadraticBezierCurve3(p, medio_, puntaAntena);
  });
  const arcoFlujo = (() => {
    const fin = ANCLA.plataforma.clone().addScaledVector(EJE_DER, 0.12);
    const medio_ = frenteCaja.clone().lerp(fin, 0.5); medio_.y += 0.3;
    return new THREE.QuadraticBezierCurve3(frenteCaja, medio_, fin);
  })();

  /* =====================================================================
     TENDENCIA (30 días) — datos normalizados 0–1
     ===================================================================== */
  const DIAS = 30, BANDA = [0.24, 0.52];
  const datos = Array.from({ length: DIAS }, (_, i) => {
    const ruido = Math.sin(i * 2.3) * 0.045 + Math.sin(i * 5.1 + 1) * 0.03;
    const subida = i > 21 ? Math.pow((i - 21) / 8, 1.6) * 0.46 : 0;
    return 0.37 + ruido + subida;
  });
  const GX = i => 4 + i * (222 / (DIAS - 1));
  const GY = v => 90 - v * 82;
  $('banda').setAttribute('y', GY(BANDA[1]));
  $('banda').setAttribute('height', GY(BANDA[0]) - GY(BANDA[1]));
  $('bandaTxt').style.top = (GY(BANDA[0]) + 2) + 'px';

  function dibujarTendencia(n) { // n: días visibles (fraccional)
    const normal = [], cambio = [];
    let fuera = false, cx = -20, cy = -20;
    const entero = Math.floor(n);
    for (let i = 0; i < Math.min(entero, DIAS); i++) {
      const v = datos[i], p = [GX(i), GY(v)];
      if (i > 0 && datos[i - 1] <= BANDA[1] && v > BANDA[1]) { // punto de cruce exacto
        const k = (BANDA[1] - datos[i - 1]) / (v - datos[i - 1]);
        const cr = [GX(i - 1 + k), GY(BANDA[1])];
        normal.push(cr); cambio.push(cr);
      }
      (v > BANDA[1] ? cambio : normal).push(p);
    }
    // Tramo parcial hasta el día siguiente
    if (n > 0) {
      const i = Math.min(entero, DIAS - 1), f = n - entero;
      if (entero >= 1 && entero < DIAS) {
        const v = datos[i - 1] + (datos[i] - datos[i - 1]) * f;
        const p = [GX(i - 1 + f), GY(v)];
        (v > BANDA[1] ? cambio : normal).push(p);
        if (v > BANDA[1] && cambio.length === 1) { // aún no se agregó el cruce
          const k = (BANDA[1] - datos[i - 1]) / (datos[i] - datos[i - 1]);
          const cr = [GX(i - 1 + k), GY(BANDA[1])]; normal.push(cr); cambio.unshift(cr);
        }
        cx = p[0]; cy = p[1]; fuera = v > BANDA[1];
      } else {
        const j = Math.min(entero, DIAS) - 1; cx = GX(j); cy = GY(datos[j]); fuera = datos[j] > BANDA[1];
      }
    }
    $('lineaNormal').setAttribute('points', normal.map(p => p.join(',')).join(' '));
    $('lineaCambio').setAttribute('points', cambio.map(p => p.join(',')).join(' '));
    $('cabeza').setAttribute('cx', cx); $('cabeza').setAttribute('cy', cy);
    $('cabeza').setAttribute('fill', fuera ? '#fc9f01' : '#d9e2e8');
    $('cabeza').setAttribute('r', n > 0 ? 3.2 : 0);
    const c = $('cambioTxt'); c.style.left = cx + 'px'; c.style.top = cy + 'px';
    return fuera;
  }

  /* =====================================================================
     PROYECCIÓN DE PANELES
     ===================================================================== */
  const tmp = new THREE.Vector3();
  function aPantalla(v) { tmp.copy(v).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; }
  // En teléfono la escena se reduce a menos de la mitad y los rótulos
  // quedan ilegibles: se agrandan (kR, con tope por elemento) desde su
  // punto de anclaje, para que no se muevan de donde apuntan.
  let kR = 1;
  const TOPE_TEL = 1.75;
  function colocar(el, v, ax, ay, op = 1, dy = 0, tope = 1.6, asomado = false) {
    const [x, y] = aPantalla(v);
    const k = Math.min(kR, tope);
    // Si al crecer se sale del cuadro, se recorre hacia adentro.
    let cx = 0, cy = 0;
    if (k > 1) {
      const w = el.offsetWidth * k, h = el.offsetHeight * k, fx = -ax / 100, fy = -ay / 100, M = 8;
      const izq = x - fx * w, der = izq + w, arr = y + dy - fy * h, aba = arr + h;
      cx = Math.max(0, M - izq) - Math.max(0, der - (W - M));
      if (!asomado) cy = Math.max(0, M - arr) - Math.max(0, aba - (H - M));
    }
    el.style.transformOrigin = `${-ax}% ${-ay}%`;
    el.style.transform = `translate(${(x + cx).toFixed(1)}px, ${(y + dy + cy).toFixed(1)}px) translate(${ax}%, ${ay}%) scale(${k.toFixed(3)})`;
    el.style.opacity = op.toFixed(3);
  }

  /* =====================================================================
     ACTUALIZACIÓN POR TIEMPO (t = transcurrido módulo CICLO)
     ===================================================================== */
  const naranja = E.color(COLOR.naranja), cPulso = E.color(COLOR.medio), cTapa = E.color(TAPA), cAviso = E.color(0xf57a00);
  const ledOff = E.color(0x5d6c77), ledOn = E.color(0x3ddc84), negro = new THREE.Color(0x000000);

  function actualizar(t, transcurrido) {
    eje.rotation.x = reducido ? 0.6 : transcurrido * VEL_EJE;

    // 0–3 s: pulso por segundo en cada sensor + lectura en arco hasta la estación
    let led = 0;
    const enLectura = t < T.lecturaFin;
    sensores.forEach((s, i) => {
      const f = t % 1, ring = pulsos[i], dot = viajeros[i];
      const fp = f - i * 0.08;
      if (enLectura && fp >= 0 && fp < 0.7) {
        const k = fp / 0.7;
        ring.visible = true; ring.position.copy(puntaSensor[i]); ring.quaternion.copy(camera.quaternion);
        ring.scale.setScalar(0.12 + k * 0.42); ring.material.opacity = (1 - k) * 0.85;
      } else ring.visible = false;
      const kd = (fp - 0.1) / 0.75;
      if (enLectura && kd >= 0 && kd <= 1) {
        dot.visible = true; arcos[i].getPoint(kd, dot.position);
        dot.material.opacity = Math.min(1, kd * 6, (1 - kd) * 10);
      } else dot.visible = false;
      if (enLectura && kd > 0.9 && kd < 1.2) led = 1;
    });
    matLed.color.copy(ledOff).lerp(ledOn, led);

    // 3–6 s: flujo de datos estación → plataforma
    const VIAJE = 0.7;
    flujo.forEach((m, j) => {
      const p = (((t - T.lecturaFin) / VIAJE + j / FLUJO_N) % 1 + 1) % 1;
      const emitido = t - p * VIAJE;
      if (t >= T.lecturaFin && emitido >= T.lecturaFin && emitido <= T.envioFin - VIAJE) {
        m.visible = true; arcoFlujo.getPoint(p, m.position); m.material.opacity = Math.min(1, p * 8, (1 - p) * 8);
      } else m.visible = false;
    });
    if (t >= T.lecturaFin && t < T.envioFin) matLed.color.copy(ledOff).lerp(ledOn, (Math.sin(t * 18) > 0.3) ? 1 : 0);

    // Tendencia: días 1–22 en 3–6 s, días 22–30 en 6–8 s
    let n = 0;
    if (t >= T.lecturaFin) n = 1 + 21 * clamp((t - T.lecturaFin) / (T.envioFin - T.lecturaFin));
    if (t >= T.envioFin) n = 22 + 8 * clamp((t - T.envioFin) / (T.cambioFin - T.envioFin - 0.4));
    const fuera = dibujarTendencia(n);
    const alerta = fuera && t >= T.envioFin;

    // Sensor en alerta y píldora de estado
    const latido = alerta ? 0.5 + 0.5 * Math.sin((t - T.envioFin) * 4.5) : 0;
    matAlerta.color.copy(alerta ? cAviso : cTapa);
    matAlerta.emissive.copy(negro).lerp(cAviso, alerta ? 0.12 + 0.3 * latido : 0);
    halo.material.opacity = alerta ? 0.5 + 0.3 * latido : 0;
    const pill = $('pPill');
    const txt = alerta ? TEXTO.estadoAlerta : TEXTO.estadoNormal;
    if (pill.textContent !== txt) pill.textContent = txt;
    pill.classList.toggle('on', alerta);
    $('cambioTxt').style.opacity = alerta ? 1 : 0;
    if (alerta) { // pulso naranja lento sobre el sensor en alerta
      const r = pulsos[SENSOR_ALERTA], k = ((t - T.envioFin) % 1.4) / 1.4;
      r.visible = true; r.position.copy(puntaSensor[SENSOR_ALERTA]); r.quaternion.copy(camera.quaternion);
      r.scale.setScalar(0.14 + k * 0.42); r.material.color.copy(naranja); r.material.opacity = (1 - k) * 0.8;
    } else pulsos[SENSOR_ALERTA].material.color.copy(cPulso);

    // 8–10 s: analista
    const a = suave(T.cambioFin, T.cambioFin + 0.4, t);
    $('palomita').setAttribute('stroke-dashoffset', (12 * (1 - suave(T.cambioFin + 0.5, T.cambioFin + 0.9, t))).toFixed(2));

    // 10–12 s: teléfono
    const tel = suave(T.analistaFin - 0.1, T.analistaFin + 0.3, t), nt = suave(T.analistaFin + 0.2, T.analistaFin + 0.6, t);

    // Paneles proyectados
    colocar($('rotuloLectura'), ANCLA.lectura, 0, -50, suave(0, 0.3, t) * (1 - suave(T.lecturaFin - 0.2, T.lecturaFin + 0.2, t)), 0, 1.8);
    colocar($('plataforma'), ANCLA.plataforma, 0, -50, 1, 0, 1.35);
    if (kR > 1) {
      // El teléfono crecido taparía la gráfica y la bomba: solo se asoma lo
      // que ocupa el aviso y el resto queda fuera del cuadro.
      const k = Math.min(kR, TOPE_TEL), av = $('aviso'), alto = (av.offsetTop + av.offsetHeight + 18) * k;
      colocar($('analista'), ANCLA.analistaCh, 0, -100, a, (1 - a) * 6, 1.6);
      colocar($('telefono'), ANCLA.telefonoCh, -100, 0, tel, -alto + (1 - tel) * 40, TOPE_TEL, true);
    } else {
      colocar($('analista'), ANCLA.analista, -100, 0, a, (1 - a) * 6);
      colocar($('telefono'), ANCLA.telefono, -100, -100, tel, (1 - tel) * 26);
    }
    $('aviso').style.opacity = nt.toFixed(3);
    $('aviso').style.transform = `translateY(${((1 - nt) * -10).toFixed(1)}px)`;

    // Fundido corto y reinicio
    const fo = suave(T.fundidoIni, CICLO, t) + (1 - suave(0, 0.35, t));
    $('fundido').style.opacity = reducido ? 0 : clamp(fo).toFixed(3);
  }

  /* =====================================================================
     INCLINACIÓN CON EL CURSOR (≤ 2°) Y ESCALADO DEL CUADRO
     ===================================================================== */
  const inclina = { x: 0, y: 0, tx: 0, ty: 0 };
  const alMover = e => {
    const r = cuadro.getBoundingClientRect();
    inclina.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    inclina.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  const alSalir = () => { inclina.tx = 0; inclina.ty = 0; };
  if (!reducido) {
    cuadro.addEventListener('pointermove', alMover);
    cuadro.addEventListener('pointerleave', alSalir);
  }
  const esf = new THREE.Spherical().setFromVector3(CAM_BASE);
  function aplicarCamara() {
    inclina.x += (inclina.tx - inclina.x) * 0.06;
    inclina.y += (inclina.ty - inclina.y) * 0.06;
    const g = THREE.MathUtils.degToRad(INCLINACION_MAX);
    const s = esf.clone(); s.theta += inclina.x * g; s.phi += inclina.y * g;
    camera.position.setFromSpherical(s).add(MIRA); camera.lookAt(MIRA); camera.updateMatrixWorld();
  }
  // El cuadro puede ser más grande que el diseño de 720 × 540: se sube la
  // densidad del canvas con la escala para que no se vea borroso.
  function escalar() {
    const k = cuadro.clientWidth / W;
    escenario.style.transform = `scale(${k})`;
    kR = k < 0.75 ? Math.min(2, 0.8 / k) : 1;
    // La gráfica no puede crecer más sin tapar la estación: en teléfono crece
    // la letra chica dentro de ella.
    [['pieIni', 11], ['pieFin', 11], ['bandaTxt', 11], ['cambioTxt', 12], ['pTitulo', 10]].forEach(([id, px]) => { $(id).style.fontSize = kR > 1.2 ? px + 'px' : ''; });
    renderer.setPixelRatio(Math.min(3, Math.max(1, (devicePixelRatio || 1) * k)));
    renderer.setSize(W, H);
    if (reducido) pintar(); // cambiar el tamaño borra el lienzo y aquí no hay bucle que lo repinte
  }
  const pintar = () => { aplicarCamara(); actualizar(T.final, 0); renderer.render(scene, camera); };
  const observadorTam = new ResizeObserver(escalar);
  observadorTam.observe(cuadro); escalar();

  /* =====================================================================
     BUCLE — un solo reloj
     ===================================================================== */
  let visible = true;
  const observadorVis = new IntersectionObserver(e => { visible = e[0].isIntersecting; });
  observadorVis.observe(cuadro);
  const t0 = performance.now();
  let raf = 0;
  function cuadroAnim(ahora) {
    raf = requestAnimationFrame(cuadroAnim);
    if (!visible) return;
    const transcurrido = (ahora - t0) / 1000;
    aplicarCamara();
    actualizar(transcurrido % CICLO, transcurrido);
    renderer.render(scene, camera);
  }
  if (!reducido) raf = requestAnimationFrame(cuadroAnim);

  return () => {
    cancelAnimationFrame(raf);
    observadorTam.disconnect();
    observadorVis.disconnect();
    cuadro.removeEventListener('pointermove', alMover);
    cuadro.removeEventListener('pointerleave', alSalir);
    E.limpiar();
    renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
    cuadro.replaceChildren();
  };
}
