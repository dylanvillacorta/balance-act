import React from 'react';
import { AREA_IDS, DirectionHint, getDirection } from '../../../logic';
import { AreaValues, CardOption, OptionSide } from '../../../shared/types';
import { AREA_META } from '../../lib/logicAdapters';

export interface OptionCardProps {
  side: OptionSide;
  option: CardOption;
  phase: 'decision' | 'feedback';
  isChosen: boolean;
  isDragHighlighted?: boolean;
  afterValues?: AreaValues | null;
  onChoose: (side: OptionSide) => void;
}

const DIRECTION_ARROW: Record<DirectionHint, string> = {
  up: '↑',
  down: '↓',
  same: '=',
};

const DIRECTION_SR_WORD: Record<DirectionHint, string> = {
  up: 'sube',
  down: 'baja',
  same: 'igual',
};

function formatSignedDelta(value: number): string {
  if (value > 0) return `+${value}`;
  if (value === 0) return '+0';
  return String(value);
}

export function OptionCard({
  side,
  option,
  phase,
  isChosen,
  isDragHighlighted = false,
  afterValues,
  onChoose,
}: OptionCardProps): React.ReactElement {
  const letter = side === 'left' ? 'A' : 'B';
  const keyArrow = side === 'left' ? '←' : '→';
  const directions = getDirection(option.delta);

  if (phase === 'feedback') {
    if (isChosen && afterValues) {
      const summaryLine = AREA_IDS.map((area) => {
        const name = AREA_META[area].name;
        const deltaStr = formatSignedDelta(option.delta[area]);
        return `${name} ${deltaStr} = ${afterValues[area]}`;
      }).join('  |  ');

      return (
        <div className="game-option-card is-chosen" aria-current="true">
          <div className="game-option-card__top">
            <span className="game-option-card__title">
              {letter}. {option.label}
            </span>
            <span className="game-option-chosen-badge">ELEGIDA</span>
          </div>
          <div className="game-option-feedback-bar">{summaryLine}</div>
        </div>
      );
    }

    return (
      <div className="game-option-card is-dimmed" aria-hidden="true">
        <div className="game-option-card__top">
          <span className="game-option-card__title">
            {letter}. {option.label}
          </span>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`game-option-card is-interactive${isDragHighlighted ? ' is-drag-target' : ''}`}
      onClick={() => onChoose(side)}
    >
      <div className="game-option-card__top">
        <span className="game-option-keycap" aria-hidden="true">
          {keyArrow}
        </span>
        <span className="game-option-card__title">
          {letter}. {option.label}
        </span>
      </div>

      <div className="game-option-chips">
        {AREA_IDS.map((area) => {
          const hint = directions[area];
          return (
            <span key={area} className={`game-area-chip game-area-chip--${area}`}>
              {AREA_META[area].name}
              <span aria-hidden="true">{DIRECTION_ARROW[hint]}</span>
              <span className="sr-only"> {DIRECTION_SR_WORD[hint]}</span>
            </span>
          );
        })}
      </div>
    </button>
  );
}
