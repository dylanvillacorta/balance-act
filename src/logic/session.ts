import type { GameRecord, UserSettings } from '../shared/types';

export type ResumeState =
  | {
      screen: 'GAME';
      game: GameRecord;
      week: number;
      cardId: string | null;
    }
  | {
      screen: 'POST';
      game: GameRecord;
    };

/**
 * Busca la partida con `status === 'in_progress'`.
 * Si `endReason === null` devuelve `{ screen: 'GAME', week: weeksPlayed + 1, cardId: pendingCardId }`,
 * y si ya terminó devuelve `{ screen: 'POST' }`.
 */
export function getResumeState(games: readonly GameRecord[]): ResumeState | null {
  const inProgress = games.find((g) => g.status === 'in_progress');
  if (!inProgress) {
    return null;
  }

  if (inProgress.endReason === null) {
    return {
      screen: 'GAME',
      game: inProgress,
      week: inProgress.weeksPlayed + 1,
      cardId: inProgress.pendingCardId,
    };
  }

  return {
    screen: 'POST',
    game: inProgress,
  };
}

/**
 * Devuelve el destino inicial al pulsar Jugar: `'GUIDE'` si `!settings.hasSeenGuide`,
 * o `'PRE'` en caso contrario.
 */
export function getStartDestination(settings: Pick<UserSettings, 'hasSeenGuide'>): 'GUIDE' | 'PRE' {
  return settings.hasSeenGuide ? 'PRE' : 'GUIDE';
}
