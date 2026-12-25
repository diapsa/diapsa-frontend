/**
 * Tablas dibujadas dentro de una guía del blog (Emiliano, 2026-10-21, para
 * subir del puesto 4 al 10). Google favorece la página que trae la tabla
 * de verdad, no una lista. El renderizador del blog no dibuja tablas, así
 * que se insertan desde la página justo después del encabezado que diga
 * `despuesDe`, conservando `saltar` bloques (por ejemplo, el párrafo que la
 * presenta). Se asocian por slug para no tocar el CMS.
 */

export type TablaGuia = {
  despuesDe: string;
  saltar?: number;
  titulo: string;
  columnas: string[];
  filas: string[][];
  pie?: string;
};

const TABLAS: Record<string, TablaGuia> = {
  "tabla-iso-10816-3-y-20816-3-limites-de-vibracion": {
    despuesDe: "Tabla de severidad de vibraciones ISO 10816-3",
    saltar: 1,
    titulo: "Límites entre zonas, en mm/s RMS",
    columnas: ["Grupo y base", "A / B", "B / C", "C / D"],
    filas: [
      ["Grupo 1 (de 300 kW a 50 MW), base rígida", "2.3", "4.5", "7.1"],
      ["Grupo 1 (de 300 kW a 50 MW), base flexible", "3.5", "7.1", "11.0"],
      ["Grupo 2 (de 15 a 300 kW), base rígida", "1.4", "2.8", "4.5"],
      ["Grupo 2 (de 15 a 300 kW), base flexible", "2.3", "4.5", "7.1"],
    ],
    pie: "Zona A: máquina nueva o recién reparada. Zona B: aceptable para operar sin restricción. Zona C: no apta para operar continuamente; programar la corrección. Zona D: la vibración puede causar daño.",
  },
  "tipos-de-mantenimiento-industrial": {
    despuesDe: "Tabla comparativa de los tipos de mantenimiento",
    saltar: 1,
    titulo: "Los cuatro tipos, comparados",
    columnas: ["Tipo", "Cuándo interviene", "Qué información usa", "Costo típico", "Para qué equipos"],
    filas: [
      ["Correctivo", "Después de la falla", "Ninguna", "Bajo si es planificado; muy alto si es emergencia", "Redundantes, baratos, de bajo impacto"],
      ["Preventivo", "Por calendario u horas de uso", "El manual y el historial de fallas", "Medio; cambia piezas que a veces aún sirven", "Desgaste proporcional al uso, importancia media"],
      ["Predictivo", "Cuando la medición muestra que la falla empezó", "Vibraciones, termografía, ultrasonido, aceite, pruebas eléctricas", "Medio al inicio, el más bajo por paro evitado", "Críticos y caros de parar"],
      ["Prescriptivo", "En el momento óptimo que recomienda el sistema", "Todo lo anterior más criticidad, producción y refacciones", "Requiere plataforma y datos ordenados", "Críticos con historial y monitoreo en marcha"],
    ],
    pie: "Una planta sana combina los tres primeros según el equipo; el prescriptivo llega cuando el predictivo ya tiene historial.",
  },
  "mantenimiento-predictivo-que-es-tecnicas-y-ejemplos-reales": {
    despuesDe: "Las cinco técnicas del mantenimiento predictivo",
    saltar: 1,
    titulo: "Qué detecta cada técnica y en qué equipos",
    columnas: ["Técnica", "Qué detecta", "En qué equipos", "Cuánto avisa antes"],
    filas: [
      ["Termografía", "Conexiones flojas, sobrecarga, desbalance de fases, fricción", "Tableros, CCM, transformadores, subestaciones, motores", "Semanas a meses"],
      ["Vibraciones", "Desbalance, desalineación, holguras, rodamientos, engranes", "Motores, bombas, ventiladores, compresores, reductores", "Semanas a meses"],
      ["Ultrasonido", "Fugas de aire y gas, corona, trampas de vapor, rodamientos en etapa temprana", "Redes de aire comprimido, tableros de media tensión, rodamientos", "Meses"],
      ["Análisis de aceite", "Partículas de desgaste, agua, polvo, aceite degradado", "Reductores, sistemas hidráulicos, motores de combustión", "Meses"],
      ["Pruebas eléctricas", "Aislamiento degradado, barras rotas, desbalance de voltaje, armónicos", "Motores, transformadores, cables", "Meses a años"],
    ],
    pie: "El tiempo de aviso es el orden de magnitud habitual entre la primera señal y la falla funcional; varía con la carga y el tipo de equipo.",
  },
  "termografia-industrial-una-herramienta-clave-para-el-mantenimiento-predictivo": {
    despuesDe: "Qué detecta la termografía en cada equipo",
    saltar: 1,
    titulo: "Qué se calienta y cómo se ve en el termograma",
    columnas: ["Equipo", "Falla que detecta", "Cómo se ve", "Qué tan grave suele ser"],
    filas: [
      ["Tableros y CCM", "Conexión floja o sulfatada, fusible o contactor dañado, sobrecarga", "Un punto o una fase más caliente que sus vecinas con la misma carga", "La causa más común de incendio en tableros"],
      ["Subestaciones y transformadores", "Conectores y cuchillas flojos, aisladores dañados, radiadores tapados", "Un conector o aislador caliente a distancia; un radiador frío entre calientes", "Puede sacar la planta completa"],
      ["Motores", "Rodamiento con fricción, ventilación tapada, desbalance de fases", "Chumacera más caliente que la opuesta; carcasa caliente de un lado", "Avisa antes del paro"],
      ["Acoplamientos, reductores y bandas", "Desalineación, falta de lubricante, banda patinando", "Calor en el acople o en el apoyo; polea más caliente que la banda", "Avisa antes del paro"],
      ["Procesos", "Refractario o aislamiento dañado, trampa de vapor que pasa, tubería tapada", "Mancha caliente en el horno o el tanque; trampa igual de caliente a la salida", "Pérdida de energía continua"],
    ],
    pie: "Lo que califica la falla es la diferencia de temperatura contra un componente igual en condiciones iguales, no la temperatura absoluta.",
  },
  "compre-sensores-de-vibracion-quien-analiza-los-datos": {
    despuesDe: "Tres formas de resolver quién analiza",
    saltar: 1,
    titulo: "Las tres opciones, comparadas",
    columnas: ["Opción", "Qué necesitas", "Cuándo conviene", "El riesgo"],
    filas: [
      ["Analista propio", "Una persona certificada, con tiempo dedicado y quien la cubra de noche y en vacaciones", "Muchos puntos y equipos muy críticos, con un programa que ya camina", "Que se vaya, o que el análisis sea una tarea más entre otras diez"],
      ["Solo la plataforma y su inteligencia artificial", "Nada más que la licencia", "Equipos poco críticos, donde basta saber que algo cambió", "Avisos sin diagnóstico que nadie atiende"],
      ["Servicio de diagnóstico remoto", "Dar acceso a la plataforma y nombrar un responsable en planta", "Sensores ya instalados sin analista, o un analista que no alcanza", "Elegir un servicio que solo reenvíe alarmas, sin decir qué hacer"],
    ],
    pie: "Se pueden combinar: muchas plantas forman a su analista mientras un servicio cubre las alarmas y las horas fuera de turno.",
  },
  "inteligencia-artificial-en-monitoreo-de-vibraciones-que-hace-y-que-no": {
    despuesDe: "La inteligencia artificial y el analista, lado a lado",
    saltar: 1,
    titulo: "Quién hace cada parte del trabajo",
    columnas: ["Tarea", "La inteligencia artificial", "El analista"],
    filas: [
      ["Vigilar todos los puntos, todo el día", "Sí, es su mayor ventaja", "No a esa escala"],
      ["Notar que un equipo cambió", "Sí, incluso debajo del límite de la norma", "Sí, pero solo en lo que alcanza a revisar"],
      ["Separar una falla de un cambio de operación", "A veces; necesita que alguien le diga qué pasó en planta", "Sí, pregunta y revisa el contexto"],
      ["Decir qué pieza es y qué tan grave", "En las fallas comunes y con buenos datos", "Sí, también en las raras y las combinadas"],
      ["Decidir si se para hoy o se llega al paro programado", "No", "Sí, junto con mantenimiento y producción"],
      ["Medir en sitio con otra técnica", "No", "Sí"],
      ["Comprobar que la reparación funcionó", "Muestra la tendencia", "La interpreta y cierra el caso"],
    ],
    pie: "La inteligencia artificial reduce miles de lecturas a unos cuantos equipos; el analista convierte esos equipos en acciones.",
  },
  "que-pedirle-a-un-servicio-de-diagnostico-remoto-de-vibraciones": {
    despuesDe: "Ocho cosas que conviene pedir",
    saltar: 1,
    titulo: "Qué pedir, por qué y cuál es la señal de alerta",
    columnas: ["Qué pedir", "Por qué importa", "Señal de alerta"],
    filas: [
      ["Quién revisa las alarmas", "El diagnóstico vale lo que vale quien lo firma. Pide la categoría ISO 18436-2", "Te dicen que lo analiza el sistema, sin un nombre detrás"],
      ["Horario real de revisión", "Las fallas no respetan el turno", "Solo horario de oficina, o un 24/7 que nadie sabe explicar"],
      ["Aviso con diagnóstico y acción", "A mantenimiento no le sirve saber que un valor subió", "Te reenvían la alarma de la plataforma tal cual"],
      ["Cómo avisan lo crítico", "Un correo de madrugada no lo lee nadie", "No hay llamada ni persona designada"],
      ["Que trabajen con tus sensores", "Evita comprar equipo otra vez", "Piden cambiar todo a su marca para empezar"],
      ["Seguimiento hasta la corrección", "La alarma no termina cuando se avisa", "El caso se cierra al mandar el reporte"],
      ["Comprobación después de reparar", "Es la prueba de que el gasto sirvió", "Nadie vuelve a ver los datos tras la reparación"],
      ["Visitas a planta", "Hay hallazgos que piden ir a la máquina", "Todo es remoto, siempre"],
    ],
    pie: "Pide que estos puntos queden en la propuesta, no solo en la presentación.",
  },
};

export const tablaDeGuia = (slug: string): TablaGuia | null => TABLAS[slug] ?? null;
