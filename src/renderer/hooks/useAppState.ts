import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ResumeState,
  completeGame,
  createNewGame,
  getResumeState,
  getStartDestination,
} from '../../logic';
import { normalizeProfileName, validateProfileName } from '../../logic/profileName';
import { DECK } from '../../shared/deck';
import {
  BalanceActApi,
  GameRecord,
  LikertPair,
  ScreenId,
  UserProfile,
  UserSettings,
  UsersData,
} from '../../shared/types';

export const SPLASH_DURATION_MS = 2500;

export const DEFAULT_SETTINGS: UserSettings = {
  version: 1,
  highContrast: false,
  textSize: 'normal',
  reduceMotion: false,
  audioEnabled: true,
  audioVolume: 0.7,
  hasSeenGuide: false,
};

export const DEFAULT_USERS_DATA: UsersData = {
  version: 1,
  activeUserId: null,
  users: [],
};

export type GuideOrigin = 'MENU' | 'SETTINGS';

function getApi(): BalanceActApi | undefined {
  return typeof window !== 'undefined' ? window.balanceActApi : undefined;
}

function invokeSafe<T>(fn: (() => Promise<T>) | undefined): Promise<T> {
  if (typeof fn !== 'function') {
    return Promise.reject(new Error('API IPC no disponible.'));
  }
  try {
    return Promise.resolve(fn());
  } catch (err) {
    return Promise.reject(err);
  }
}

let gameIdSequence = 0;

function generateGameId(): string {
  gameIdSequence = (gameIdSequence + 1) % 1_000_000;
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
      ? Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) =>
          b.toString(16).padStart(2, '0'),
        ).join('')
      : Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  return `game-${Date.now()}-${gameIdSequence}-${randomPart}`;
}

export interface UseAppStateOptions {
  splashDurationMs?: number;
  initialScreen?: ScreenId;
}

export interface AppState {
  screen: ScreenId;
  usersData: UsersData;
  activeUser: UserProfile | null;
  settings: UserSettings;
  games: GameRecord[];
  currentGame: GameRecord | null;
  resumeState: ResumeState | null;
  guideOrigin: GuideOrigin;
  errorMessage: string | null;
  clearError: () => void;
  navigateTo: (screen: ScreenId) => void;
  selectProfile: (userId: string) => Promise<void>;
  createOrEnterProfile: (rawName: string) => Promise<boolean>;
  deleteProfile: (userId: string) => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  openGuide: (origin: GuideOrigin) => void;
  finishGuide: () => Promise<void>;
  backFromGuide: () => void;
  startFromMenu: () => void;
  continueFromMenu: () => void;
  discardAndStartNew: () => Promise<void>;
  submitPre: (pre: LikertPair) => Promise<void>;
  saveGameCheckpoint: (updatedGame: GameRecord) => Promise<void>;
  completeGameSession: (completedGame: GameRecord) => Promise<void>;
  submitPost: (post: LikertPair) => Promise<void>;
  playAgain: () => void;
}

