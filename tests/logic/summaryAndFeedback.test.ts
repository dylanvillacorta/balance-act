import { describe, expect, it } from 'vitest';
import { buildFeedback, getClosureCopy, summarizeGame } from '../../src/logic';
import type { DecisionRecord, GameRecord } from '../../src/shared/types';

const FORBIDDEN_WORDS = /\b(ganaste|perdiste|mal|bien)\b/i;

function makeDecision(
  week: number,
  ceded: ('studies' | 'friends' | 'rest')[],
  rebalance = false,
  decisionMs = 5000,
): DecisionRecord {
  return {
    week,
    cardId: `c${String(week).padStart(2, '0')}`,
    side: 'left',
    before: { studies: 50, friends: 50, rest: 50 },
    delta: {
      studies: ceded.includes('studies') ? -10 : 10,
      friends: ceded.includes('friends') ? -10 : 0,
      rest: ceded.includes('rest') ? -10 : 0,
    },
    after: { studies: 50, friends: 50, rest: 50 },
    ceded,
    rebalance,
    decisionMs,
  };
}

describe('summary y feedback', () => {
  it('calcula conteos de áreas cedidas, empates, reequilibrio y media de tiempo', () => {
    const decisions = [
      makeDecision(1, ['rest'], false, 4000),
      makeDecision(2, ['friends'], true, 6000),
      makeDecision(3, ['rest', 'friends'], false, 8000),
    ];

    const summary = summarizeGame(decisions);
    expect(summary.cededCounts).toEqual({ studies: 0, friends: 2, rest: 2 });
    expect(summary.mostCededAreas).toEqual(['friends', 'rest']);
    expect(summary.rebalanceCount).toBe(1);
    expect(summary.meanDecisionMs).toBe(6000);
  });

  it('genera textos de cierre y retroalimentación sin palabras prohibidas para cada escenario', () => {
    const scenarios: Pick<GameRecord, 'decisions' | 'endReason' | 'limitHits' | 'weeksPlayed'>[] = [
      {
        weeksPlayed: 11,
        endReason: 'limit',
        limitHits: [{ area: 'rest', extreme: 'min' }],
        decisions: [makeDecision(1, ['rest'], true), makeDecision(2, ['rest'], false)],
      },
      {
        weeksPlayed: 8,
        endReason: 'limit',
        limitHits: [{ area: 'friends', extreme: 'max' }],
        decisions: [makeDecision(1, ['studies'], false), makeDecision(2, ['rest'], false)],
      },
      {
        weeksPlayed: 16,
        endReason: 'semester',
        limitHits: [],
        decisions: [
          makeDecision(1, ['studies'], true),
          makeDecision(2, ['friends'], true),
          makeDecision(3, ['rest'], false),
        ],
      },
    ];

    for (const scenario of scenarios) {
      const closure = getClosureCopy(scenario);
      const feedback = buildFeedback(scenario);

      expect(closure.title.length).toBeGreaterThan(0);
      expect(closure.subtitle.length).toBeGreaterThan(0);
      expect(feedback.question).toContain('¿');
      expect(feedback.fullText).not.toMatch(FORBIDDEN_WORDS);
      expect(feedback.question).not.toMatch(FORBIDDEN_WORDS);
      expect(closure.title).not.toMatch(FORBIDDEN_WORDS);
      expect(closure.subtitle).not.toMatch(FORBIDDEN_WORDS);
    }

    const tieFeedback = buildFeedback(scenarios[2]);
    expect(tieFeedback.cededLine).toContain('Las tres áreas');
    expect(tieFeedback.rebalanceLine).toContain('2 decisiones de reequilibrio');

    const mixedScenario: Pick<GameRecord, 'decisions' | 'endReason' | 'limitHits' | 'weeksPlayed'> = {
      weeksPlayed: 9,
      endReason: 'limit',
      limitHits: [
        { area: 'studies', extreme: 'max' },
        { area: 'rest', extreme: 'min' },
      ],
      decisions: [makeDecision(1, ['rest'], false)],
    };
    const mixedClosure = getClosureCopy(mixedScenario);
    const mixedFeedback = buildFeedback(mixedScenario);
    expect(mixedClosure.title).toContain('límites');
    expect(mixedFeedback.fullText).not.toMatch(FORBIDDEN_WORDS);
    expect(mixedFeedback.question).not.toMatch(FORBIDDEN_WORDS);
  });
});
