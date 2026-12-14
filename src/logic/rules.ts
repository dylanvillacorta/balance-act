import type {
  AreaDelta,
  AreaId,
  AreaValues,
  CardDefinition,
  CardOption,
  EndReason,
  LimitHit,
} from '../shared/types';
import {
  AREA_IDS,
  CARDS_PER_TIER,
  DECK_SIZE,
  INITIAL_AREA_VALUE,
  MAX_AREA_VALUE,
  MAX_WEEKS,
  MIN_AREA_VALUE,
  OPTION_LABEL_MAX_LENGTH,
  RISK_HIGH_MIN,
  RISK_LOW_MAX,
  SITUATION_MAX_LENGTH,
} from './constants';

export type AreaStatus = 'min' | 'risk_low' | 'balanced' | 'risk_high' | 'max';
export type DirectionHint = 'up' | 'down' | 'same';
export type AreaDirections = Record<AreaId, DirectionHint>;

export interface EndCheckResult {
  endReason: EndReason | null;
  limitHits: LimitHit[];
}

export interface DeckValidationResult {
  valid: boolean;
  errors: string[];
}

function clampAreaValue(value: number): number {
  return Math.max(MIN_AREA_VALUE, Math.min(MAX_AREA_VALUE, Math.round(value)));
}

/**
 * Indica si un valor está en zona de riesgo (`<= 20` o `>= 80`).
 */
export function isRiskValue(value: number): boolean {
  return value <= RISK_LOW_MAX || value >= RISK_HIGH_MIN;
}

/**
 * Aplica los deltas de una opción sobre los valores actuales, acotando cada área a `0..100`.
 */
export function applyDecision(values: AreaValues, delta: AreaDelta): AreaValues {
  return {
    studies: clampAreaValue(values.studies + delta.studies),
    friends: clampAreaValue(values.friends + delta.friends),
    rest: clampAreaValue(values.rest + delta.rest),
  };
}

/**
 * Devuelve el estado textual de un área según su valor en `0..100`.
 */
export function getAreaStatus(value: number): AreaStatus {
  if (value <= MIN_AREA_VALUE) return 'min';
  if (value <= RISK_LOW_MAX) return 'risk_low';
  if (value >= MAX_AREA_VALUE) return 'max';
  if (value >= RISK_HIGH_MIN) return 'risk_high';
  return 'balanced';
}

/**
 * Devuelve la pista de dirección (`up`, `down`, `same`) para cada área a partir de un delta.
 */
export function getDirection(delta: AreaDelta): AreaDirections {
  const mapDelta = (d: number): DirectionHint => {
    if (d > 0) return 'up';
    if (d < 0) return 'down';
    return 'same';
  };

  return {
    studies: mapDelta(delta.studies),
    friends: mapDelta(delta.friends),
    rest: mapDelta(delta.rest),
  };
}

/**
 * Evalúa si la partida terminó por extremo (`0` o `100`) o por completar 16 semanas.
 * Los extremos tienen prioridad sobre el semestre completo (incluso en la semana 16).
 */
export function checkEnd(values: AreaValues, weeksPlayed: number): EndCheckResult {
  const limitHits: LimitHit[] = [];

  for (const area of AREA_IDS) {
    const val = values[area];
    if (val <= MIN_AREA_VALUE) {
      limitHits.push({ area, extreme: 'min' });
    } else if (val >= MAX_AREA_VALUE) {
      limitHits.push({ area, extreme: 'max' });
    }
  }

  if (limitHits.length > 0) {
    return { endReason: 'limit', limitHits };
  }

  if (weeksPlayed >= MAX_WEEKS) {
    return { endReason: 'semester', limitHits: [] };
  }

  return { endReason: null, limitHits: [] };
}

/**
 * Devuelve el tramo de intensidad (`1`, `2` o `3`) correspondiente a la semana (`1..16`).
 */
export function getTierForWeek(week: number): 1 | 2 | 3 {
  if (week <= 5) return 1;
  if (week <= 11) return 2;
  return 3;
}

/**
 * Indica si la decisión fue un reequilibrio: había al menos un área en zona de riesgo
 * antes de decidir y esa área quedó más cerca de 50 tras aplicar la decisión.
 */
export function isRebalance(before: AreaValues, after: AreaValues): boolean {
  return AREA_IDS.some((area) => {
    if (!isRiskValue(before[area])) {
      return false;
    }
    const distBefore = Math.abs(before[area] - INITIAL_AREA_VALUE);
    const distAfter = Math.abs(after[area] - INITIAL_AREA_VALUE);
    return distAfter < distBefore;
  });
}

function cardTouchesRiskArea(card: CardDefinition, values: AreaValues): boolean {
  return AREA_IDS.some((area) => {
    if (!isRiskValue(values[area])) {
      return false;
    }
    return card.left.delta[area] !== 0 || card.right.delta[area] !== 0;
  });
}

/**
 * Elige una carta no usada del tramo correspondiente a la semana, con peso 2 para cartas
 * que afectan a un área en zona de riesgo y peso 1 para las demás.
 */
