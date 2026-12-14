// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyGameDecision, createNewGame } from '../../src/logic';
import { GameScreen } from '../../src/renderer/screens/GameScreen';
import { DECK } from '../../src/shared/deck';
import { GameRecord, OptionSide } from '../../src/shared/types';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function makeDeterministicRng(seed = 12345): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function findPathToEnd(
  targetReason: 'semester' | 'limit',
  seed: number,
): { sides: OptionSide[] } | null {
  for (let mask = 0; mask < 1 << 16; mask += 1) {
    const rng = makeDeterministicRng(seed);
    let game = createNewGame({ mood: 3, stress: 3 }, DECK, rng, { id: 'sim-game' });
    const sides: OptionSide[] = [];

    for (let step = 0; step < 16 && game.endReason === null; step++) {
      const card = DECK.find((c) => c.id === game.pendingCardId);
      if (!card) break;

      let side: OptionSide;
      if (targetReason === 'semester') {
        const score = (s: OptionSide) => {
          const d = card[s].delta;
          const next = [
            game.values.studies + d.studies,
            game.values.friends + d.friends,
            game.values.rest + d.rest,
          ];
          return next.reduce((acc, v) => acc + Math.abs(v - 50), 0);
        };
        side = score('left') <= score('right') ? 'left' : 'right';
      } else {
        side = ((mask >> step) & 1) === 0 ? 'left' : 'right';
      }

      sides.push(side);
      game = applyGameDecision(game, card, side, 1000, DECK, rng);
    }

    if (game.endReason === targetReason) {
      return { sides };
    }
    if (targetReason === 'semester') {
      break;
    }
  }
  return null;
}

