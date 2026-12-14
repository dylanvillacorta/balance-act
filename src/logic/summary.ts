import {
  CEDED_FEEDBACK_TEMPLATES,
  CLOSURE_TEMPLATES,
  END_CONTEXT_TEMPLATES,
  FEEDBACK_AREA_NAMES,
  REBALANCE_FEEDBACK_TEMPLATES,
  REFLECTION_QUESTIONS,
} from '../shared/feedback';
import type { AreaId, DecisionRecord, GameRecord } from '../shared/types';
import { AREA_IDS } from './constants';

export interface GameSummaryStats {
  cededCounts: Record<AreaId, number>;
  mostCededAreas: AreaId[];
  rebalanceCount: number;
  meanDecisionMs: number | null;
}

export interface ClosureCopy {
  badge: string;
  title: string;
  subtitle: string;
  shortLabel: string;
  chipLabel: string;
}

export interface FeedbackOutput {
  cededLine: string;
  endLine: string;
  rebalanceLine: string;
  question: string;
  fullText: string;
}

function joinSpanishList(items: readonly string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} y ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

function formatWeeksText(weeks: number): string {
  return weeks === 1 ? '1 semana' : `${weeks} semanas`;
}

/**
 * Resume las métricas de una lista de decisiones: conteo de áreas cedidas,
 * área(s) más cedida(s), decisiones de reequilibrio y tiempo medio por decisión.
 */
export function summarizeGame(decisions: readonly DecisionRecord[]): GameSummaryStats {
  const cededCounts: Record<AreaId, number> = {
    studies: 0,
    friends: 0,
    rest: 0,
  };

  let rebalanceCount = 0;
  let totalDecisionMs = 0;

  for (const decision of decisions) {
    for (const area of AREA_IDS) {
      if (decision.delta[area] < 0) {
        cededCounts[area] += 1;
      }
    }
    if (decision.rebalance) {
      rebalanceCount += 1;
    }
    totalDecisionMs += decision.decisionMs;
  }

  const maxCeded = Math.max(cededCounts.studies, cededCounts.friends, cededCounts.rest);
  const mostCededAreas: AreaId[] =
    maxCeded > 0 ? AREA_IDS.filter((area) => cededCounts[area] === maxCeded) : [];

  const meanDecisionMs = decisions.length > 0 ? totalDecisionMs / decisions.length : null;

  return {
    cededCounts,
    mostCededAreas,
    rebalanceCount,
    meanDecisionMs,
  };
}

/**
 * Devuelve los textos de cierre para `GAME` (pantalla de cierre), `POST`, `RESULTS` y `RECORDS`.
 */
export function getClosureCopy(
  game: Pick<GameRecord, 'endReason' | 'limitHits' | 'weeksPlayed'>,
): ClosureCopy {
  const weeksText = formatWeeksText(game.weeksPlayed);

  if (game.endReason === 'semester' || game.limitHits.length === 0) {
    return {
      badge: CLOSURE_TEMPLATES.semester.badge,
      title: CLOSURE_TEMPLATES.semester.title,
      subtitle: CLOSURE_TEMPLATES.semester.subtitle,
      shortLabel: CLOSURE_TEMPLATES.semester.short,
      chipLabel: CLOSURE_TEMPLATES.semester.chip,
    };
  }

  const allMin = game.limitHits.every((h) => h.extreme === 'min');
  const allMax = game.limitHits.every((h) => h.extreme === 'max');
  const hitNames = game.limitHits.map((h) => FEEDBACK_AREA_NAMES[h.area]);
  const joinedNames = joinSpanishList(hitNames);

  if (allMin) {
    const tpl = CLOSURE_TEMPLATES.min;
    const isSingle = hitNames.length === 1;
    return {
      badge: tpl.badge,
      title: isSingle
        ? tpl.titleSingle.replace('{area}', hitNames[0])
        : tpl.titleMultiple.replace('{areas}', joinedNames),
      subtitle: tpl.subtitle.replace('{weeksText}', weeksText),
      shortLabel: isSingle
        ? tpl.shortSingle.replace('{area}', hitNames[0])
        : tpl.shortMultiple.replace('{areas}', joinedNames),
      chipLabel: isSingle
        ? tpl.chipSingle.replace('{area}', hitNames[0])
        : tpl.chipMultiple.replace('{areas}', joinedNames),
    };
  }

  if (allMax) {
    const tpl = CLOSURE_TEMPLATES.max;
    const isSingle = hitNames.length === 1;
    return {
      badge: tpl.badge,
      title: isSingle
        ? tpl.titleSingle.replace('{area}', hitNames[0])
        : tpl.titleMultiple.replace('{areas}', joinedNames),
      subtitle: tpl.subtitle.replace('{weeksText}', weeksText),
      shortLabel: isSingle
        ? tpl.shortSingle.replace('{area}', hitNames[0])
        : tpl.shortMultiple.replace('{areas}', joinedNames),
      chipLabel: isSingle
        ? tpl.chipSingle.replace('{area}', hitNames[0])
        : tpl.chipMultiple.replace('{areas}', joinedNames),
    };
  }

  const tpl = CLOSURE_TEMPLATES.mixed;
  return {
    badge: tpl.badge,
    title: tpl.title,
    subtitle: tpl.subtitle.replace('{weeksText}', weeksText),
    shortLabel: tpl.short.replace('{areas}', joinedNames),
    chipLabel: tpl.chip,
  };
}

