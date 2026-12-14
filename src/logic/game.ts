import type {
  AreaId,
  CardDefinition,
  DecisionRecord,
  GameRecord,
  LikertPair,
  OptionSide,
} from '../shared/types';
import { AREA_IDS, createInitialAreaValues } from './constants';
import { applyDecision, checkEnd, isRebalance, pickNextCard } from './rules';

export interface CreateGameOptions {
  id?: string;
  startedAt?: string;
}

function generateGameId(rng: () => number): string {
  const rand = Math.floor(rng() * 1_000_000)
    .toString(36)
    .padStart(4, '0');
  return `game-${Date.now().toString(36)}-${rand}`;
}

/**
 * Crea una partida nueva a partir del autorreporte inicial (`PRE`) y elige la primera carta.
 */
export function createNewGame(
  pre: LikertPair,
  deck: readonly CardDefinition[],
  rng: () => number,
  options: CreateGameOptions = {},
): GameRecord {
  const values = createInitialAreaValues();
  const firstCard = pickNextCard(deck, [], 1, values, rng);

  return {
    id: options.id ?? generateGameId(rng),
    startedAt: options.startedAt ?? new Date().toISOString(),
    endedAt: null,
    status: 'in_progress',
    pre: { ...pre },
    post: null,
    values,
    weeksPlayed: 0,
    pendingCardId: firstCard ? firstCard.id : null,
    decisions: [],
    endReason: null,
    limitHits: [],
    cededCounts: { studies: 0, friends: 0, rest: 0 },
    rebalanceCount: 0,
    activeMs: 0,
    meanDecisionMs: null,
  };
}

/**
 * Aplica una decisión sobre la carta actual y devuelve un nuevo `GameRecord` actualizado
 * con `DecisionRecord`, `cededCounts`, `rebalanceCount`, fin de partida y siguiente carta elegida.
 */
export function applyGameDecision(
  game: GameRecord,
  card: CardDefinition,
  side: OptionSide,
  decisionMs: number,
  deck: readonly CardDefinition[],
  rng: () => number,
): GameRecord {
  if (game.endReason !== null || game.status === 'completed') {
    throw new Error('No se puede aplicar una decisión a una partida ya terminada.');
  }

  const week = game.weeksPlayed + 1;
  const before = { ...game.values };
  const delta = { ...card[side].delta };
  const after = applyDecision(before, delta);
  const ceded: AreaId[] = AREA_IDS.filter((area) => delta[area] < 0);
  const rebalance = isRebalance(before, after);
  const safeDecisionMs = Math.max(0, Math.round(decisionMs));

  const decision: DecisionRecord = {
    week,
    cardId: card.id,
    side,
    before,
    delta,
    after,
    ceded,
    rebalance,
    decisionMs: safeDecisionMs,
  };

  const decisions = [...game.decisions, decision];
  const { endReason, limitHits } = checkEnd(after, week);

  const cededCounts: Record<AreaId, number> = {
    studies: game.cededCounts.studies + (ceded.includes('studies') ? 1 : 0),
    friends: game.cededCounts.friends + (ceded.includes('friends') ? 1 : 0),
    rest: game.cededCounts.rest + (ceded.includes('rest') ? 1 : 0),
  };

  const rebalanceCount = game.rebalanceCount + (rebalance ? 1 : 0);
  const totalDecisionMs = decisions.reduce((sum, d) => sum + d.decisionMs, 0);
  const meanDecisionMs = decisions.length > 0 ? totalDecisionMs / decisions.length : null;

  let pendingCardId: string | null = null;
  if (endReason === null) {
    const usedIds = decisions.map((d) => d.cardId);
    const nextCard = pickNextCard(deck, usedIds, week + 1, after, rng);
    pendingCardId = nextCard ? nextCard.id : null;
  }

  return {
    ...game,
    values: after,
    weeksPlayed: week,
    pendingCardId,
    decisions,
    endReason,
    limitHits,
    cededCounts,
    rebalanceCount,
    meanDecisionMs,
  };
}

/**
 * Suma tiempo activo de juego (ms) excluyendo pausas.
 */
export function addActiveMs(game: GameRecord, elapsedMs: number): GameRecord {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return game;
  }
  return {
    ...game,
    activeMs: game.activeMs + Math.round(elapsedMs),
  };
}

/**
 * Cierra la partida con el autorreporte final (`POST`) y la marca como `completed`.
 */
export function completeGame(
  game: GameRecord,
  post: LikertPair,
  endedAt?: string,
): GameRecord {
  return {
    ...game,
    status: 'completed',
    post: { ...post },
    endedAt: endedAt ?? new Date().toISOString(),
  };
}
