export type TipCategory = 'negocios' | 'ahorros' | 'atencion';

export const tipCategories: Array<{ key: TipCategory; label: string }> = [
  { key: 'negocios', label: 'Negocios' },
  { key: 'ahorros', label: 'Ahorros' },
  { key: 'atencion', label: 'Atención al cliente' },
];

export const dailyQuotes: string[] = [
  'Cada pequeño hábito de hoy construye la versión más fuerte de mañana.',
  'La constancia vence a la intensidad cuando el objetivo es durar.',
  'Cuidar tu cuerpo es la mejor inversión que podés hacer con tu tiempo.',
  'Una conversación cercana puede cambiar el día de un cliente.',
  'El éxito se construye con clientes que vuelven por confianza.',
  'Hoy es un buen día para escuchar más y ofrecer mejor.',
  'La energía que compartís vuelve multiplicada a tu comunidad.',
  'Cada venta es una oportunidad de acompañar una meta de salud.',
  'Los detalles sencillos son los que hacen memorable un servicio.',
  'Crecer en equipo es más rápido que crecer en solitario.',
  'La disciplina diaria transforma intenciones en resultados.',
  'Ofrecer soluciones reales siempre es mejor que vender promesas.',
  'Tu actitud es el primer producto que el cliente percibe.',
  'Un club se construye con confianza, cercanía y seguimiento.',
  'Ahorrar hoy también es elegir bien qué vale la pena comprar.',
  'Planificar las compras evita urgencias y protege tu presupuesto.',
  'Conocer a cada socio por su nombre marca la diferencia.',
  'Preguntar por los objetivos del cliente es el inicio de una buena recomendación.',
  'Cada meta alcanzada merece celebrarse con el equipo.',
  'Lo que se mide con claridad se puede mejorar con seguridad.',
  'La puntualidad y el orden son formas silenciosas de respeto.',
  'Un buen tip de hoy puede ser el impulso que alguien necesitaba.',
  'La calidad de los productos se defiende con información honesta.',
  'Escuchar sin interrumpir es una de las mejores ventas.',
  'Los clientes recuerdan cómo los hiciste sentir, no solo qué compraron.',
  'Hacer lo correcto incluso cuando nadie mira construye reputación.',
  'Aprovechar las promociones con criterio suma valor a cada compra.',
  'Un equipo informado atiende con más tranquilidad y menos errores.',
  'El seguimiento posterior a la compra convierte una visita en una relación.',
  'Cada día es una nueva oportunidad de mejorar un proceso.',
  'La motivación se contagia cuando se comparte con generosidad.',
  'Cuidar el inventario es cuidar la promesa de estar siempre disponible.',
];

export const dailyTips: Record<TipCategory, string[]> = {
  negocios: [
    'Registrá el consumo de cada socio al momento para conocer sus productos favoritos y anticipar reposiciones.',
    'Revisá las alertas de stock bajo al inicio del día y programá compras antes de quedarte sin porciones.',
    'Agrupá a los clientes por hábito de compra para ofrecer combos que realmente necesiten.',
    'Consultá las ventas por franja horaria para reforzar tu equipo en las horas de mayor movimiento.',
    'Llevá un control semanal de puntos generados para diseñar promociones que incentiven la recompra.',
    'Capacitá al equipo en los beneficios de cada producto para responder preguntas con seguridad.',
    'Usá la nota de consumo por WhatsApp para confirmar pedidos y evitar confusiones al cobrar.',
    'Definí metas semanales claras y celebrá los avances con todo el club.',
    'Mantené actualizado el catálogo visible en web para que los socios vean solo lo que está disponible.',
    'Registrá cada compra de envases con su rendimiento en porciones para calcular costos con precisión.',
  ],
  ahorros: [
    'Comprá envases cerrados aprovechando su rendimiento en porciones: suele salir más económico que reponer suelto.',
    'Planificá las reposiciones con base en el consumo semanal para evitar compras de último minuto.',
    'Revisá qué insumos tienen mayor rotación y priorizá su stock antes de gastar en productos lentos.',
    'Compará el costo por porción de cada envase al registrar compras para elegir la mejor opción.',
    'Aprovechá los combos promocionales para incrementar el ticket sin aumentar el costo de adquisición.',
    'Evitá desperdicios identificando sabores con baja salida antes de abrir un envase nuevo.',
    'Controlá las tarifas de llevado para cubrir el costo de delivery sin reducir el margen de la venta.',
    'Usá el historial de puntos para premiar a los socios fieles sin descuentos innecesarios.',
    'Agrupá pedidos de un mismo socio en una sola nota para reducir tiempo de gestión y errores.',
    'Llevá un registro claro de vencimientos para no perder inventario por olvido.',
  ],
  atencion: [
    'Saludá a cada socio por su nombre y preguntá cómo le fue con su última compra.',
    'Explicá con palabras sencillas los beneficios de cada suplemento y adaptá la recomendación a su objetivo.',
    'Compartí la nota de consumo y las promociones activas por WhatsApp para que el cliente tenga la información a mano.',
    'Confirmá sabores y cantidades antes de despachar para evitar devoluciones y esperas.',
    'Agradecé cada compra y recordá cuántos puntos acumuló con esa venta.',
    'Si un producto no está disponible, ofrecé una alternativa clara en lugar de decir solo que no hay.',
    'Escuchá las opiniones de los socios y anotá sus preferencias para el próximo seguimiento.',
    'Mantené el mostrador ordenado y la información de precios visible para transmitir confianza.',
    'Respondé mensajes con rapidez y tono cercano: la puntualidad también es parte del servicio.',
    'Celebrá los logros de los socios con una frase motivacional personalizada.',
  ],
};

/** Día ordinal en la zona horaria de Bolivia (La Paz), sin depender del huso del navegador. */
export function boliviaDayNumber(date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === 'year')?.value ?? 1970);
  const month = Number(parts.find((part) => part.type === 'month')?.value ?? 1);
  const day = Number(parts.find((part) => part.type === 'day')?.value ?? 1);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export function dailyQuoteFor(date = new Date()): string {
  return dailyQuotes[boliviaDayNumber(date) % dailyQuotes.length];
}

export function dailyTipFor(category: TipCategory, date = new Date()): string {
  const pool = dailyTips[category];
  return pool[(boliviaDayNumber(date) + category.length) % pool.length];
}

export function defaultTipCategoryFor(date = new Date()): TipCategory {
  return tipCategories[boliviaDayNumber(date) % tipCategories.length].key;
}
