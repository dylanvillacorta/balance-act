import React, { useEffect, useState } from 'react';
import { LikertPair } from '../../shared/types';
import { DarkEnterButton } from '../components/DarkEnterButton';
import { LikertScale } from '../components/LikertScale';
import { ScreenHeader } from '../components/ScreenHeader';

export interface PreScreenProps {
  onBack: () => void;
  onSubmit: (pre: LikertPair) => Promise<void>;
}

export function PreScreen({ onBack, onSubmit }: PreScreenProps): React.ReactElement {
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

  return (
    <main className="screen likert-screen">
      <ScreenHeader title="Autorreporte inicial" />

      <div className="screen-content likert-screen-content">
        <h2 className="likert-screen-headline">¿Cómo llegas a esta partida?</h2>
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
          label="Empezar semestre"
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
