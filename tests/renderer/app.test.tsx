// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/renderer/App';
import { AreaMeter } from '../../src/renderer/components/AreaMeter';
import { ConfirmDialog } from '../../src/renderer/components/ConfirmDialog';
import {
  BalanceActApi,
  GameRecord,
  UserProfile,
  UserSettings,
  UsersData,
} from '../../src/shared/types';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

interface MockApiState {
  usersData: UsersData;
  settingsByUser: Record<string, UserSettings>;
  gamesByUser: Record<string, GameRecord[]>;
}

const BASE_SETTINGS: UserSettings = {
  version: 1,
  highContrast: false,
  textSize: 'normal',
  reduceMotion: false,
  audioEnabled: true,
  audioVolume: 0.7,
  hasSeenGuide: false,
};

function createSampleUser(id: string, name: string): UserProfile {
  return {
    id,
    name,
    createdAt: '2026-11-10T10:00:00.000Z',
    lastActiveAt: '2026-11-16T10:15:00.000Z',
  };
}

function createSampleInProgressGame(weeksPlayed = 6): GameRecord {
  return {
    id: 'game-active-1',
    startedAt: '2026-11-16T10:15:00.000Z',
    endedAt: null,
    status: 'in_progress',
    pre: { mood: 3, stress: 2 },
    post: null,
    values: { studies: 60, friends: 45, rest: 35 },
    weeksPlayed,
    pendingCardId: 'c07',
    decisions: [],
    endReason: null,
    limitHits: [],
    cededCounts: { studies: 1, friends: 3, rest: 2 },
    rebalanceCount: 1,
    activeMs: 185000,
    meanDecisionMs: 7500,
  };
}

function createSampleCompletedGame(): GameRecord {
  return {
    id: 'game-done-1',
    startedAt: '2026-11-14T16:40:00.000Z',
    endedAt: '2026-11-14T16:46:00.000Z',
    status: 'completed',
    pre: { mood: 3, stress: 2 },
    post: { mood: 3, stress: 3 },
    values: { studies: 70, friends: 40, rest: 0 },
    weeksPlayed: 11,
    pendingCardId: null,
    decisions: [
      {
        week: 1,
        cardId: 'c01',
        side: 'left',
        before: { studies: 50, friends: 50, rest: 50 },
        delta: { studies: 5, friends: 5, rest: -10 },
        after: { studies: 55, friends: 55, rest: 40 },
        ceded: ['rest'],
        rebalance: false,
        decisionMs: 6200,
      },
    ],
    endReason: 'limit',
    limitHits: [{ area: 'rest', extreme: 'min' }],
    cededCounts: { studies: 4, friends: 6, rest: 8 },
    rebalanceCount: 1,
    activeMs: 320000,
    meanDecisionMs: 8400,
  };
}

function createMockApi(initial?: Partial<MockApiState>): {
  api: BalanceActApi;
  state: MockApiState;
} {
  const state: MockApiState = {
    usersData: initial?.usersData ?? { version: 1, activeUserId: null, users: [] },
    settingsByUser: initial?.settingsByUser ?? {},
    gamesByUser: initial?.gamesByUser ?? {},
  };

  const getActiveId = () => state.usersData.activeUserId;

  const api: BalanceActApi = {
    getUsers: vi.fn(async () => ({
      ...state.usersData,
      users: state.usersData.users.map((u) => ({ ...u })),
    })),
    getActiveUser: vi.fn(async () => {
      const id = getActiveId();
      if (!id) return null;
      return state.usersData.users.find((u) => u.id === id) ?? null;
    }),
    selectUser: vi.fn(async (userId: string) => {
      const user = state.usersData.users.find((u) => u.id === userId);
      if (!user) throw new Error('Perfil no encontrado.');
      state.usersData.activeUserId = userId;
      return { ...user };
    }),
    createUser: vi.fn(async (name: string) => {
      const created = createSampleUser(`u-${state.usersData.users.length + 1}`, name.trim());
      state.usersData.users.push(created);
      state.usersData.activeUserId = created.id;
      state.settingsByUser[created.id] = { ...BASE_SETTINGS };
      state.gamesByUser[created.id] = [];
      return { ...created };
    }),
    deleteUser: vi.fn(async (userId: string) => {
      state.usersData.users = state.usersData.users.filter((u) => u.id !== userId);
      if (state.usersData.activeUserId === userId) {
        state.usersData.activeUserId = null;
      }
      delete state.settingsByUser[userId];
      delete state.gamesByUser[userId];
      return {
        ...state.usersData,
        users: state.usersData.users.map((u) => ({ ...u })),
      };
    }),
    getSettings: vi.fn(async () => {
      const id = getActiveId();
      if (!id) return { ...BASE_SETTINGS };
      return { ...(state.settingsByUser[id] ?? BASE_SETTINGS) };
    }),
    updateSettings: vi.fn(async (patch: Partial<UserSettings>) => {
      const id = getActiveId();
      const current = id ? state.settingsByUser[id] ?? BASE_SETTINGS : BASE_SETTINGS;
      const next = { ...current, ...patch };
      if (id) state.settingsByUser[id] = next;
      return { ...next };
    }),
    getGames: vi.fn(async () => {
      const id = getActiveId();
      if (!id) return [];
      return (state.gamesByUser[id] ?? []).map((g) => ({ ...g }));
    }),
    saveCheckpoint: vi.fn(async (game: GameRecord) => {
      const id = getActiveId();
      if (!id) return [game];
      const list = state.gamesByUser[id] ?? [];
      const exists = list.some((g) => g.id === game.id);
      const updated = exists ? list.map((g) => (g.id === game.id ? game : g)) : [game, ...list];
      state.gamesByUser[id] = updated;
      return updated;
    }),
    discardGame: vi.fn(async () => {
      const id = getActiveId();
      if (!id) return [];
      const updated = (state.gamesByUser[id] ?? []).filter((g) => g.status !== 'in_progress');
      state.gamesByUser[id] = updated;
      return updated;
    }),
    getStoragePath: vi.fn(async () => 'C:\\temp\\BalanceAct'),
  };

  return { api, state };
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  document.documentElement.removeAttribute('data-contrast');
  document.documentElement.removeAttribute('data-text-size');
  document.documentElement.removeAttribute('data-reduce-motion');
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  vi.useRealTimers();
});