/**
 * Construye la retroalimentación formativa de una partida a partir de `src/shared/feedback.ts`.
 */
export function buildFeedback(
  game: Pick<GameRecord, 'decisions' | 'endReason' | 'limitHits' | 'weeksPlayed'>,
): FeedbackOutput {
  const summary = summarizeGame(game.decisions);
  const totalDecisions = game.decisions.length;

  let cededLine: string;
  if (totalDecisions === 0 || summary.mostCededAreas.length === 0) {
    cededLine = CEDED_FEEDBACK_TEMPLATES.none;
  } else if (summary.mostCededAreas.length === 1) {
    const area = summary.mostCededAreas[0];
    cededLine = CEDED_FEEDBACK_TEMPLATES.single
      .replace('{area}', FEEDBACK_AREA_NAMES[area])
      .replace('{count}', String(summary.cededCounts[area]))
      .replace('{total}', String(totalDecisions));
  } else if (summary.mostCededAreas.length === 2) {
    const [a, b] = summary.mostCededAreas;
    cededLine = CEDED_FEEDBACK_TEMPLATES.tieTwo
      .replace('{areaA}', FEEDBACK_AREA_NAMES[a])
      .replace('{areaB}', FEEDBACK_AREA_NAMES[b])
      .replace('{count}', String(summary.cededCounts[a]))
      .replace('{total}', String(totalDecisions));
  } else {
    const first = summary.mostCededAreas[0];
    cededLine = CEDED_FEEDBACK_TEMPLATES.tieAll
      .replace('{count}', String(summary.cededCounts[first]))
      .replace('{total}', String(totalDecisions));
  }

  let endLine: string;
  let question: string;

  if (game.endReason === 'limit' && game.limitHits.length > 0) {
    const hitNames = joinSpanishList(game.limitHits.map((h) => FEEDBACK_AREA_NAMES[h.area]));
    const allMin = game.limitHits.every((h) => h.extreme === 'min');
    const allMax = game.limitHits.every((h) => h.extreme === 'max');

    if (allMin) {
      endLine = END_CONTEXT_TEMPLATES.limitMin
        .replace('{areas}', hitNames)
        .replace('{week}', String(game.weeksPlayed));
      question =
        game.limitHits.length === 1
          ? REFLECTION_QUESTIONS.limitMin.replace('{area}', hitNames)
          : REFLECTION_QUESTIONS.limitTie;
    } else if (allMax) {
      endLine = END_CONTEXT_TEMPLATES.limitMax
        .replace('{areas}', hitNames)
        .replace('{week}', String(game.weeksPlayed));
      question =
        game.limitHits.length === 1
          ? REFLECTION_QUESTIONS.limitMax.replace('{area}', hitNames)
          : REFLECTION_QUESTIONS.limitTie;
    } else {
      endLine = END_CONTEXT_TEMPLATES.limitMixed
        .replace('{areas}', hitNames)
        .replace('{week}', String(game.weeksPlayed));
      question = REFLECTION_QUESTIONS.limitTie;
    }
  } else {
    endLine = END_CONTEXT_TEMPLATES.semester.replace('{weeks}', String(game.weeksPlayed));
    question = REFLECTION_QUESTIONS.semester;
  }

  let rebalanceLine: string;
  if (summary.rebalanceCount === 0) {
    rebalanceLine = REBALANCE_FEEDBACK_TEMPLATES.zero;
  } else if (summary.rebalanceCount === 1) {
    rebalanceLine = REBALANCE_FEEDBACK_TEMPLATES.one;
  } else {
    rebalanceLine = REBALANCE_FEEDBACK_TEMPLATES.many.replace(
      '{count}',
      String(summary.rebalanceCount),
    );
  }

  return {
    cededLine,
    endLine,
    rebalanceLine,
    question,
    fullText: `${cededLine} ${endLine} ${rebalanceLine}`,
  };
}
