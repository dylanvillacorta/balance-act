import { AREA_IDS, AREA_LABELS, AreaStatus } from '../../logic';
import { DECK } from '../../shared/deck';
import { AreaId, OptionSide } from '../../shared/types';

export interface AreaMeta {
  id: AreaId;
  name: string;
  short: string;
  colorToken: string;
  tintBgToken: string;
}

export const AREA_META: Record<AreaId, AreaMeta> = {
  studies: {
    id: 'studies',
    name: AREA_LABELS.studies,
    short: 'E',
    colorToken: 'var(--color-area-studies)',
    tintBgToken: 'var(--color-area-studies-bg)',
  },
  friends: {
    id: 'friends',
    name: AREA_LABELS.friends,
    short: 'A',
    colorToken: 'var(--color-area-friends)',
    tintBgToken: 'var(--color-area-friends-bg)',
  },
  rest: {
    id: 'rest',
    name: AREA_LABELS.rest,
    short: 'D',
    colorToken: 'var(--color-area-rest)',
    tintBgToken: 'var(--color-area-rest-bg)',
  },
};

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

export function getMostCededAreas(cededCounts: Record<AreaId, number>): AreaId[] {
  const max = Math.max(cededCounts.studies, cededCounts.friends, cededCounts.rest);
  if (max <= 0) {
    return [];
  }
  return AREA_IDS.filter((area) => cededCounts[area] === max);
}

export function formatAreaList(areas: AreaId[]): string {
  if (areas.length === 0) return '—';
  if (areas.length === 1) return AREA_META[areas[0]].name;
  if (areas.length === 2) {
    return `${AREA_META[areas[0]].name} y ${AREA_META[areas[1]].name}`;
  }
  return `${AREA_META[areas[0]].name}, ${AREA_META[areas[1]].name} y ${AREA_META[areas[2]].name}`;
}

export function getCardSummary(
  cardId: string,
  side: OptionSide,
): { situation: string; optionLabel: string } {
  const card = DECK.find((c) => c.id === cardId);
  if (!card) {
    return {
      situation: `Situación de la semana (${cardId})`,
      optionLabel: side === 'left' ? 'Opción A' : 'Opción B',
    };
  }
  return {
    situation: card.situation,
    optionLabel: card[side].label,
  };
}
