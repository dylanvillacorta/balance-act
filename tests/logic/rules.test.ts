import { describe, expect, it } from 'vitest';
import {
  applyDecision,
  checkEnd,
  getAreaStatus,
  getDirection,
  getTierForWeek,
  isRebalance,
  pickNextCard,
  validateDeck,
} from '../../src/logic';
import { DECK } from '../../src/shared/deck';
import type { CardDefinition } from '../../src/shared/types';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('rules: applyDecision y getAreaStatus', () => {
  it('suma deltas y acota los valores a 0..100', () => {
    expect(
      applyDecision({ studies: 50, friends: 90, rest: 10 }, { studies: 10, friends: 20, rest: -15 }),
    ).toEqual({ studies: 60, friends: 100, rest: 0 });
  });

  it('clasifica correctamente cada rango de valor en getAreaStatus', () => {
    expect(getAreaStatus(0)).toBe('min');
    expect(getAreaStatus(1)).toBe('risk_low');
    expect(getAreaStatus(20)).toBe('risk_low');
    expect(getAreaStatus(21)).toBe('balanced');
    expect(getAreaStatus(50)).toBe('balanced');
    expect(getAreaStatus(79)).toBe('balanced');
    expect(getAreaStatus(80)).toBe('risk_high');
    expect(getAreaStatus(99)).toBe('risk_high');
    expect(getAreaStatus(100)).toBe('max');
  });

  it('calcula las pistas de dirección sin exponer magnitud', () => {
    expect(getDirection({ studies: 15, friends: -5, rest: 0 })).toEqual({
      studies: 'up',
      friends: 'down',
      rest: 'same',
    });
  });
});

describe('rules: checkEnd', () => {
  it('termina por extremo cuando una o varias áreas llegan a 0 o 100', () => {
    expect(checkEnd({ studies: 100, friends: 40, rest: 0 }, 8)).toEqual({
      endReason: 'limit',
      limitHits: [
        { area: 'studies', extreme: 'max' },
        { area: 'rest', extreme: 'min' },
      ],
    });
  });

  it('termina como semestre completo en la semana 16 si no hay extremos', () => {
    expect(checkEnd({ studies: 60, friends: 45, rest: 50 }, 16)).toEqual({
      endReason: 'semester',
      limitHits: [],
    });
  });

  it('en la semana 16, alcanzar un extremo cuenta como fin por extremo y no semestre', () => {
    expect(checkEnd({ studies: 70, friends: 40, rest: 0 }, 16)).toEqual({
      endReason: 'limit',
      limitHits: [{ area: 'rest', extreme: 'min' }],
    });
  });

  it('sigue en curso antes de la semana 16 si ninguna área llegó a un extremo', () => {
    expect(checkEnd({ studies: 20, friends: 80, rest: 50 }, 15)).toEqual({
      endReason: null,
      limitHits: [],
    });
  });
});

describe('rules: tramos, elección de cartas con pesos y reequilibrio', () => {
  it('asigna el tramo correcto por semana', () => {
    for (let w = 1; w <= 5; w++) expect(getTierForWeek(w)).toBe(1);
    for (let w = 6; w <= 11; w++) expect(getTierForWeek(w)).toBe(2);
    for (let w = 12; w <= 16; w++) expect(getTierForWeek(w)).toBe(3);
  });

  it('no repite cartas y elige siempre del tramo de la semana con semilla fija', () => {
    const rng = createSeededRng(42);
    const usedIds: string[] = [];
    const values = { studies: 50, friends: 50, rest: 50 };

    for (let week = 1; week <= 16; week++) {
      const card = pickNextCard(DECK, usedIds, week, values, rng);
      expect(card).not.toBeNull();
      expect(card!.tier).toBe(getTierForWeek(week));
      expect(usedIds).not.toContain(card!.id);
      usedIds.push(card!.id);
    }

    expect(new Set(usedIds).size).toBe(16);
  });

  it('da peso 2 a cartas que afectan un área en zona de riesgo y peso 1 a las demás', () => {
    const riskCard: CardDefinition = {
      id: 't1',
      tier: 1,
      situation: 'Afecta descanso.',
      left: { label: 'Subir descanso', delta: { studies: -5, friends: 0, rest: 10 } },
      right: { label: 'Bajar descanso', delta: { studies: 5, friends: 0, rest: -10 } },
    };
    const neutralCard: CardDefinition = {
      id: 't2',
      tier: 1,
      situation: 'No afecta descanso.',
      left: { label: 'Subir estudios', delta: { studies: 10, friends: -5, rest: 0 } },
      right: { label: 'Subir amigos', delta: { studies: -5, friends: 10, rest: 0 } },
    };
    const miniDeck = [neutralCard, riskCard];
    const riskValues = { studies: 50, friends: 50, rest: 15 };

    // Total weight = 1 (neutralCard) + 2 (riskCard) = 3.
    // roll in [0, 1) -> neutralCard; roll in [1, 3) -> riskCard.
    expect(pickNextCard(miniDeck, [], 1, riskValues, () => 0.1)?.id).toBe('t2');
    expect(pickNextCard(miniDeck, [], 1, riskValues, () => 0.4)?.id).toBe('t1');
    expect(pickNextCard(miniDeck, [], 1, riskValues, () => 0.34)?.id).toBe('t1');
    expect(pickNextCard(miniDeck, [], 1, riskValues, () => 0.33)?.id).toBe('t2');
  });

  it('detecta reequilibrio solo cuando un área en riesgo se acerca a 50', () => {
    // Riesgo bajo (15) sube hacia 50 -> true
    expect(
      isRebalance({ studies: 50, friends: 50, rest: 15 }, { studies: 55, friends: 50, rest: 25 }),
    ).toBe(true);
    // Riesgo alto (85) baja hacia 50 -> true
    expect(
      isRebalance({ studies: 85, friends: 50, rest: 50 }, { studies: 75, friends: 55, rest: 50 }),
    ).toBe(true);
    // Riesgo bajo (15) baja aún más (5) -> false
    expect(
      isRebalance({ studies: 50, friends: 50, rest: 15 }, { studies: 60, friends: 50, rest: 5 }),
    ).toBe(false);
    // Ninguna en riesgo antes de decidir -> false
    expect(
      isRebalance({ studies: 25, friends: 75, rest: 50 }, { studies: 35, friends: 65, rest: 50 }),
    ).toBe(false);
  });
});

describe('rules: validateDeck', () => {
  it('rechaza mazos con cantidad incorrecta, IDs duplicados, longitudes o rangos inválidos', () => {
    const brokenDeck: CardDefinition[] = DECK.map((card, index) => {
      if (index === 0) {
        return { ...card, id: 'c02', situation: 'x'.repeat(141) };
      }
      if (index === 22) {
        return {
          ...card,
          left: { label: 'y'.repeat(49), delta: { studies: 15, friends: 0, rest: -15 } },
        };
      }
      return card;
    }).slice(0, 23);

    const result = validateDeck(brokenDeck);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(5);
  });
});
