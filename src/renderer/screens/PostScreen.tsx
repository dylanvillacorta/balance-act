import React, { useEffect, useState } from 'react';
import { GameRecord, LikertPair } from '../../shared/types';
import { DarkEnterButton } from '../components/DarkEnterButton';
import { LikertScale } from '../components/LikertScale';
import { ScreenHeader } from '../components/ScreenHeader';
import { getClosureHeadline } from '../lib/logicAdapters';

export interface PostScreenProps {
  game: GameRecord | null;
  onBack: () => void;
  onSubmit: (post: LikertPair) => Promise<void>;
}

export function PostScreen({ game, onBack, onSubmit }: PostScreenProps): React.ReactElement {
  const [mood, setMood] = useState<number | null>(null);
  const [stress, setStress] = useState<number | null>(null);
  const canSubmit = mood !== null && stress !== null;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onBack();
        return;
      }
      if (event.key === 'Enter' && canSubmit) {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'BUTTON') {
          return;
        }
        event.preventDefault();
        void onSubmit({ mood, stress });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canSubmit, mood, onBack, onSubmit, stress]);

  const headline = game
    ? game.endReason === 'semester'
      ? `Partida terminada en la semana ${game.weeksPlayed}: Semestre completo.`
      : `Partida terminada en la semana ${game.weeksPlayed}: ${getClosureHeadline(game)}`
    : 'Partida terminada.';

  return (
    <main className="screen likert-screen">
      <ScreenHeader title="Autorreporte final" />

      <div className="screen-content likert-screen-content">
        <h2 className="likert-screen-headline">{headline}</h2>
        <p className="likert-screen-sub">Marca una opción en cada escala.</p>

        <div className="likert-grid">
          <LikertScale
            title="¿Cómo te sientes ahora?"
            value={mood}
            minLabel="1 · Muy desanimado"
            maxLabel="5 · Muy animado"
            onChange={setMood}
          />
          <LikertScale
            title="¿Cuánto estrés sientes ahora?"
            value={stress}
            minLabel="1 · Nada"
            maxLabel="5 · Mucho"
            onChange={setStress}
          />
        </div>
      </div>

      <footer className="screen-footer">
        <button type="button" className="btn btn-coral" onClick={onBack}>
          Volver al menú
        </button>
        <DarkEnterButton
          label="Ver resultados"
          disabled={!canSubmit}
          onClick={() => {
            if (canSubmit) {
              void onSubmit({ mood, stress });
            }
          }}
        />
      </footer>
    </main>
  );
}
