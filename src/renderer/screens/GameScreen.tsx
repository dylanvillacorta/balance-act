import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AREA_IDS,
  addActiveMs,
  applyGameDecision,
  getAreaStatus,
  isRiskValue,
  pickNextCard,
} from '../../logic';
import { DECK } from '../../shared/deck';
import { CardDefinition, GameRecord, OptionSide } from '../../shared/types';
import { soundEngine } from '../audio';
import { AreaMeter } from '../components/AreaMeter';
import { ScreenHeader } from '../components/ScreenHeader';
import { ClosureView } from '../components/game/ClosureView';
import { OptionCard } from '../components/game/OptionCard';
import { SituationCard } from '../components/game/SituationCard';
import { SoundToggleButton } from '../components/game/SoundToggleButton';
import { WeekProgress } from '../components/game/WeekProgress';
import { AREA_META } from '../lib/logicAdapters';

export interface GameScreenProps {
  game: GameRecord | null;
  audioEnabled: boolean;
  reduceMotion: boolean;
  rng?: () => number;
  onToggleAudio: () => void;
  onPauseToMenu: () => void;
  onCheckpoint: (updated: GameRecord) => Promise<void>;
  onComplete: (completed: GameRecord) => Promise<void>;
}

type GamePhase = 'decision' | 'feedback' | 'closure';

function formatSignedDelta(value: number): string {
  if (value > 0) return `+${value}`;
  if (value === 0) return '+0';
  return String(value);
}

function buildRiskNotice(game: GameRecord): string | null {
  const notices: string[] = [];
  for (const area of AREA_IDS) {
    const status = getAreaStatus(game.values[area]);
    if (status === 'risk_low') {
      notices.push(`${AREA_META[area].name} está cerca del mínimo.`);
    } else if (status === 'risk_high') {
      notices.push(`${AREA_META[area].name} está cerca del máximo.`);
    }
  }
  return notices.length > 0 ? notices.join(' ') : null;
}

