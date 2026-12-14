import type { AreaId } from './types';

export const FEEDBACK_AREA_NAMES: Record<AreaId, string> = {
  studies: 'Estudios',
  friends: 'Amigos',
  rest: 'Descanso',
};

export const CLOSURE_TEMPLATES = {
  min: {
    badge: 'MOMENTO DE REFLEXIONAR',
    titleSingle: '{area} llegó al mínimo.',
    titleMultiple: '{areas} llegaron al mínimo.',
    subtitle:
      'Sostuviste el equilibrio {weeksText}. En los resultados verás qué decisiones te trajeron hasta aquí.',
    shortSingle: '{area} llegó al mínimo',
    shortMultiple: '{areas} llegaron al mínimo',
    chipSingle: '{area} al mínimo',
    chipMultiple: '{areas} al mínimo',
  },
  max: {
    badge: 'MOMENTO DE REFLEXIONAR',
    titleSingle: '{area} llegó al máximo.',
    titleMultiple: '{areas} llegaron al máximo.',
    subtitle:
      'Cuando un área ocupa todo el espacio, las demás se quedan con poco. Sostuviste el equilibrio {weeksText}.',
    shortSingle: '{area} llegó al máximo',
    shortMultiple: '{areas} llegaron al máximo',
    chipSingle: '{area} al máximo',
    chipMultiple: '{areas} al máximo',
  },
  mixed: {
    badge: 'MOMENTO DE REFLEXIONAR',
    title: 'Dos o más áreas llegaron a sus límites.',
    subtitle:
      'Cuando una prioridad crece sin pausa y otra se queda sin espacio, ambas alcanzan sus extremos. Sostuviste el equilibrio {weeksText}.',
    short: 'Límites alcanzados ({areas})',
    chip: 'Límites alcanzados',
  },
  semester: {
    badge: 'SEMESTRE COMPLETO',
    title: '¡Completaste el semestre!',
    subtitle:
      'Llegaste al final del semestre con las tres áreas dentro de sus límites. En los resultados verás cómo fuiste repartiendo.',
    short: 'Semestre completo',
    chip: 'Semestre completo',
  },
} as const;

export const CEDED_FEEDBACK_TEMPLATES = {
  single: '{area} fue el área que más veces quedó en segundo plano: {count} de {total} decisiones.',
  tieTwo:
    '{areaA} y {areaB} quedaron en segundo plano la misma cantidad de veces: {count} de {total} decisiones cada una.',
  tieAll:
    'Las tres áreas quedaron en segundo plano la misma cantidad de veces: {count} de {total} decisiones cada una.',
  none: 'En esta partida aún no se registraron decisiones.',
} as const;

export const END_CONTEXT_TEMPLATES = {
  limitMin: 'Al llegar al mínimo en {areas}, el margen para esa área se agotó en la semana {week}.',
  limitMax:
    'Al llegar al máximo en {areas}, esa área ocupó todo el espacio disponible en la semana {week}.',
  limitMixed: 'En la semana {week}, {areas} alcanzaron sus extremos al mismo tiempo.',
  semester: 'Completaste las {weeks} semanas manteniendo las tres áreas entre 1 y 99.',
} as const;

export const REBALANCE_FEEDBACK_TEMPLATES = {
  zero: 'No hubo decisiones de reequilibrio cuando alguna área entró en zona de riesgo.',
  one: 'Realizaste 1 decisión de reequilibrio al acercar hacia 50 un área que estaba en zona de riesgo.',
  many: 'Realizaste {count} decisiones de reequilibrio al acercar hacia 50 áreas que estaban en zona de riesgo.',
} as const;

export const REFLECTION_QUESTIONS = {
  limitMin: '¿En qué semana habrías repartido distinto para darle más espacio a {area}?',
  limitMax: '¿Qué te llevó a priorizar {area} hasta el límite y qué habrías ajustado antes?',
  limitTie: '¿Qué semana habría cambiado si hubieras alternado un poco más entre tus prioridades?',
  semester: '¿Qué criterio usaste en las semanas más exigentes para sostener las tres áreas?',
} as const;