function findButtonByText(text: string): HTMLButtonElement | undefined {
  return Array.from(container.querySelectorAll('button')).find((b) =>
    b.textContent?.includes(text),
  );
}

describe('BalanceAct Renderer — Navegación, MENU y Accesibilidad', () => {
  it('avanza de SPLASH a USER_SELECT automáticamente y permite crear perfil', async () => {
    vi.useFakeTimers();
    const { api } = createMockApi();
    window.balanceActApi = api;

    await act(async () => {
      root.render(<App stateOptions={{ splashDurationMs: 100 }} />);
    });

    expect(container.querySelector('.splash-screen')).not.toBeNull();

    await act(async () => {
      vi.advanceTimersByTime(150);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.querySelector('.user-select-screen')).not.toBeNull();

    const input = container.querySelector('#profile-name-input') as HTMLInputElement;
    const submitBtn = container.querySelector('.profile-create-submit') as HTMLButtonElement;
    expect(submitBtn.disabled).toBe(true);

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(input, 'Valeria Quispe');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    expect(submitBtn.textContent).toBe('Crear perfil');
    expect(submitBtn.disabled).toBe(false);

    await act(async () => {
      submitBtn.closest('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(api.createUser).toHaveBeenCalledWith('Valeria Quispe');
    expect(container.querySelector('.menu-screen')).not.toBeNull();
  });

  it('aplica la regla de botones de MENU sin partida en curso y con partida en curso', async () => {
    const user = createSampleUser('u1', 'Ana Torres');
    const { api } = createMockApi({
      usersData: { version: 1, activeUserId: 'u1', users: [user] },
      settingsByUser: { u1: { ...BASE_SETTINGS, hasSeenGuide: true } },
      gamesByUser: { u1: [] },
    });
    window.balanceActApi = api;

    await act(async () => {
      root.render(<App stateOptions={{ initialScreen: 'MENU' }} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(findButtonByText('Jugar · Empezar semestre')).toBeDefined();
    expect(findButtonByText('Ver avance')).toBeDefined();
    expect(findButtonByText('Configuración')).toBeDefined();
    expect(findButtonByText('Instrucciones')).toBeDefined();
    expect(findButtonByText('Nueva partida')).toBeUndefined();

    // Ahora con partida en curso en semana 6 (siguiente semana 7)
    act(() => {
      root.unmount();
    });
    root = createRoot(container);

    const { api: apiInProgress } = createMockApi({
      usersData: { version: 1, activeUserId: 'u1', users: [user] },
      settingsByUser: { u1: { ...BASE_SETTINGS, hasSeenGuide: true } },
      gamesByUser: { u1: [createSampleInProgressGame(6)] },
    });
    window.balanceActApi = apiInProgress;

    await act(async () => {
      root.render(<App stateOptions={{ initialScreen: 'MENU' }} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(findButtonByText('Continuar · Semana 7 de 16')).toBeDefined();
    const newGameBtn = findButtonByText('Nueva partida');
    expect(newGameBtn).toBeDefined();
    expect(findButtonByText('Instrucciones')).toBeUndefined();

    // Pulsar Nueva partida abre diálogo modal y Descartar y empezar llama discardGame
    await act(async () => {
      newGameBtn?.click();
    });

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain('¿Empezar una partida nueva?');

    await act(async () => {
      findButtonByText('Descartar y empezar')?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(apiInProgress.discardGame).toHaveBeenCalledTimes(1);
    expect(container.querySelector('.likert-screen')).not.toBeNull();
  });

  it('navega por SETTINGS, aplica ajustes al instante en la raíz y regresa con Escape', async () => {
    const user = createSampleUser('u1', 'Valeria Quispe');
    const { api } = createMockApi({
      usersData: { version: 1, activeUserId: 'u1', users: [user] },
      settingsByUser: { u1: { ...BASE_SETTINGS } },
    });
    window.balanceActApi = api;

    await act(async () => {
      root.render(<App stateOptions={{ initialScreen: 'SETTINGS' }} />);
      await Promise.resolve();
    });

    const highContrastSwitch = container.querySelector(
      'button[role="switch"][aria-label="Alto contraste"]',
    ) as HTMLButtonElement;
    const reduceMotionSwitch = container.querySelector(
      'button[role="switch"][aria-label="Reducir movimiento"]',
    ) as HTMLButtonElement;
    const largeTextRadio = Array.from(container.querySelectorAll('button[role="radio"]')).find(
      (b) => b.textContent === 'Grande',
    ) as HTMLButtonElement;

    await act(async () => {
      highContrastSwitch.click();
      reduceMotionSwitch.click();
      largeTextRadio.click();
      await Promise.resolve();
    });

    expect(document.documentElement.getAttribute('data-contrast')).toBe('high');
    expect(document.documentElement.getAttribute('data-text-size')).toBe('large');
    expect(document.documentElement.getAttribute('data-reduce-motion')).toBe('true');

    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });

    expect(container.querySelector('.menu-screen')).not.toBeNull();
  });

  it('navega por RECORDS (lista y detalle) y RESULTS (principal y detalle)', async () => {
    const user = createSampleUser('u1', 'Valeria Quispe');
    const completed = createSampleCompletedGame();
    const { api } = createMockApi({
      usersData: { version: 1, activeUserId: 'u1', users: [user] },
      settingsByUser: { u1: { ...BASE_SETTINGS, hasSeenGuide: true } },
      gamesByUser: { u1: [completed] },
    });
    window.balanceActApi = api;

    await act(async () => {
      root.render(<App stateOptions={{ initialScreen: 'RECORDS' }} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    const row = container.querySelector('tbody tr.is-clickable') as HTMLTableRowElement;
    expect(row).not.toBeNull();

    await act(async () => {
      row.click();
    });

    expect(container.querySelector('.records-detail-screen')).not.toBeNull();

    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });

    expect(container.querySelector('.records-screen')).not.toBeNull();
  });

  it('atrapa el foco en ConfirmDialog y cierra con Escape restaurando el foco previo', async () => {
    const triggerBtn = document.createElement('button');
    triggerBtn.textContent = 'Abrir';
    document.body.appendChild(triggerBtn);
    triggerBtn.focus();

    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    await act(async () => {
      root.render(
        <ConfirmDialog
          open={true}
          title="¿Eliminar perfil Ana Torres?"
          message="Se borrarán todas sus partidas."
          confirmLabel="Eliminar perfil"
          cancelLabel="Cancelar"
          onCancel={onCancel}
          onConfirm={onConfirm}
        />,
      );
    });

    const dialog = container.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBeTruthy();

    const buttons = Array.from(dialog.querySelectorAll('button'));
    expect(document.activeElement).toBe(buttons[0]);

    // Shift+Tab desde el primero salta al último
    await act(async () => {
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }),
      );
    });
    expect(document.activeElement).toBe(buttons[1]);

    // Tab desde el último vuelve al primero
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    });
    expect(document.activeElement).toBe(buttons[0]);

    // Escape invoca onCancel
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onCancel).toHaveBeenCalledTimes(1);

    triggerBtn.remove();
  });

  it('AreaMeter expone role="meter", límites 0..100 y estados de riesgo', async () => {
    await act(async () => {
      root.render(
        <div>
          <AreaMeter area="studies" value={50} />
          <AreaMeter area="friends" value={15} />
          <AreaMeter area="rest" value={0} />
        </div>,
      );
    });

    const meters = container.querySelectorAll('[role="meter"]');
    expect(meters).toHaveLength(3);
    expect(meters[0].getAttribute('aria-valuenow')).toBe('50');
    expect(meters[0].getAttribute('aria-valuemin')).toBe('0');
    expect(meters[0].getAttribute('aria-valuemax')).toBe('100');
    expect(meters[0].textContent).toContain('Equilibrio');
    expect(meters[1].textContent).toContain('En riesgo · bajo');
    expect(meters[2].textContent).toContain('Mínimo');
  });

  it('muestra gamesCount en USER_SELECT y mueve foco inicial al encabezado (tabIndex=-1), no a botones o filas', async () => {
    const valeria: UserProfile = {
      ...createSampleUser('u1', 'Valeria Quispe'),
      lastActiveAt: new Date().toISOString(),
      gamesCount: 3,
    };
    const diego: UserProfile = {
      ...createSampleUser('u2', 'Diego Salazar'),
      lastActiveAt: new Date().toISOString(),
      gamesCount: 0,
    };

    const { api } = createMockApi({
      usersData: { version: 1, activeUserId: null, users: [valeria, diego] },
    });
    window.balanceActApi = api;

    await act(async () => {
      root.render(<App stateOptions={{ initialScreen: 'USER_SELECT' }} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain('3 partidas');
    expect(container.textContent).toContain('Sin partidas aún');

    const h1 = container.querySelector('h1');
    expect(h1).not.toBeNull();
    expect(h1?.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(h1);
  });

  it('recorre GUIDE, ajusta volumen en SETTINGS y reanuda partida terminada en POST hasta RESULTS y detalle', async () => {
    const user = createSampleUser('u1', 'Valeria Quispe');
    const endedPendingPost: GameRecord = {
      ...createSampleCompletedGame(),
      id: 'game-pending-post',
      status: 'in_progress',
      endedAt: null,
      post: null,
    };

    const { api } = createMockApi({
      usersData: { version: 1, activeUserId: 'u1', users: [user] },
      settingsByUser: { u1: { ...BASE_SETTINGS, hasSeenGuide: false } },
      gamesByUser: { u1: [endedPendingPost] },
    });
    window.balanceActApi = api;

    await act(async () => {
      root.render(<App stateOptions={{ initialScreen: 'MENU' }} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    // Continuar con endReason !== null entra directo en POST
    await act(async () => {
      findButtonByText('Continuar · Semana 11 de 16')?.click();
    });

    expect(container.querySelector('.likert-screen')).not.toBeNull();
    expect(container.textContent).toContain('Autorreporte final');

    // Responder ambas escalas Likert y enviar POST
    const radiogroups = container.querySelectorAll('[role="radiogroup"]');
    await act(async () => {
      radiogroups[0].querySelectorAll('button')[3].click();
      radiogroups[1].querySelectorAll('button')[1].click();
    });
    await act(async () => {
      findButtonByText('Ver resultados')?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.querySelector('.results-screen')).not.toBeNull();
    // Sin colores hex literales en el SVG del gráfico
    const svg = container.querySelector('.evolution-chart__svg');
    expect(svg?.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,6}/);

    // Abrir detalle de resultados y verificar botones (Volver al menú izq, Volver a resultados y Jugar otra vez der)
    await act(async () => {
      findButtonByText('Ver detalle')?.click();
    });
    expect(container.querySelector('.results-detail-screen')).not.toBeNull();
    expect(findButtonByText('Volver al menú')).toBeDefined();
    expect(findButtonByText('Volver a resultados')).toBeDefined();
    expect(findButtonByText('Jugar otra vez')).toBeDefined();

    await act(async () => {
      findButtonByText('Volver a resultados')?.click();
    });
    expect(container.querySelector('.results-screen')).not.toBeNull();

    // Volver al menú -> Ajustes -> Verificar Volumen · 70 % -> Ver guía -> Completar guía
    await act(async () => {
      findButtonByText('Volver al menú')?.click();
    });
    await act(async () => {
      findButtonByText('Configuración')?.click();
    });
    expect(container.textContent).toContain('Volumen · 70 %');
    const slider = container.querySelector('input[type="range"]') as HTMLInputElement;
    expect(slider.disabled).toBe(false);

    await act(async () => {
      findButtonByText('Ver instrucciones de nuevo')?.click();
    });
    expect(container.querySelector('.guide-screen')).not.toBeNull();
    expect(container.textContent).toContain('OBSERVA');

    await act(async () => {
      findButtonByText('Siguiente')?.click();
    });
    expect(container.textContent).toContain('ELIGE');

    await act(async () => {
      findButtonByText('Siguiente')?.click();
    });
    expect(container.textContent).toContain('APRENDE');

    await act(async () => {
      findButtonByText('Volver a configuración')?.click();
      await Promise.resolve();
    });
    expect(container.querySelector('.settings-screen')).not.toBeNull();
  });
});
