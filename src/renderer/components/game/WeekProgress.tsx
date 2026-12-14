import React from 'react';
import { MAX_WEEKS } from '../../../logic';

export interface WeekProgressProps {
  week: number;
}

const WEEK_INDICES = Array.from({ length: MAX_WEEKS }, (_, idx) => idx + 1);

export function WeekProgress({ week }: WeekProgressProps): React.ReactElement {
  const safeWeek = Math.max(1, Math.min(MAX_WEEKS, week));

  return (
    <div className="game-week-row">
      <h1 className="game-week-title">
        Semana {safeWeek} de {MAX_WEEKS}
      </h1>
      <div
        className="game-week-dots"
        role="progressbar"
        aria-label={`Progreso del semestre: semana ${safeWeek} de ${MAX_WEEKS}`}
        aria-valuenow={safeWeek}
        aria-valuemin={1}
        aria-valuemax={MAX_WEEKS}
      >
        {WEEK_INDICES.map((idx) => (
          <span
            key={idx}
            className={`game-week-dot${idx <= safeWeek ? ' is-filled' : ''}`}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}
