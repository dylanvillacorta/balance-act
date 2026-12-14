import {
  AreaId,
  AreaValues,
  GameRecord,
  LikertPair,
  OptionSide,
  UserSettings,
} from '../../shared/types';

// TODO B3: sustituir estos adaptadores por las funciones puras de src/logic/ y src/shared/ al integrar B3.

export type AreaStatus = 'min' | 'risk_low' | 'balanced' | 'risk_high' | 'max';

export interface AreaMeta {
  id: AreaId;
  name: string;
  short: string;
  colorHex: string;
  tintBg: string;
}

export const AREA_ORDER: AreaId[] = ['studies', 'friends', 'rest'];

export const AREA_META: Record<AreaId, AreaMeta> = {
  studies: {
    id: 'studies',
    name: 'Estudios',
    short: 'E',
    colorHex: '#16233F',
    tintBg: '#E6ECF7',
  },
  friends: {
    id: 'friends',
    name: 'Amigos',
    short: 'A',
    colorHex: '#E8A71C',
    tintBg: '#FEF7DF',
  },
  rest: {
    id: 'rest',
    name: 'Descanso',
    short: 'D',
    colorHex: '#7A6BD6',
    tintBg: '#E9E6FA',
  },
};

export function getAreaStatus(value: number): AreaStatus {
  if (value <= 0) return 'min';
  if (value <= 20) return 'risk_low';
  if (value >= 100) return 'max';
  if (value >= 80) return 'risk_high';
  return 'balanced';
}

export function getAreaStatusLabel(status: AreaStatus): string {
  switch (status) {
    case 'min':
      return 'Mínimo';
    case 'risk_low':
      return 'En riesgo · bajo';
    case 'risk_high':
      return 'En riesgo · alto';
    case 'max':
      return 'Máximo';
    default:
      return 'Equilibrio';
  }
}

export function getStartDestination(settings: UserSettings): 'GUIDE' | 'PRE' {
  return settings.hasSeenGuide ? 'PRE' : 'GUIDE';
}

export interface ResumeState {
  game: GameRecord;
  screen: 'GAME' | 'POST';
  week: number;
  cardId: string | null;
}

export function getResumeState(games: GameRecord[]): ResumeState | null {
  const active = games.find((g) => g.status === 'in_progress');
  if (!active) {
    return null;
  }
  if (active.endReason === null) {
    return {
      game: active,
      screen: 'GAME',
      week: Math.min(16, active.weeksPlayed + 1),
      cardId: active.pendingCardId,
    };
  }
  return {
    game: active,
    screen: 'POST',
    week: Math.max(1, active.weeksPlayed),
    cardId: null,
  };
}

export function createInitialGame(id: string, pre: LikertPair): GameRecord {
  const initialValues: AreaValues = { studies: 50, friends: 50, rest: 50 };
  return {
    id,
    startedAt: new Date().toISOString(),
    endedAt: null,
    status: 'in_progress',
    pre,
    post: null,
    values: initialValues,
    weeksPlayed: 0,
    pendingCardId: 'c01',
    decisions: [],
    endReason: null,
    limitHits: [],
    cededCounts: { studies: 0, friends: 0, rest: 0 },
    rebalanceCount: 0,
    activeMs: 0,
    meanDecisionMs: null,
  };
}

export function completeGamePost(game: GameRecord, post: LikertPair): GameRecord {
  return {
    ...game,
    status: 'completed',
    post,
    endedAt: game.endedAt ?? new Date().toISOString(),
  };
}

export function getMostCededAreas(cededCounts: Record<AreaId, number>): AreaId[] {
  const max = Math.max(cededCounts.studies, cededCounts.friends, cededCounts.rest);
  if (max <= 0) {
    return [];
  }
  return AREA_ORDER.filter((area) => cededCounts[area] === max);
}

export function formatAreaList(areas: AreaId[]): string {
  if (areas.length === 0) return '—';
  return areas.map((a) => AREA_META[a].name).join(' y ');
}

export function formatDurationMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) {
    return `${seconds} s`;
  }
  return `${minutes} min ${String(seconds).padStart(2, '0')} s`;
}

export function formatDecisionMs(ms: number | null): string {
  if (ms === null || Number.isNaN(ms)) {
    return '—';
  }
  return `${(ms / 1000).toFixed(1)} s`;
}

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function formatShortDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  const day = date.getDate();
  const month = MONTHS_ES[date.getMonth()] ?? '';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} · ${hh}:${mm}`;
}

export function formatProfileLastActive(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Actividad reciente';
  }
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  if (sameDay) return `Hoy · ${hh}:${mm}`;
  if (isYesterday) return `Ayer · ${hh}:${mm}`;
  return formatShortDateTime(iso);
}

export function getClosureBadgeText(game: GameRecord): string {
  if (game.endReason === 'semester') {
    return 'Semestre completo';
  }
  if (game.limitHits.length > 0) {
    const first = game.limitHits[0];
    const areaName = AREA_META[first.area].name;
    const suffix = first.extreme === 'min' ? 'al mínimo' : 'al máximo';
    return `${areaName} ${suffix}`;
  }
  return '—';
}

export function getClosureHeadline(game: GameRecord): string {
  if (game.endReason === 'semester') {
    return 'Semestre completo.';
  }
  if (game.limitHits.length > 0) {
    const first = game.limitHits[0];
    const areaName = AREA_META[first.area].name;
    const suffix = first.extreme === 'min' ? 'llegó al mínimo.' : 'llegó al máximo.';
    return `${areaName} ${suffix}`;
  }
  return 'Partida finalizada.';
}

export interface FeedbackCopy {
  main: string;
  reflection: string;
  detailNote: string;
}

export function buildFeedback(game: GameRecord): FeedbackCopy {
  const totalDecisions = game.decisions.length;
  const mostCeded = getMostCededAreas(game.cededCounts);
  const mostCededName = mostCeded.length > 0 ? formatAreaList(mostCeded) : 'ninguna';
  const mostCededCount = mostCeded.length > 0 ? game.cededCounts[mostCeded[0]] : 0;

  if (game.endReason === 'semester') {
    return {
      main:
        mostCeded.length > 0
          ? `${mostCededName} fue el área que más veces cediste (${mostCededCount} de ${totalDecisions}), y aun así se mantuvo dentro de sus límites.`
          : 'Sostuviste las tres áreas dentro de sus límites durante todo el semestre.',
      reflection: 'Para pensar: ¿qué te ayudó a notar a tiempo cuándo un área necesitaba atención?',
      detailNote:
        'No hay una forma correcta de repartir el tiempo; lo útil es notar hacia dónde se inclinan tus decisiones.',
    };
  }

  return {
    main:
      mostCeded.length > 0
        ? `${mostCededName} fue el área que más veces quedó en segundo plano: ${mostCededCount} de ${totalDecisions} decisiones.`
        : 'Una de las áreas alcanzó un límite antes de completar las 16 semanas.',
    reflection: 'Para pensar: ¿en qué semana habrías repartido distinto?',
    detailNote:
      'No hay una forma correcta de repartir el tiempo; lo útil es notar hacia dónde se inclinan tus decisiones.',
  };
}

export function getCardSummary(
  cardId: string,
  side: OptionSide,
): { situation: string; optionLabel: string } {
  // TODO B3: leer de src/shared/deck.ts cuando B3 esté integrado.
  return {
    situation: `Situación de la semana (${cardId})`,
    optionLabel: side === 'left' ? 'Opción A' : 'Opción B',
  };
}
