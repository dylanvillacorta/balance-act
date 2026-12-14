import { describe, expect, it } from 'vitest';
import {
  addActiveMs,
  applyGameDecision,
  completeGame,
  createNewGame,
  formatDuration,
  formatSeconds,
  getResumeState,
  getStartDestination,
} from '../../src/logic';
import { DECK } from '../../src/shared/deck';

function fixedRng(): () => number {
  let i = 0;
  const seq = [0.1, 0.3, 0.7, 0.2, 0.5, 0.9, 0.4, 0.8];
  return () => seq[i++ % seq.length];
}

describe('game y session', () => {
  it('crea una partida nueva en 50/50/50 con la primera carta ya elegida', () => {
    const game = createNewGame({ mood: 3, stress: 2 }, DECK, fixedRng(), {
      id: 'g-1',
      startedAt: '2026-11-14T10:00:00.000Z',
    });

    expect(game.values).toEqual({ studies: 50, friends: 50, rest: 50 });
    expect(game.weeksPlayed).toBe(0);
    expect(game.status).toBe('in_progress');
    expect(game.pendingCardId).toMatch(/^c0[1-8]$/);
    expect(game.decisions).toEqual([]);
  });

  it('aplica decisiones, actualiza métricas, acumula activeMs y cierra con POST', () => {
    const rng = fixedRng();
    let game = createNewGame({ mood: 4, stress: 2 }, DECK, rng, { id: 'g-2' });

    const card1 = DECK.find((c) => c.id === game.pendingCardId)!;
    game = applyGameDecision(game, card1, 'left', 4000, DECK, rng);
    game = addActiveMs(game, 5500);

    expect(game.weeksPlayed).toBe(1);
    expect(game.decisions).toHaveLength(1);
    expect(game.decisions[0].cardId).toBe(card1.id);
    expect(game.decisions[0].side).toBe('left');
    expect(game.activeMs).toBe(5500);
    expect(game.meanDecisionMs).toBe(4000);
    expect(game.pendingCardId).not.toBeNull();
    expect(game.pendingCardId).not.toBe(card1.id);

    const card2 = DECK.find((c) => c.id === game.pendingCardId)!;
    game = applyGameDecision(game, card2, 'right', 6000, DECK, rng);
    expect(game.meanDecisionMs).toBe(5000);

    const completed = completeGame(game, { mood: 3, stress: 3 }, '2026-11-14T10:10:00.000Z');
    expect(completed.status).toBe('completed');
    expect(completed.post).toEqual({ mood: 3, stress: 3 });
    expect(completed.endedAt).toBe('2026-11-14T10:10:00.000Z');
  });

  it('resuelve reanudación en GAME o POST y destino inicial GUIDE o PRE', () => {
    const rng = fixedRng();
    const inProgress = createNewGame({ mood: 3, stress: 3 }, DECK, rng, { id: 'g-3' });

    expect(getResumeState([inProgress])).toEqual({
      screen: 'GAME',
      game: inProgress,
      week: 1,
      cardId: inProgress.pendingCardId,
    });

    const endedPendingPost = {
      ...inProgress,
      weeksPlayed: 11,
      pendingCardId: null,
      endReason: 'limit' as const,
      limitHits: [{ area: 'rest' as const, extreme: 'min' as const }],
    };
    expect(getResumeState([endedPendingPost])).toEqual({
      screen: 'POST',
      game: endedPendingPost,
    });

    const completed = completeGame(endedPendingPost, { mood: 4, stress: 2 });
    expect(getResumeState([completed])).toBeNull();

    expect(getStartDestination({ hasSeenGuide: false })).toBe('GUIDE');
    expect(getStartDestination({ hasSeenGuide: true })).toBe('PRE');
  });

  it('formatea duración de partida y tiempo medio por decisión', () => {
    expect(formatDuration(320_000)).toBe('5 min 20 s');
    expect(formatDuration(45_000)).toBe('45 s');
    expect(formatDuration(null)).toBe('—');
    expect(formatSeconds(8400)).toBe('8.4 s');
    expect(formatSeconds(null)).toBe('—');
  });
});
