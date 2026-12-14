import React from 'react';
import { GameRecord } from '../../shared/types';
import { ScreenHeader } from '../components/ScreenHeader';

export interface GameScreenProps {
  game: GameRecord | null;
  onPauseToMenu: () => void;
  onCheckpoint: (updated: GameRecord) => Promise<void>;
  onComplete: (completed: GameRecord) => Promise<void>;
}

/**
 * Punto de montaje para la pantalla GAME (implementada en B5).
 * Placeholder mínimo de navegación sin callejones sin salida.
 */
export function GameScreen({
  game,
  onPauseToMenu,
}: GameScreenProps): React.ReactElement {
  const currentWeek = game ? Math.min(16, game.weeksPlayed + 1) : 1;

  return (
    <main className="screen game-placeholder-screen">
      <ScreenHeader
        isMenu
        rightSlot={
          <button type="button" className="btn btn-coral" onClick={onPauseToMenu}>
            Pausar y salir al menú
          </button>
        }
      />
      <div className="screen-content game-placeholder-content">
        <h1 className="screen-title">Semana {currentWeek} de 16</h1>
        <p className="game-placeholder-note">
          Pantalla de juego en desarrollo (B5). Usa el botón superior para volver al menú.
        </p>
      </div>
    </main>
  );
}