export function pickNextCard(
  deck: readonly CardDefinition[],
  usedIds: readonly string[] | ReadonlySet<string>,
  week: number,
  values: AreaValues,
  rng: () => number,
): CardDefinition | null {
  const usedSet = usedIds instanceof Set ? usedIds : new Set(usedIds);
  const tier = getTierForWeek(week);
  const candidates = deck.filter((card) => card.tier === tier && !usedSet.has(card.id));

  if (candidates.length === 0) {
    return null;
  }

  const weights = candidates.map((card) => (cardTouchesRiskArea(card, values) ? 2 : 1));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const roll = Math.max(0, Math.min(0.999999999999, rng())) * totalWeight;

  let cumulative = 0;
  for (let i = 0; i < candidates.length; i++) {
    cumulative += weights[i];
    if (roll < cumulative) {
      return candidates[i];
    }
  }

  return candidates[candidates.length - 1];
}

function validateOption(
  option: CardOption,
  sideLabel: string,
  cardId: string,
  tier: 1 | 2 | 3,
  errors: string[],
): void {
  const trimmedLabel = option.label.trim();
  if (trimmedLabel.length === 0) {
    errors.push(`Carta ${cardId} (${sideLabel}): la etiqueta está vacía.`);
  } else if (option.label.length > OPTION_LABEL_MAX_LENGTH) {
    errors.push(
      `Carta ${cardId} (${sideLabel}): la etiqueta supera ${OPTION_LABEL_MAX_LENGTH} caracteres (${option.label.length}).`,
    );
  }

  let hasPositive = false;
  let hasNegative = false;

  const minAbs = tier === 1 ? 5 : tier === 2 ? 10 : 15;
  const maxAbs = tier === 1 ? 10 : tier === 2 ? 15 : 20;

  for (const area of AREA_IDS) {
    const d = option.delta[area];
    if (!Number.isInteger(d) || d % 5 !== 0) {
      errors.push(`Carta ${cardId} (${sideLabel}): delta de ${area} (${d}) no es múltiplo de 5.`);
      continue;
    }

    if (d > 0) hasPositive = true;
    if (d < 0) hasNegative = true;

    if (tier === 3 && d === 0) {
      errors.push(`Carta ${cardId} (${sideLabel}): en tramo 3 ${area} debe tener delta distinto de 0.`);
    }

    if (d !== 0) {
      const absD = Math.abs(d);
      if (absD < minAbs || absD > maxAbs) {
        errors.push(
          `Carta ${cardId} (${sideLabel}): delta de ${area} (${d}) fuera de rango para tramo ${tier} (±${minAbs}..±${maxAbs}).`,
        );
      }
    }
  }

  if (!hasPositive) {
    errors.push(`Carta ${cardId} (${sideLabel}): debe tener al menos un área que sube.`);
  }
  if (!hasNegative) {
    errors.push(`Carta ${cardId} (${sideLabel}): debe tener al menos un área que baja.`);
  }
}

/**
 * Valida que el mazo cumpla todas las reglas de §5 y §10:
 * 24 cartas, 8 por tramo, IDs únicos, longitudes máximas, deltas múltiplos de 5 en rango,
 * al menos un área que sube y una que baja por opción, y en tramo 3 las tres áreas != 0.
 */
export function validateDeck(deck: readonly CardDefinition[]): DeckValidationResult {
  const errors: string[] = [];

  if (deck.length !== DECK_SIZE) {
    errors.push(`El mazo debe tener ${DECK_SIZE} cartas (tiene ${deck.length}).`);
  }

  const seenIds = new Set<string>();
  const tierCounts: Record<1 | 2 | 3, number> = { 1: 0, 2: 0, 3: 0 };

  for (const card of deck) {
    if (!card.id || card.id.trim().length === 0) {
      errors.push('Hay una carta sin identificador.');
    } else if (seenIds.has(card.id)) {
      errors.push(`Identificador duplicado: ${card.id}.`);
    } else {
      seenIds.add(card.id);
    }

    if (card.tier !== 1 && card.tier !== 2 && card.tier !== 3) {
      errors.push(`Carta ${card.id}: tramo inválido (${String(card.tier)}).`);
      continue;
    }
    tierCounts[card.tier] += 1;

    const trimmedSit = card.situation.trim();
    if (trimmedSit.length === 0) {
      errors.push(`Carta ${card.id}: la situación está vacía.`);
    } else if (card.situation.length > SITUATION_MAX_LENGTH) {
      errors.push(
        `Carta ${card.id}: la situación supera ${SITUATION_MAX_LENGTH} caracteres (${card.situation.length}).`,
      );
    }

    validateOption(card.left, 'left', card.id, card.tier, errors);
    validateOption(card.right, 'right', card.id, card.tier, errors);
  }

  for (const tier of [1, 2, 3] as const) {
    if (tierCounts[tier] !== CARDS_PER_TIER) {
      errors.push(
        `El tramo ${tier} debe tener ${CARDS_PER_TIER} cartas (tiene ${tierCounts[tier]}).`,
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
