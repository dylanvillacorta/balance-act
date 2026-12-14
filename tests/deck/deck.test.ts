import { describe, expect, it } from 'vitest';
import { applyGameDecision, createNewGame, validateDeck } from '../../src/logic';
import { DECK } from '../../src/shared/deck';

const FORBIDDEN_WORDS = /\b(ganaste|perdiste|mal|bien)\b/i;

describe('mazo oficial de 24 cartas', () => {
  it('cumple todas las reglas estructurales y de rangos de validateDeck', () => {
    const result = validateDeck(DECK);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it('usa identificadores c01 a c24 y no incluye illustrationId', () => {
    const ids = DECK.map((c) => c.id);
    const expectedIds = Array.from({ length: 24 }, (_, i) => `c${String(i + 1).padStart(2, '0')}`);
    expect(ids).toEqual(expectedIds);

    for (const card of DECK) {
      expect('illustrationId' in card).toBe(false);
      expect(card.situation).not.toMatch(FORBIDDEN_WORDS);
      expect(card.left.label).not.toMatch(FORBIDDEN_WORDS);
      expect(card.right.label).not.toMatch(FORBIDDEN_WORDS);
    }
  });

  it('permite jugar una partida completa de 16 semanas sin repetir cartas ni agotar el tramo', () => {
    let state = 12345;
    const rng = () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 0x100000000;
    };

    let game = createNewGame({ mood: 3, stress: 2 }, DECK, rng, { id: 'sim-1' });
    const seen = new Set<string>();

    while (game.endReason === null && game.weeksPlayed < 16) {
      expect(game.pendingCardId).not.toBeNull();
      const card = DECK.find((c) => c.id === game.pendingCardId)!;
      expect(seen.has(card.id)).toBe(false);
      seen.add(card.id);

      const side = game.weeksPlayed % 2 === 0 ? 'left' : 'right';
      game = applyGameDecision(game, card, side, 3500, DECK, rng);
    }

    expect(game.endReason).not.toBeNull();
    expect(seen.size).toBe(game.weeksPlayed);
  });
});
