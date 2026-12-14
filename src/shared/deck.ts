import type { CardDefinition } from './types';

/**
 * Mazo oficial de 24 cartas de BalanceAct (8 por tramo).
 * Tramo 1 (c01..c08): deltas no nulos en ±5..±10.
 * Tramo 2 (c09..c16): deltas no nulos en ±10..±15.
 * Tramo 3 (c17..c24): deltas no nulos en ±15..±20, las tres áreas afectadas.
 */
export const DECK: readonly CardDefinition[] = [
  // ============================================================================
  // TRAMO 1 (Semanas 1–5) — Intensidad baja (±5 a ±10)
  // ============================================================================
  {
    id: 'c01',
    tier: 1,
    situation: 'Tus amigos te invitan a salir la noche antes de una práctica calificada.',
    left: {
      label: 'Salir un par de horas',
      delta: { studies: -5, friends: 10, rest: -5 },
    },
    right: {
      label: 'Quedarte a repasar',
      delta: { studies: 10, friends: -10, rest: 0 },
    },
  },
  {
    id: 'c02',
    tier: 1,
    situation: 'Tu grupo propone quedarse en la biblioteca hasta tarde para avanzar la guía.',
    left: {
      label: 'Quedarte con el grupo',
      delta: { studies: 5, friends: 5, rest: -10 },
    },
    right: {
      label: 'Volver temprano a descansar',
      delta: { studies: -5, friends: -5, rest: 10 },
    },
  },
  {
    id: 'c03',
    tier: 1,
    situation: 'Tienes una tarde libre entre clases y hace buen clima en el campus.',
    left: {
      label: 'Adelantar lecturas pendientes',
      delta: { studies: 10, friends: -5, rest: 0 },
    },
    right: {
      label: 'Tomar un café con tu grupo',
      delta: { studies: -5, friends: 10, rest: 0 },
    },
  },
  {
    id: 'c04',
    tier: 1,
    situation: 'Un amigo te propone salir a caminar para despejarte después de clase.',
    left: {
      label: 'Salir a caminar con él',
      delta: { studies: -5, friends: 5, rest: 5 },
    },
    right: {
      label: 'Seguir ordenando tus apuntes',
      delta: { studies: 10, friends: -5, rest: -5 },
    },
  },
  {
    id: 'c05',
    tier: 1,
    situation: 'Hoy terminaste tus clases temprano, pero tienes ejercicios opcionales.',
    left: {
      label: 'Resolver los ejercicios hoy',
      delta: { studies: 10, friends: 0, rest: -10 },
    },
    right: {
      label: 'Dormir una siesta larga',
      delta: { studies: -10, friends: 0, rest: 10 },
    },
  },
  {
    id: 'c06',
    tier: 1,
    situation: 'Te invitan a cenar el viernes, aunque pensabas acostarte temprano.',
    left: {
      label: 'Ir a la cena',
      delta: { studies: 0, friends: 10, rest: -10 },
    },
    right: {
      label: 'Agradecer y dormir temprano',
      delta: { studies: 0, friends: -10, rest: 10 },
    },
  },
  {
    id: 'c07',
    tier: 1,
    situation: 'Empieza el fin de semana y tienes apuntes por pasar en limpio.',
    left: {
      label: 'Pasar los apuntes el sábado',
      delta: { studies: 10, friends: -10, rest: 0 },
    },
    right: {
      label: 'Salir al cine con amigos',
      delta: { studies: -5, friends: 10, rest: -5 },
    },
  },
  {
    id: 'c08',
    tier: 1,
    situation: 'Te cuesta concentrarte por el cansancio acumulado de la semana.',
    left: {
      label: 'Forzar una hora más de lectura',
      delta: { studies: 5, friends: 0, rest: -10 },
    },
    right: {
      label: 'Cerrar el cuaderno y descansar',
      delta: { studies: -5, friends: 0, rest: 10 },
    },
  },

  // ============================================================================
  // TRAMO 2 (Semanas 6–11) — Intensidad media (±10 a ±15)
  // ============================================================================
  {
    id: 'c09',
    tier: 2,
    situation: 'Llevas tres noches durmiendo poco por los parciales de mitad de ciclo.',
    left: {
      label: 'Estudiar toda la noche',
      delta: { studies: 15, friends: 0, rest: -15 },
    },
    right: {
      label: 'Dormir temprano hoy',
      delta: { studies: -10, friends: 0, rest: 15 },
    },
  },
  {
    id: 'c10',
    tier: 2,
    situation: 'El grupo de proyecto va atrasado y la entrega es mañana por la mañana.',
    left: {
      label: 'Terminarlo tú de madrugada',
      delta: { studies: 15, friends: -10, rest: -15 },
    },
    right: {
      label: 'Acordar lo esencial y dormir',
      delta: { studies: -10, friends: 10, rest: 10 },
    },
  },
  {
    id: 'c11',
    tier: 2,
    situation: 'Tienes el sábado libre antes de una entrega importante del lunes.',
    left: {
      label: 'Adelantar todo el trabajo',
      delta: { studies: 15, friends: -10, rest: -10 },
    },
    right: {
      label: 'Pasar el día con tus amigos',
      delta: { studies: -15, friends: 15, rest: 0 },
    },
  },
  {
    id: 'c12',
    tier: 2,
    situation: 'Un amigo cumple años el mismo día que debes preparar una exposición.',
    left: {
      label: 'Ir a la reunión toda la noche',
      delta: { studies: -15, friends: 15, rest: -10 },
    },
    right: {
      label: 'Quedarte ensayando la charla',
      delta: { studies: 15, friends: -15, rest: 0 },
    },
  },
  {
    id: 'c13',
    tier: 2,
    situation: 'Te proponen sumarte a un torneo deportivo universitario este mes.',
    left: {
      label: 'Inscribirte con tu grupo',
      delta: { studies: -10, friends: 15, rest: -10 },
    },
    right: {
      label: 'Reservar esas horas para ti',
      delta: { studies: 0, friends: -10, rest: 15 },
    },
  },
  {
    id: 'c14',
    tier: 2,
    situation: 'Tienes un domingo sin planes y sientes el peso de las últimas semanas.',
    left: {
      label: 'Desconectarte y dormir más',
      delta: { studies: -10, friends: -10, rest: 15 },
    },
    right: {
      label: 'Armar resumen de la materia',
      delta: { studies: 15, friends: 0, rest: -15 },
    },
  },
  {
    id: 'c15',
    tier: 2,
    situation: 'Dos compañeros piden tu ayuda para repasar antes del examen.',
    left: {
      label: 'Organizar una sesión larga',
      delta: { studies: 10, friends: 10, rest: -15 },
    },
    right: {
      label: 'Compartir notas y descansar',
      delta: { studies: 0, friends: -10, rest: 15 },
    },
  },
  {
    id: 'c16',
    tier: 2,
    situation: 'Te invitan a un viaje corto de fin de semana a mitad del semestre.',
    left: {
      label: 'Ir al viaje con amigos',
      delta: { studies: -15, friends: 15, rest: 10 },
    },
    right: {
      label: 'Quedarte a estudiar en casa',
      delta: { studies: 15, friends: -15, rest: 0 },
    },
  },

  // ============================================================================
  // TRAMO 3 (Semanas 12–16) — Intensidad alta (±15 a ±20, las tres áreas != 0)
  // ============================================================================
  {
    id: 'c17',
    tier: 3,
    situation: 'Un amigo te pide ayuda con su mudanza justo antes de tus finales.',
    left: {
      label: 'Ayudarle toda la noche',
      delta: { studies: -15, friends: 20, rest: -20 },
    },
    right: {
      label: 'Priorizar repaso y descanso',
      delta: { studies: 15, friends: -15, rest: 15 },
    },
  },
  {
    id: 'c18',
    tier: 3,
    situation: 'Se juntaron tres entregas finales en la misma semana.',
    left: {
      label: 'Encerrarte a estudiar sin pausa',
      delta: { studies: 20, friends: -15, rest: -20 },
    },
    right: {
      label: 'Pedir apoyo y dormir mejor',
      delta: { studies: -15, friends: 15, rest: 15 },
    },
  },
  {
    id: 'c19',
    tier: 3,
    situation: 'Tu grupo organiza una despedida de cierre de ciclo antes del último examen.',
    left: {
      label: 'Ir a la despedida completa',
      delta: { studies: -20, friends: 20, rest: -15 },
    },
    right: {
      label: 'Quedarte estudiando en casa',
      delta: { studies: 15, friends: -20, rest: 15 },
    },
  },
  {
    id: 'c20',
    tier: 3,
    situation: 'Un laboratorio complejo exige repetir pruebas durante todo el sábado.',
    left: {
      label: 'Repetir las pruebas todo el día',
      delta: { studies: 20, friends: -15, rest: -15 },
    },
    right: {
      label: 'Dejarlo para mañana y salir',
      delta: { studies: -20, friends: 15, rest: 15 },
    },
  },
  {
    id: 'c21',
    tier: 3,
    situation: 'Tu cuerpo pide pausa tras varias semanas exigentes antes de los finales.',
    left: {
      label: 'Tomar dos días de descanso',
      delta: { studies: -15, friends: -15, rest: 20 },
    },
    right: {
      label: 'Seguir el ritmo con tu grupo',
      delta: { studies: 15, friends: 15, rest: -20 },
    },
  },
  {
    id: 'c22',
    tier: 3,
    situation: 'Surge la opción de presentar un trabajo extra para subir tu promedio.',
    left: {
      label: 'Hacer el trabajo adicional',
      delta: { studies: 20, friends: -15, rest: -20 },
    },
    right: {
      label: 'Mantener tu nota y cuidarte',
      delta: { studies: -15, friends: 15, rest: 15 },
    },
  },
  {
    id: 'c23',
    tier: 3,
    situation: 'Tus amigos planean una salida larga justo la víspera de tu defensa oral.',
    left: {
      label: 'Acompañarlos hasta tarde',
      delta: { studies: -20, friends: 20, rest: -15 },
    },
    right: {
      label: 'Repasar un poco y dormir',
      delta: { studies: 15, friends: -15, rest: 15 },
    },
  },
  {
    id: 'c24',
    tier: 3,
    situation: 'Última semana del semestre: queda una evaluación y varias invitaciones.',
    left: {
      label: 'Dedicar todo al examen final',
      delta: { studies: 20, friends: -20, rest: -15 },
    },
    right: {
      label: 'Celebrar con amigos y descansar',
      delta: { studies: -20, friends: 15, rest: 15 },
    },
  },
] as const;
