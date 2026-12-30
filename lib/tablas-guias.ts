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
      ["Tableros y CCM", "Conexión floja o sulfatada, fusible o contactor dañado, sobrecarga", "Un punto o una fase más caliente que sus vecinas con la misma carga", "Puede quemar la conexión y parar lo que alimenta"],
      ["Subestaciones y transformadores", "Conectores y cuchillas flojos, aisladores dañados, radiadores tapados", "Un conector o aislador caliente a distancia; un radiador frío entre calientes", "Puede sacar la planta completa"],
      ["Motores", "Rodamiento con fricción, ventilación tapada, desbalance de fases", "Chumacera más caliente que la opuesta; carcasa caliente de un lado", "Avisa antes del paro"],
      ["Acoplamientos, reductores y bandas", "Desalineación, falta de lubricante, banda patinando", "Calor en el acople o en el apoyo; polea más caliente que la banda", "Avisa antes del paro"],
      ["Procesos", "Refractario o aislamiento dañado, trampa de vapor que pasa, tubería tapada", "Mancha caliente en el horno o el tanque; trampa muy caliente a la salida, que se confirma con ultrasonido", "Pérdida de energía continua"],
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
  "que-hacer-cuando-suena-la-alarma-de-un-sensor-de-vibracion": {
    despuesDe: "¿Espero, aviso o llamo ya?",
    saltar: 1,
    titulo: "Qué hacer según lo que encontraste",
    columnas: ["Lo que ves", "Qué hacer y a quién avisar"],
    filas: [
      ["Estaba arrancando y la lectura siguiente ya es normal", "Espera. Anota la hora y el motivo, y avisa al responsable en la mañana"],
      ["Quedó alta pero pareja, sin llegar al límite de peligro", "Sigue viendo las lecturas y avisa a quien analiza ese mismo día. Dile si cambió la velocidad, la carga o el producto"],
      ["El sensor no manda datos o marca algo imposible", "Ese equipo se quedó sin vigilancia. Avisa a quien cuida los sensores; si es crítico, de inmediato"],
      ["Un punto sube rápido, lectura tras lectura", "Llama a quien analiza y a mantenimiento, a la hora que sea. Alista el respaldo, si hay"],
      ["Pasó el límite de peligro y no estaba arrancando", "Llama a quien autoriza parar, a la hora que sea, y sigue el procedimiento de tu planta"],
      ["Además hay humo, chispas, olor a quemado o golpeteo fuerte", "Aléjate y avisa a emergencias de tu planta antes que a nadie"],
    ],
    pie: "Es una guía para el turno, no sustituye el procedimiento de tu planta. Quién autoriza un paro lo define cada planta.",
  },
  "como-poner-los-limites-de-alarma-de-vibracion": {
    despuesDe: "Paso 3. Haz la cuenta",
    saltar: 1,
    titulo: "Tres motores, tres límites distintos, en mm/s RMS",
    columnas: ["Equipo", "Sano", "Alerta", "Peligro"],
    filas: [
      ["Motor de 75 kW, base flexible", "1.6", "2.7", "7.1"],
      ["Motor de 30 kW, base rígida", "1.0", "1.7", "4.5"],
      ["Motor de 400 kW, base flexible", "3.0", "4.8", "11.0"],
    ],
    pie: "Ejemplo ilustrativo. Límites de la ISO 10816-3 para los grupos 1 y 2; revisa la edición vigente antes de usarlos en un contrato. El peligro es un punto de partida: lo ajusta quien conoce la máquina.",
  },
  "como-comprobar-con-datos-que-una-reparacion-funciono": {
    despuesDe: "Qué te está diciendo el resultado",
    saltar: 1,
    titulo: "Lo que ves después de reparar y qué sigue",
    columnas: ["Después de reparar", "Lo que puede significar", "Qué sigue"],
    filas: [
      ["Bajó a su nivel de siempre y ahí se queda", "La causa quedó corregida", "Cerrar el caso y guardar la nueva línea base"],
      ["Bajó, pero sigue arriba de lo normal", "Había algo más: alineación, balanceo o base floja", "Medir con espectro antes de cerrar"],
      ["Bajó y a los días vuelve a subir", "Se cambió la pieza, no la causa", "Buscar por qué falló: grasa, alineación, montaje"],
      ["Quedó igual", "La falla era otra, o el sensor no quedó bien puesto", "Revisar el sensor y regresar al diagnóstico"],
      ["Quedó peor desde el arranque", "Algo del montaje: ajuste, alineación o balanceo", "Avisar de inmediato y revisar antes de seguir operando"],
      ["Bajó ahí, pero subió en otro punto", "El equipo se movió al armarlo, o cargó hacia otro lado", "Revisar alineación, base y tubería"],
    ],
    pie: "Son las causas más comunes, no las únicas. El espectro y una revisión en sitio las confirman.",
  },
  "acceso-remoto-a-los-datos-de-sensores-sin-arriesgar-la-red-de-la-planta": {
    despuesDe: "Cinco caminos, del más simple al más cerrado",
    saltar: 1,
    titulo: "Por dónde pueden salir los datos",
    columnas: ["Camino", "Cómo funciona", "Qué cuidar"],
    filas: [
      ["Usuario en la plataforma del sensor", "El especialista entra con su cuenta a la nube donde ya están los datos. No toca tu red", "Permiso de lectura, segundo factor y dar de baja cuentas viejas"],
      ["Estación base con red celular propia", "Los datos salen sin pasar por la red de la planta", "La cobertura, y que no quede conectada también a la red de control"],
      ["Estación base en una red separada", "Usa el internet de la planta, en un segmento solo para sensores", "Que solo pueda salir a las direcciones que necesita"],
      ["Servidor dentro de la planta", "El especialista entra por VPN a un equipo intermedio y solo ve esa aplicación", "Sesiones con horario y registro; pide más trabajo de sistemas"],
      ["Envío en un solo sentido", "Un equipo manda una copia de los datos hacia afuera y nada puede regresar", "Es lo más cerrado y lo más laborioso; tiene sentido donde el control es muy delicado"],
    ],
    pie: "Se pueden combinar. Quién aprueba cuál camino lo decide el área de sistemas de tu planta.",
  },
  "fallas-en-bandas-transportadoras-como-inspeccionarlas": {
    despuesDe: "Qué detecta cada método y qué se le escapa",
    saltar: 1,
    titulo: "Métodos para inspeccionar una banda transportadora, comparados",
    columnas: ["Método", "Qué encuentra", "Qué se le escapa"],
    filas: [
      ["Ronda a pie", "Ruido, olor, derrame, banda desalineada", "Lo que pasa entre rondas y el daño interno"],
      ["Cámara térmica de mano", "Rodillos y rodamientos que ya se calientan", "Lo que todavía no calienta y lo que cambia después de la visita"],
      ["Ultrasonido", "Rodamientos en etapa temprana", "Se confunde con otros ruidos y con los golpes del empalme"],
      ["Sensores de vibración y temperatura", "Cambios en motor, reductor y poleas", "Los rodillos, que son miles"],
      ["Cámara térmica fija", "Calor en un punto, todo el tiempo", "Lo que queda fuera de su vista"],
      ["Cámara sobre riel", "Rodillo caliente o trabado, ruido de rodamiento, desalineación, daño y derrame a lo largo de la banda", "Mientras va por un tramo no ve los otros"],
    ],
    pie: "La ronda a pie va siempre, como base. Ningún método sustituye el paro de emergencia ni la protección contra incendio. Lo común es combinar dos o tres según el riesgo de cada tramo.",
  },
  "procedimiento-de-alineacion-y-balanceo-industrial-en-sitio": {
    despuesDe: "Cuándo no se puede balancear en sitio",
    saltar: 1,
    titulo: "Qué se encuentra y qué conviene hacer",
    columnas: ["Lo que se encuentra", "¿Se balancea en sitio?", "Qué conviene"],
    filas: [
      ["Rotor grande o difícil de sacar, con dónde poner los pesos", "Sí", "Balancearlo en su base"],
      ["Equipo que solo vibra ya montado", "Sí", "Balancear el conjunto armado"],
      ["No hay dónde poner o sujetar los pesos", "No", "Sacar la pieza y balancearla en taller"],
      ["Pieza desmontada, nueva o recién reparada", "No", "Balancearla en taller y medir cuando quede montada"],
      ["Flecha doblada", "Todavía no", "Enderezarla o cambiarla"],
      ["Grietas en aspas o refuerzos", "Todavía no", "Repararlas primero"],
      ["Rodamiento dañado o pieza floja en su flecha", "Todavía no", "Cambiarlo o corregir el ajuste primero"],
      ["La fase cambia de una lectura a otra", "Todavía no", "Buscar holgura o resonancia"],
      ["Resonancia en la base o la estructura", "No se quita con pesos", "Cambiar la rigidez o la velocidad de trabajo"],
      ["Rotor que se flexiona a su velocidad de trabajo", "Con otro método", "Pedir un procedimiento para rotores flexibles; los trata la ISO 21940-12"],
      ["El motor ya no admite otro arranque", "Más tarde", "Esperar el descanso que pide el fabricante o reprogramar"],
    ],
    pie: "Todavía no: primero se corrige esa falla, se vuelve a medir y con ese dato se decide si hace falta balancear.",
  },
};

export const tablaDeGuia = (slug: string): TablaGuia | null => TABLAS[slug] ?? null;