export function useAppState(options: UseAppStateOptions = {}): AppState {
  const splashDurationMs = options.splashDurationMs ?? SPLASH_DURATION_MS;
  const [screen, setScreen] = useState<ScreenId>(options.initialScreen ?? 'SPLASH');
  const [usersData, setUsersData] = useState<UsersData>(DEFAULT_USERS_DATA);
  const [activeUser, setActiveUser] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [games, setGames] = useState<GameRecord[]>([]);
  const [currentGame, setCurrentGame] = useState<GameRecord | null>(null);
  const [guideOrigin, setGuideOrigin] = useState<GuideOrigin>('MENU');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  // Aplicar ajustes al instante en la raíz del documento
  useEffect(() => {
    const root = document.documentElement;
    if (settings.highContrast) {
      root.setAttribute('data-contrast', 'high');
    } else {
      root.removeAttribute('data-contrast');
    }
    root.setAttribute('data-text-size', settings.textSize);
    root.setAttribute('data-reduce-motion', settings.reduceMotion ? 'true' : 'false');
  }, [settings.highContrast, settings.textSize, settings.reduceMotion]);

  // Precarga en paralelo durante SPLASH y transición a USER_SELECT
  useEffect(() => {
    let cancelled = false;
    const api = getApi();

    const preload = async () => {
      if (!api) {
        return;
      }
      const [usersRes, activeRes, settingsRes, gamesRes] = await Promise.allSettled([
        invokeSafe(() => api.getUsers()),
        invokeSafe(() => api.getActiveUser()),
        invokeSafe(() => api.getSettings()),
        invokeSafe(() => api.getGames()),
      ]);

      if (cancelled) {
        return;
      }

      if (usersRes.status === 'fulfilled') {
        setUsersData(usersRes.value);
      }
      if (activeRes.status === 'fulfilled') {
        setActiveUser(activeRes.value);
      }
      if (settingsRes.status === 'fulfilled') {
        setSettings(settingsRes.value);
      }
      if (gamesRes.status === 'fulfilled') {
        setGames(gamesRes.value);
      }
    };

    const preloadPromise = preload();

    if (options.initialScreen && options.initialScreen !== 'SPLASH') {
      return () => {
        cancelled = true;
      };
    }

    const timer = window.setTimeout(() => {
      void preloadPromise.finally(() => {
        if (!cancelled) {
          setScreen((prev) => (prev === 'SPLASH' ? 'USER_SELECT' : prev));
        }
      });
    }, splashDurationMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [options.initialScreen, splashDurationMs]);

  const resumeState = useMemo(() => getResumeState(games), [games]);

  const navigateTo = useCallback((next: ScreenId) => {
    setErrorMessage(null);
    setScreen(next);
    if (next === 'USER_SELECT') {
      const api = getApi();
      if (api) {
        void invokeSafe(() => api.getUsers())
          .then((fresh) => setUsersData(fresh))
          .catch(() => {});
      }
    }
  }, []);

  const loadActiveProfileState = useCallback(async (api: BalanceActApi) => {
    const [usersRes, settingsRes, gamesRes] = await Promise.all([
      invokeSafe(() => api.getUsers()),
      invokeSafe(() => api.getSettings()),
      invokeSafe(() => api.getGames()),
    ]);
    setUsersData(usersRes);
    setSettings(settingsRes);
    setGames(gamesRes);
  }, []);

  const selectProfile = useCallback(
    async (userId: string) => {
      setErrorMessage(null);
      const api = getApi();
      if (!api) {
        const found = usersData.users.find((u) => u.id === userId) ?? null;
        setActiveUser(found);
        setScreen('MENU');
        return;
      }
      try {
        const selected = await invokeSafe(() => api.selectUser(userId));
        setActiveUser(selected);
        setCurrentGame(null);
        await loadActiveProfileState(api);
        setScreen('MENU');
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'No se pudo seleccionar el perfil.');
      }
    },
    [loadActiveProfileState, usersData.users],
  );

  const createOrEnterProfile = useCallback(
    async (rawName: string): Promise<boolean> => {
      setErrorMessage(null);
      const validation = validateProfileName(rawName);
      if (!validation.valid) {
        setErrorMessage(validation.error ?? 'Nombre de perfil inválido.');
        return false;
      }

      const normalized = normalizeProfileName(validation.trimmed);
      const existing = usersData.users.find(
        (u) => normalizeProfileName(u.name) === normalized,
      );

      if (existing) {
        await selectProfile(existing.id);
        return true;
      }

      const api = getApi();
      if (!api) {
        const created: UserProfile = {
          id: `local-${Date.now()}`,
          name: validation.trimmed,
          createdAt: new Date().toISOString(),
          lastActiveAt: new Date().toISOString(),
        };
        setUsersData((prev) => ({
          ...prev,
          activeUserId: created.id,
          users: [...prev.users, created],
        }));
        setActiveUser(created);
        setSettings(DEFAULT_SETTINGS);
        setGames([]);
        setCurrentGame(null);
        setScreen('MENU');
        return true;
      }

      try {
        const created = await invokeSafe(() => api.createUser(validation.trimmed));
        setActiveUser(created);
        setCurrentGame(null);
        await loadActiveProfileState(api);
        setScreen('MENU');
        return true;
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'No se pudo crear el perfil.');
        return false;
      }
    },
    [loadActiveProfileState, selectProfile, usersData.users],
  );

  const deleteProfile = useCallback(
    async (userId: string) => {
      setErrorMessage(null);
      const api = getApi();
      const wasActive = activeUser?.id === userId;

      if (!api) {
        setUsersData((prev) => ({
          ...prev,
          activeUserId: prev.activeUserId === userId ? null : prev.activeUserId,
          users: prev.users.filter((u) => u.id !== userId),
        }));
        if (wasActive) {
          setActiveUser(null);
          setSettings(DEFAULT_SETTINGS);
          setGames([]);
          setCurrentGame(null);
        }
        return;
      }

      try {
        const updatedUsers = await invokeSafe(() => api.deleteUser(userId));
        setUsersData(updatedUsers);
        if (wasActive) {
          setActiveUser(null);
          setSettings(DEFAULT_SETTINGS);
          setGames([]);
          setCurrentGame(null);
        }
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'No se pudo eliminar el perfil.');
      }
    },
    [activeUser?.id],
  );

  const updateSettings = useCallback(async (patch: Partial<UserSettings>) => {
    setErrorMessage(null);
    setSettings((prev) => ({ ...prev, ...patch }));
    const api = getApi();
    if (!api) {
      return;
    }
    try {
      const saved = await invokeSafe(() => api.updateSettings(patch));
      setSettings(saved);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudieron guardar los ajustes.');
    }
  }, []);

  const openGuide = useCallback((origin: GuideOrigin) => {
    setErrorMessage(null);
    setGuideOrigin(origin);
    setScreen('GUIDE');
  }, []);

  const finishGuide = useCallback(async () => {
    setErrorMessage(null);
    if (!settings.hasSeenGuide) {
      await updateSettings({ hasSeenGuide: true });
    }
    if (guideOrigin === 'SETTINGS') {
      setScreen('SETTINGS');
    } else {
      setScreen('PRE');
    }
  }, [guideOrigin, settings.hasSeenGuide, updateSettings]);

  const backFromGuide = useCallback(() => {
    setErrorMessage(null);
    if (guideOrigin === 'SETTINGS') {
      setScreen('SETTINGS');
    } else {
      setScreen('MENU');
    }
  }, [guideOrigin]);

  const startFromMenu = useCallback(() => {
    setErrorMessage(null);
    const dest = getStartDestination(settings);
    if (dest === 'GUIDE') {
      setGuideOrigin('MENU');
    }
    setScreen(dest);
  }, [settings]);

  const continueFromMenu = useCallback(() => {
    setErrorMessage(null);
    if (!resumeState) {
      return;
    }
    setCurrentGame(resumeState.game);
    setScreen(resumeState.screen);
  }, [resumeState]);

  const discardAndStartNew = useCallback(async () => {
    setErrorMessage(null);
    const api = getApi();
    if (api) {
      try {
        const updatedGames = await invokeSafe(() => api.discardGame());
        setGames(updatedGames);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'No se pudo descartar la partida.');
        return;
      }
    } else {
      setGames((prev) => prev.filter((g) => g.status !== 'in_progress'));
    }
    setCurrentGame(null);
    const dest = getStartDestination(settings);
    if (dest === 'GUIDE') {
      setGuideOrigin('MENU');
    }
    setScreen(dest);
  }, [settings]);

  const submitPre = useCallback(async (pre: LikertPair) => {
    setErrorMessage(null);
    const newGame = createNewGame(pre, DECK, Math.random, { id: generateGameId() });
    const api = getApi();
    if (api) {
      try {
        const updatedGames = await invokeSafe(() => api.saveCheckpoint(newGame));
        setGames(updatedGames);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'No se pudo iniciar la partida.');
        return;
      }
    } else {
      setGames((prev) => [newGame, ...prev]);
    }
    setCurrentGame(newGame);
    setScreen('GAME');
  }, []);

  const saveGameCheckpoint = useCallback(async (updatedGame: GameRecord) => {
    setCurrentGame(updatedGame);
    const api = getApi();
    if (api) {
      try {
        const updatedGames = await invokeSafe(() => api.saveCheckpoint(updatedGame));
        setGames(updatedGames);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'No se pudo guardar la partida.');
      }
    } else {
      setGames((prev) => {
        const exists = prev.some((g) => g.id === updatedGame.id);
        return exists
          ? prev.map((g) => (g.id === updatedGame.id ? updatedGame : g))
          : [updatedGame, ...prev];
      });
    }
  }, []);

  const completeGameSession = useCallback(
    async (completedGame: GameRecord) => {
      await saveGameCheckpoint(completedGame);
      setScreen('POST');
    },
    [saveGameCheckpoint],
  );

  const submitPost = useCallback(
    async (post: LikertPair) => {
      setErrorMessage(null);
      const baseGame = currentGame ?? resumeState?.game;
      if (!baseGame) {
        setScreen('MENU');
        return;
      }
      const finalized = completeGame(baseGame, post);
      const api = getApi();
      if (api) {
        try {
          const updatedGames = await invokeSafe(() => api.saveCheckpoint(finalized));
          setGames(updatedGames);
        } catch (err) {
          setErrorMessage(
            err instanceof Error ? err.message : 'No se pudo guardar el cierre de partida.',
          );
          return;
        }
      } else {
        setGames((prev) =>
          prev.map((g) => (g.id === finalized.id ? finalized : g)),
        );
      }
      setCurrentGame(finalized);
      setScreen('RESULTS');
    },
    [currentGame, resumeState?.game],
  );

  const playAgain = useCallback(() => {
    setErrorMessage(null);
    setScreen('PRE');
  }, []);

  return {
    screen,
    usersData,
    activeUser,
    settings,
    games,
    currentGame,
    resumeState,
    guideOrigin,
    errorMessage,
    clearError,
    navigateTo,
    selectProfile,
    createOrEnterProfile,
    deleteProfile,
    updateSettings,
    openGuide,
    finishGuide,
    backFromGuide,
    startFromMenu,
    continueFromMenu,
    discardAndStartNew,
    submitPre,
    saveGameCheckpoint,
    completeGameSession,
    submitPost,
    playAgain,
  };
}
