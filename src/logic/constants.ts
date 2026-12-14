import type { AreaId, AreaValues } from '../shared/types';

export const AREA_IDS: readonly AreaId[] = ['studies', 'friends', 'rest'] as const;

export const AREA_LABELS: Record<AreaId, string> = {
  studies: 'Estudios',
  friends: 'Amigos',
  rest: 'Descanso',
};

export const AREA_SHORT_LABELS: Record<AreaId, string> = {
  studies: 'E',
  friends: 'A',
  rest: 'D',
};

export const INITIAL_AREA_VALUE = 50;
export const MIN_AREA_VALUE = 0;
export const MAX_AREA_VALUE = 100;
export const RISK_LOW_MAX = 20;
export const RISK_HIGH_MIN = 80;
export const MAX_WEEKS = 16;

export const DECK_SIZE = 24;
export const CARDS_PER_TIER = 8;
export const SITUATION_MAX_LENGTH = 140;
export const OPTION_LABEL_MAX_LENGTH = 48;

export function createInitialAreaValues(): AreaValues {
  return {
    studies: INITIAL_AREA_VALUE,
    friends: INITIAL_AREA_VALUE,
    rest: INITIAL_AREA_VALUE,
  };
}