export function GameScreen({
  game,
  audioEnabled,
  reduceMotion,
  rng = Math.random,
  onToggleAudio,
  onPauseToMenu,
  onCheckpoint,
  onComplete,
}: GameScreenProps): React.ReactElement {
  const [localGame, setLocalGame] = useState<GameRecord | null>(game);
  const [phase, setPhase] = useState<GamePhase>(() =>
    game && game.endReason !== null ? 'closure' : 'decision',
  );
  const [dragHoverSide, setDragHoverSide] = useState<OptionSide | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const phaseStartRef = useRef<number>(Date.now());
  const cardVisibleAtRef = useRef<number>(Date.now());
  const isBusyRef = useRef<boolean>(false);

  // Sincronizar si cambia el id de partida externa (p. ej. al reanudar otra partida)
  useEffect(() => {
    setLocalGame(game);
    setPhase(game && game.endReason !== null ? 'closure' : 'decision');
    setDragHoverSide(null);
    setLiveAnnouncement('');
    const now = Date.now();
    phaseStartRef.current = now;
    cardVisibleAtRef.current = now;
    isBusyRef.current = false;
  }, [game?.id]);

  // Reiniciar marca de visibilidad cada vez que aparece una nueva carta en fase de decisión
  useEffect(() => {
    if (phase === 'decision') {
      cardVisibleAtRef.current = Date.now();
    }
  }, [phase, localGame?.weeksPlayed, localGame?.pendingCardId]);

  const activeCard: CardDefinition | null = useMemo(() => {
    if (!localGame) return null;
    if (phase === 'feedback') {
      const last = localGame.decisions[localGame.decisions.length - 1];
      if (!last) return null;
      return DECK.find((c) => c.id === last.cardId) ?? null;
    }
    if (localGame.pendingCardId) {
      const found = DECK.find((c) => c.id === localGame.pendingCardId);
      if (found) return found;
    }
    const usedIds = localGame.decisions.map((d) => d.cardId);
    return pickNextCard(DECK, usedIds, localGame.weeksPlayed + 1, localGame.values, rng);
  }, [localGame, phase, rng]);

  const lastDecision =
    localGame && localGame.decisions.length > 0
      ? localGame.decisions[localGame.decisions.length - 1]
      : null;

  const handleChoose = useCallback(
    async (side: OptionSide) => {
      if (!localGame || !activeCard || phase !== 'decision' || isBusyRef.current) {
        return;
      }
      isBusyRef.current = true;
      setDragHoverSide(null);

      try {
        const now = Date.now();
        const decisionMs = Math.max(0, now - cardVisibleAtRef.current);
        const elapsedActive = Math.max(0, now - phaseStartRef.current);
        phaseStartRef.current = now;

        const decided = applyGameDecision(localGame, activeCard, side, decisionMs, DECK, rng);
        const updated = addActiveMs(decided, elapsedActive);

        setLocalGame(updated);
        setPhase('feedback');
        isBusyRef.current = false;

        const summaryAnnouncement = AREA_IDS.map((area) => {
          const d = activeCard[side].delta[area];
          return `${AREA_META[area].name} ${formatSignedDelta(d)} igual a ${updated.values[area]}`;
        }).join(', ');
        setLiveAnnouncement(
          `Semana ${updated.weeksPlayed}: elegiste ${activeCard[side].label}. ${summaryAnnouncement}.`,
        );

        if (updated.endReason !== null) {
          soundEngine.play('closure');
        } else if (AREA_IDS.some((area) => isRiskValue(updated.values[area]))) {
          soundEngine.play('risk');
        } else {
          soundEngine.play('choose');
        }

        await onCheckpoint(updated);
      } finally {
        isBusyRef.current = false;
      }
    },
    [activeCard, localGame, onCheckpoint, phase, rng],
  );

  const handleAdvanceFromFeedback = useCallback(() => {
    if (!localGame || phase !== 'feedback') {
      return;
    }
    const now = Date.now();
    const elapsedActive = Math.max(0, now - phaseStartRef.current);
    phaseStartRef.current = now;

    const updated = addActiveMs(localGame, elapsedActive);
    setLocalGame(updated);

    if (updated.endReason !== null) {
      soundEngine.play('click');
      setPhase('closure');
    } else {
      soundEngine.play('nextWeek');
      setPhase('decision');
    }
  }, [localGame, phase]);

  const handleContinueFromClosure = useCallback(async () => {
    if (!localGame || phase !== 'closure' || isBusyRef.current) {
      return;
    }
    isBusyRef.current = true;
    try {
      const now = Date.now();
      const elapsedActive = Math.max(0, now - phaseStartRef.current);
      phaseStartRef.current = now;

      const updated = addActiveMs(localGame, elapsedActive);
      soundEngine.play('click');
      await onComplete(updated);
    } finally {
      isBusyRef.current = false;
    }
  }, [localGame, onComplete, phase]);

  const handleExitToMenu = useCallback(async () => {
    if (isBusyRef.current) {
      return;
    }
    isBusyRef.current = true;
    try {
      soundEngine.play('click');
      if (localGame) {
        const now = Date.now();
        const elapsedActive = Math.max(0, now - phaseStartRef.current);
        phaseStartRef.current = now;
        if (elapsedActive > 0) {
          await onCheckpoint(addActiveMs(localGame, elapsedActive));
        }
      }
      onPauseToMenu();
    } finally {
      isBusyRef.current = false;
    }
  }, [localGame, onCheckpoint, onPauseToMenu]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!localGame) return;

      if (phase === 'decision') {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          void handleChoose('left');
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          void handleChoose('right');
        }
        return;
      }

      if (event.key === 'Enter' || event.key === ' ') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'BUTTON') {
          return;
        }
        event.preventDefault();
        if (phase === 'feedback') {
          handleAdvanceFromFeedback();
        } else if (phase === 'closure') {
          void handleContinueFromClosure();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleAdvanceFromFeedback, handleChoose, handleContinueFromClosure, localGame, phase]);

  if (!localGame) {
    return (
      <main className="screen game-screen">
        <ScreenHeader
          isMenu
          rightSlot={
            <div className="game-header-actions">
              <SoundToggleButton enabled={audioEnabled} onToggle={onToggleAudio} />
              <button type="button" className="btn btn-coral" onClick={onPauseToMenu}>
                Salir al menú
              </button>
            </div>
          }
        />
        <div className="screen-content">
          <p>No hay una partida activa.</p>
        </div>
      </main>
    );
  }

  const exitLabel = phase === 'decision' ? 'Pausar y salir al menú' : 'Salir al menú';
  const displayedWeek =
    phase === 'decision' ? Math.min(16, localGame.weeksPlayed + 1) : Math.max(1, localGame.weeksPlayed);
  const riskNotice = phase === 'decision' ? buildRiskNotice(localGame) : null;

  const feedbackButtonLabel =
    localGame.endReason === 'limit'
      ? 'Ver cierre'
      : localGame.endReason === 'semester'
        ? 'Ver resumen del semestre'
        : 'Siguiente semana';

  return (
    <main className="screen game-screen">
      <ScreenHeader
        isMenu
        rightSlot={
          <div className="game-header-actions">
            <SoundToggleButton enabled={audioEnabled} onToggle={onToggleAudio} />
            <button
              type="button"
              className="btn btn-coral"
              onClick={() => void handleExitToMenu()}
            >
              {exitLabel}
            </button>
          </div>
        }
      />

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {phase === 'closure' ? (
        <ClosureView
          game={localGame}
          onContinue={() => void handleContinueFromClosure()}
        />
      ) : (
        <div className="game-body">
          <WeekProgress week={displayedWeek} />

          <div className="game-meters-bar">
            {AREA_IDS.map((area) => (
              <AreaMeter
                key={area}
                area={area}
                value={localGame.values[area]}
                delta={phase === 'feedback' && lastDecision ? lastDecision.delta[area] : null}
                variant="game"
              />
            ))}
          </div>

          {activeCard && (
            <div className="game-stage">
              <div className="game-stage-left">
                <SituationCard
                  situation={activeCard.situation}
                  interactive={phase === 'decision'}
                  reduceMotion={reduceMotion}
                  onSwipeDecision={(side) => void handleChoose(side)}
                  onDragHoverSide={setDragHoverSide}
                />
                {riskNotice && (
                  <p className="game-risk-notice" role="status">
                    {riskNotice}
                  </p>
                )}
              </div>

              <div className="game-stage-right">
                <OptionCard
                  side="left"
                  option={activeCard.left}
                  phase={phase}
                  isChosen={phase === 'feedback' && lastDecision?.side === 'left'}
                  isDragHighlighted={dragHoverSide === 'left'}
                  afterValues={phase === 'feedback' ? localGame.values : null}
                  onChoose={(side) => void handleChoose(side)}
                />

                <OptionCard
                  side="right"
                  option={activeCard.right}
                  phase={phase}
                  isChosen={phase === 'feedback' && lastDecision?.side === 'right'}
                  isDragHighlighted={dragHoverSide === 'right'}
                  afterValues={phase === 'feedback' ? localGame.values : null}
                  onChoose={(side) => void handleChoose(side)}
                />

                {phase === 'decision' ? (
                  <p className="game-options-legend">
                    Las flechas indican si cada área sube, baja o se mantiene.
                  </p>
                ) : (
                  <div className="game-feedback-actions">
                    <button
                      type="button"
                      className="btn btn-gold"
                      onClick={handleAdvanceFromFeedback}
                    >
                      {feedbackButtonLabel}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
