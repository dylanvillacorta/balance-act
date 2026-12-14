import React from 'react';
import { AREA_IDS, getClosureCopy } from '../../../logic';
import { GameRecord } from '../../../shared/types';
import { AreaMeter } from '../AreaMeter';
import { DarkEnterButton } from '../DarkEnterButton';

export interface ClosureViewProps {
  game: GameRecord;
  onContinue: () => void;
}

export function ClosureView({ game, onContinue }: ClosureViewProps): React.ReactElement {
  const copy = getClosureCopy(game);

  return (
    <div className="game-closure-view">
      <div className="game-closure-head">
        <span className="game-closure-badge">{copy.badge}</span>
        <h1 className="game-closure-title">{copy.title}</h1>
        <p className="game-closure-subtitle">{copy.subtitle}</p>
      </div>

      <div className="game-meters-bar">
        {AREA_IDS.map((area) => (
          <AreaMeter
            key={area}
            area={area}
            value={game.values[area]}
            variant="game"
          />
        ))}
      </div>

      <div className="game-closure-footer">
        <DarkEnterButton label="Continuar" showKbd={false} onClick={onContinue} />
      </div>
    </div>
  );
}