describe('GameScreen — Flujo completo, teclado, reanudación y checkpoints', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('oculta magnitudes antes de elegir, expone pistas accesibles y permite elegir con flechas y avanzar con Enter', async () => {
    const rng = makeDeterministicRng(42);
    const initialGame = createNewGame({ mood: 4, stress: 2 }, DECK, rng, { id: 'g-kbd' });
    const firstCard = DECK.find((c) => c.id === initialGame.pendingCardId)!;
    const onCheckpoint = vi.fn(async (_g: GameRecord) => {});
    const onComplete = vi.fn(async (_g: GameRecord) => {});

    await act(async () => {
      root.render(
        <GameScreen
          game={initialGame}
          audioEnabled={true}
          reduceMotion={false}
          rng={rng}
          onToggleAudio={vi.fn()}
          onPauseToMenu={vi.fn()}
          onCheckpoint={onCheckpoint}
          onComplete={onComplete}
        />,
      );
    });

    expect(container.textContent).toContain('Semana 1 de 16');
    expect(container.textContent).toContain(firstCard.situation);
    expect(container.textContent).toContain('Pausar y salir al menú');
    // Sin magnitudes antes de elegir
    expect(container.textContent).not.toContain('ELEGIDA');
    expect(container.textContent).not.toContain('+10 =');

    // Elegir opción A con flecha izquierda
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });

    expect(onCheckpoint).toHaveBeenCalledTimes(1);
    const saved = onCheckpoint.mock.calls[0][0];
    expect(saved.weeksPlayed).toBe(1);
    expect(saved.pendingCardId).toBeTruthy();
    expect(container.textContent).toContain('ELEGIDA');
    expect(container.textContent).toContain('Salir al menú');
    expect(container.textContent).toContain('Siguiente semana');

    // Avanzar a la semana 2 con Enter
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });

    expect(container.textContent).toContain('Semana 2 de 16');
    const secondCard = DECK.find((c) => c.id === saved.pendingCardId)!;
    expect(container.textContent).toContain(secondCard.situation);
  });

  it('reanuda en la semana 7 con pendingCardId y muestra aviso cuando un área está en riesgo', async () => {
    const resumedGame: GameRecord = {
      id: 'g-resume-7',
      startedAt: '2026-11-16T10:00:00.000Z',
      endedAt: null,
      status: 'in_progress',
      pre: { mood: 3, stress: 3 },
      post: null,
      values: { studies: 55, friends: 40, rest: 10 },
      weeksPlayed: 6,
      pendingCardId: 'c09',
      decisions: [],
      endReason: null,
      limitHits: [],
      cededCounts: { studies: 0, friends: 2, rest: 4 },
      rebalanceCount: 0,
      activeMs: 45000,
      meanDecisionMs: 7000,
    };

    await act(async () => {
      root.render(
        <GameScreen
          game={resumedGame}
          audioEnabled={false}
          reduceMotion={true}
          onToggleAudio={vi.fn()}
          onPauseToMenu={vi.fn()}
          onCheckpoint={vi.fn(async () => {})}
          onComplete={vi.fn(async () => {})}
        />,
      );
    });

    const c09 = DECK.find((c) => c.id === 'c09')!;
    expect(container.textContent).toContain('Semana 7 de 16');
    expect(container.textContent).toContain(c09.situation);
    expect(container.textContent).toContain('Descanso está cerca del mínimo.');
    const soundBtn = container.querySelector('.game-sound-btn');
    expect(soundBtn?.getAttribute('aria-pressed')).toBe('false');
  });

  it('simula partida completa hasta Semestre completo con rng fijo y llama checkpoint por cada decisión', async () => {
    const plan = findPathToEnd('semester', 777);
    expect(plan).not.toBeNull();

    const rng = makeDeterministicRng(777);
    const initialGame = createNewGame({ mood: 4, stress: 2 }, DECK, rng, { id: 'g-sem' });
    const onCheckpoint = vi.fn(async (_g: GameRecord) => {});
    const onComplete = vi.fn(async (_g: GameRecord) => {});

    await act(async () => {
      root.render(
        <GameScreen
          game={initialGame}
          audioEnabled={true}
          reduceMotion={true}
          rng={rng}
          onToggleAudio={vi.fn()}
          onPauseToMenu={vi.fn()}
          onCheckpoint={onCheckpoint}
          onComplete={onComplete}
        />,
      );
    });

    for (let i = 0; i < 16; i++) {
      const side = plan!.sides[i];
      const buttons = container.querySelectorAll<HTMLButtonElement>('.game-option-card.is-interactive');
      expect(buttons.length).toBe(2);
      await act(async () => {
        buttons[side === 'left' ? 0 : 1].click();
      });

      const nextBtn = container.querySelector<HTMLButtonElement>('.game-feedback-actions button');
      expect(nextBtn).not.toBeNull();
      if (i === 15) {
        expect(nextBtn?.textContent).toBe('Ver resumen del semestre');
      } else {
        expect(nextBtn?.textContent).toBe('Siguiente semana');
      }
      await act(async () => {
        nextBtn!.click();
      });
    }

    expect(onCheckpoint).toHaveBeenCalledTimes(16);
    expect(container.textContent).toContain('SEMESTRE COMPLETO');
    expect(container.textContent).toContain('¡Completaste el semestre!');

    const continueBtn = container.querySelector<HTMLButtonElement>('.game-closure-footer button');
    expect(continueBtn?.textContent).toContain('Continuar');
    expect(continueBtn?.querySelector('.kbd-badge')).toBeNull();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][0].endReason).toBe('semester');
    expect(onComplete.mock.calls[0][0].weeksPlayed).toBe(16);
  });

  it('simula partida hasta fin por extremo y muestra pantalla de cierre MOMENTO DE REFLEXIONAR', async () => {
    const plan = findPathToEnd('limit', 999);
    expect(plan).not.toBeNull();

    const rng = makeDeterministicRng(999);
    const initialGame = createNewGame({ mood: 3, stress: 4 }, DECK, rng, { id: 'g-lim' });
    const onCheckpoint = vi.fn(async (_g: GameRecord) => {});
    const onComplete = vi.fn(async (_g: GameRecord) => {});

    await act(async () => {
      root.render(
        <GameScreen
          game={initialGame}
          audioEnabled={true}
          reduceMotion={false}
          rng={rng}
          onToggleAudio={vi.fn()}
          onPauseToMenu={vi.fn()}
          onCheckpoint={onCheckpoint}
          onComplete={onComplete}
        />,
      );
    });

    for (let i = 0; i < plan!.sides.length; i++) {
      const side = plan!.sides[i];
      const buttons = container.querySelectorAll<HTMLButtonElement>('.game-option-card.is-interactive');
      await act(async () => {
        buttons[side === 'left' ? 0 : 1].click();
      });

      const nextBtn = container.querySelector<HTMLButtonElement>('.game-feedback-actions button');
      expect(nextBtn).not.toBeNull();
      if (i === plan!.sides.length - 1) {
        expect(nextBtn?.textContent).toBe('Ver cierre');
      }
      await act(async () => {
        nextBtn!.click();
      });
    }

    expect(onCheckpoint).toHaveBeenCalledTimes(plan!.sides.length);
    expect(container.textContent).toContain('MOMENTO DE REFLEXIONAR');

    const continueBtn = container.querySelector<HTMLButtonElement>('.game-closure-footer button');
    await act(async () => {
      continueBtn!.click();
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][0].endReason).toBe('limit');
  });
});
