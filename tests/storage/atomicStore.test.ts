import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { USER_ID_PATTERN } from '../../electron/ipcValidation';
import {
  AtomicStore,
  DEFAULT_USER_SETTINGS,
  resolveCanonicalStoragePath,
  StoreError,
} from '../../electron/storage/atomicStore';
import { GameRecord } from '../../src/shared/types';

function makeGame(overrides: Partial<GameRecord> = {}): GameRecord {
  return {
    id: 'game-1',
    startedAt: '2026-12-14T03:00:00.000Z',
    endedAt: null,
    status: 'in_progress',
    pre: { mood: 3, stress: 2 },
    post: null,
    values: { studies: 55, friends: 45, rest: 50 },
    weeksPlayed: 1,
    pendingCardId: 'c02',
    decisions: [
      {
        week: 1,
        cardId: 'c01',
        side: 'left',
        before: { studies: 50, friends: 50, rest: 50 },
        delta: { studies: 5, friends: -5, rest: 0 },
        after: { studies: 55, friends: 45, rest: 50 },
        ceded: ['friends'],
        rebalance: false,
        decisionMs: 1200,
      },
    ],
    endReason: null,
    limitHits: [],
    cededCounts: { studies: 0, friends: 1, rest: 0 },
    rebalanceCount: 0,
    activeMs: 1200,
    meanDecisionMs: 1200,
    ...overrides,
  };
}

describe('AtomicStore — Persistencia, perfiles y partidas', () => {
  let tempDir: string;
  let store: AtomicStore;

  beforeEach(async () => {
    tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'balanceact-test-'));
    store = new AtomicStore(tempDir);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    delete process.env.BALANCEACT_DATA_DIR;
    try {
      await fs.promises.rm(tempDir, { recursive: true, force: true });
    } catch {
      // Ignorar si ya fue removido
    }
  });

  it('resuelve %LOCALAPPDATA%/BalanceAct (sin Roaming) y permite redirección con BALANCEACT_DATA_DIR', () => {
    delete process.env.BALANCEACT_DATA_DIR;
    const canonical = resolveCanonicalStoragePath();
    if (process.platform === 'win32') {
      expect(canonical).toContain('BalanceAct');
      expect(canonical.toLowerCase()).toContain('local');
      expect(canonical.toLowerCase()).not.toContain('roaming');
    }

    const customTarget = path.join(tempDir, 'redirected');
    process.env.BALANCEACT_DATA_DIR = customTarget;
    expect(resolveCanonicalStoragePath()).toBe(path.resolve(customTarget));
    expect(store.getStoragePath()).toBe(tempDir);
  });

  it('escenario desde cero: sin carpeta previa inicializa users.json y devuelve valores por defecto con hasSeenGuide false', async () => {
    const freshDir = path.join(tempDir, 'nested', 'fresh-store');
    const freshStore = new AtomicStore(freshDir);

    expect(fs.existsSync(freshDir)).toBe(false);
    await freshStore.ensureInitialized();

    expect(fs.existsSync(path.join(freshDir, 'users.json'))).toBe(true);
    const usersData = await freshStore.getUsers();
    expect(usersData).toEqual({ version: 1, activeUserId: null, users: [] });
    expect(await freshStore.getActiveUser()).toBeNull();

    const defaultSettings = await freshStore.getSettings();
    expect(defaultSettings).toEqual(DEFAULT_USER_SETTINGS);
    expect(defaultSettings.hasSeenGuide).toBe(false);
    expect(await freshStore.getGames()).toEqual([]);
  });

  it('escenario con datos previos: carga usuarios, ajustes y partidas existentes al reiniciar', async () => {
    const alice = await store.createUser('Alice');
    expect(alice.id).toMatch(USER_ID_PATTERN);
    await store.updateSettings({ highContrast: true, textSize: 'large', audioVolume: 0.4 });
    await store.saveCheckpoint(
      makeGame({ id: 'game-prev', weeksPlayed: 7, pendingCardId: 'c10' })
    );

    // Simular reinicio de la aplicación con una nueva instancia sobre el mismo directorio
    const restartedStore = new AtomicStore(tempDir);
    await restartedStore.ensureInitialized();

    const active = await restartedStore.getActiveUser();
    expect(active?.id).toBe(alice.id);
    expect(active?.name).toBe('Alice');

    const settings = await restartedStore.getSettings();
    expect(settings.highContrast).toBe(true);
    expect(settings.textSize).toBe('large');
    expect(settings.audioVolume).toBe(0.4);
    expect(settings.hasSeenGuide).toBe(false);

    const games = await restartedStore.getGames();
    expect(games).toHaveLength(1);
    expect(games[0].id).toBe('game-prev');
    expect(games[0].weeksPlayed).toBe(7);
    expect(games[0].pendingCardId).toBe('c10');
  });

  it('reingreso del mismo perfil: coincide sin distinguir mayúsculas ni espacios extremos y no duplica', async () => {
    const created = await store.createUser('María López');
    await store.updateSettings({ reduceMotion: true });

    await store.createUser('Otro Estudiante');
    expect((await store.getUsers()).users).toHaveLength(2);

    const reentered = await store.createUser('  maría lópez  ');
    expect(reentered.id).toBe(created.id);
    expect(reentered.name).toBe('María López');

    const usersData = await store.getUsers();
    expect(usersData.users).toHaveLength(2);
    expect(usersData.activeUserId).toBe(created.id);
    expect((await store.getSettings()).reduceMotion).toBe(true);
  });

  it('aísla completamente ajustes y partidas entre dos perfiles y conserva claves existentes al actualizar', async () => {
    const est1 = await store.createUser('Estudiante 1');
    const est2 = await store.createUser('Estudiante 2');

    await store.selectUser(est1.id);
    await store.updateSettings({
      highContrast: true,
      textSize: 'large',
      audioEnabled: false,
      audioVolume: 0.2,
    });
    // Parche parcial debe conservar el resto de claves ya configuradas
    const afterPartial = await store.updateSettings({ hasSeenGuide: true });
    expect(afterPartial).toEqual({
      version: 1,
      highContrast: true,
      textSize: 'large',
      reduceMotion: false,
      audioEnabled: false,
      audioVolume: 0.2,
      hasSeenGuide: true,
    });

    await store.saveCheckpoint(makeGame({ id: 'g-est1', weeksPlayed: 4 }));

    await store.selectUser(est2.id);
    expect(await store.getSettings()).toEqual(DEFAULT_USER_SETTINGS);
    expect(await store.getGames()).toEqual([]);

    await store.updateSettings({ hasSeenGuide: true, audioVolume: 0.9 });
    await store.saveCheckpoint(
      makeGame({
        id: 'g-est2',
        status: 'completed',
        weeksPlayed: 16,
        endReason: 'semester',
        endedAt: '2026-12-14T03:20:00.000Z',
        pendingCardId: null,
      })
    );

    // Volver al perfil 1 y verificar integridad
    await store.selectUser(est1.id);
    const est1Settings = await store.getSettings();
    expect(est1Settings.highContrast).toBe(true);
    expect(est1Settings.audioEnabled).toBe(false);
    expect(est1Settings.hasSeenGuide).toBe(true);

    const est1Games = await store.getGames();
    expect(est1Games.map((g) => g.id)).toEqual(['g-est1']);
  });

  it('soporta escrituras concurrentes rápidas sin corrupción ni archivos .tmp residuales', async () => {
    const user = await store.createUser('Concurrencia');

    const settingsPromises = Array.from({ length: 15 }, (_, idx) =>
      store.updateSettings({
        audioVolume: idx / 14,
        highContrast: idx % 2 === 0,
      })
    );
    const checkpointPromises = Array.from({ length: 8 }, (_, idx) =>
      store.saveCheckpoint(
        makeGame({
          id: 'game-concurrent',
          weeksPlayed: idx + 1,
          activeMs: (idx + 1) * 1000,
        })
      )
    );

    await Promise.all([...settingsPromises, ...checkpointPromises]);

    const userDir = path.join(tempDir, 'users', user.id);
    const files = await fs.promises.readdir(userDir);
    expect(files.filter((f) => f.endsWith('.tmp'))).toHaveLength(0);

    const rawSettings = await fs.promises.readFile(path.join(userDir, 'settings.json'), 'utf-8');
    expect(() => JSON.parse(rawSettings)).not.toThrow();

    const games = await store.getGames();
    expect(games).toHaveLength(1);
    expect(games[0].id).toBe('game-concurrent');
  });

  it('reintenta rename ante EPERM/EBUSY en Windows y limpia el archivo temporal si falla definitivamente', async () => {
    const user = await store.createUser('Reintentos');
    const userDir = path.join(tempDir, 'users', user.id);

    const originalRename = fs.promises.rename.bind(fs.promises);

    // Caso 1: falla dos veces con EPERM y EBUSY, luego tiene éxito en el 3er intento
    let callCount = 0;
    const retrySpy = vi.spyOn(fs.promises, 'rename').mockImplementation(async (oldPath, newPath) => {
      callCount++;
      if (callCount === 1) {
        throw Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM' });
      }
      if (callCount === 2) {
        throw Object.assign(new Error('EBUSY: resource busy or locked'), { code: 'EBUSY' });
      }
      return originalRename(oldPath, newPath);
    });

    const updated = await store.updateSettings({ highContrast: true });
    expect(updated.highContrast).toBe(true);
    expect(retrySpy).toHaveBeenCalledTimes(3);
    expect((await fs.promises.readdir(userDir)).filter((f) => f.endsWith('.tmp'))).toHaveLength(0);

    retrySpy.mockRestore();

    // Caso 2: falla definitivamente con EBUSY en todos los intentos -> limpia .tmp y conserva archivo previo
    const failSpy = vi
      .spyOn(fs.promises, 'rename')
      .mockRejectedValue(Object.assign(new Error('EBUSY: locked'), { code: 'EBUSY' }));

    await expect(store.updateSettings({ textSize: 'large' })).rejects.toThrow('EBUSY');
    expect(failSpy).toHaveBeenCalledTimes(5);
    expect((await fs.promises.readdir(userDir)).filter((f) => f.endsWith('.tmp'))).toHaveLength(0);

    failSpy.mockRestore();
    const persistedAfterFail = await store.getSettings();
    expect(persistedAfterFail.highContrast).toBe(true);
    expect(persistedAfterFail.textSize).toBe('normal');

    // Caso 3: error no reintentable (ENOSPC) falla de inmediato y limpia .tmp
    const nonRetrySpy = vi
      .spyOn(fs.promises, 'rename')
      .mockRejectedValue(Object.assign(new Error('ENOSPC: no space left'), { code: 'ENOSPC' }));

    await expect(store.updateSettings({ reduceMotion: true })).rejects.toThrow('ENOSPC');
    expect(nonRetrySpy).toHaveBeenCalledTimes(1);
    expect((await fs.promises.readdir(userDir)).filter((f) => f.endsWith('.tmp'))).toHaveLength(0);
  });

  it('rechaza traversal de rutas en selectUser, deleteUser y users.json manipulado', async () => {
    const outsideSentinel = path.join(tempDir, 'outside-secret.txt');
    await fs.promises.writeFile(outsideSentinel, 'intacto', 'utf-8');

    for (const evilId of ['../outside-secret.txt', '..\\..\\evil', 'C:\\Windows', 'user-bad_id']) {
      await expect(store.selectUser(evilId)).rejects.toThrow(StoreError);
      await expect(store.deleteUser(evilId)).rejects.toThrow(StoreError);
    }

    // users.json manipulado en disco con id traversal no permite leer ni borrar fuera de users/
    await fs.promises.writeFile(
      path.join(tempDir, 'users.json'),
      JSON.stringify({
        version: 1,
        activeUserId: '../evil',
        users: [{ id: '../evil', name: 'Evil', createdAt: '2026-01-01', lastActiveAt: '2026-01-01' }],
      }),
      'utf-8'
    );

    const parsed = await store.getUsers();
    expect(parsed.activeUserId).toBeNull();
    expect(parsed.users).toEqual([]);
    expect(await store.getActiveUser()).toBeNull();
    expect(await fs.promises.readFile(outsideSentinel, 'utf-8')).toBe('intacto');
  });

  it('recupera valores por defecto ante archivos JSON corruptos', async () => {
    const user = await store.createUser('Corrupto');
    const userDir = path.join(tempDir, 'users', user.id);

    await fs.promises.writeFile(path.join(userDir, 'settings.json'), '{bad json', 'utf-8');
    await fs.promises.writeFile(path.join(userDir, 'games.json'), 'NOT_ARRAY', 'utf-8');

    expect(await store.getSettings()).toEqual(DEFAULT_USER_SETTINGS);
    expect(await store.getGames()).toEqual([]);

    // users.json corrupto tampoco rompe getUsers ni getActiveUser
    await fs.promises.writeFile(path.join(tempDir, 'users.json'), '{broken', 'utf-8');
    expect(await store.getUsers()).toEqual({ version: 1, activeUserId: null, users: [] });
    expect(await store.getActiveUser()).toBeNull();
  });

  it('saveCheckpoint actualiza por id, nunca deja dos in_progress y conserva completadas; discardGame solo elimina in_progress', async () => {
    await store.createUser('Partidas');

    const completed = makeGame({
      id: 'game-done',
      status: 'completed',
      weeksPlayed: 16,
      endedAt: '2026-12-14T03:20:00.000Z',
      endReason: 'semester',
      pendingCardId: null,
      post: { mood: 4, stress: 1 },
    });
    await store.saveCheckpoint(completed);

    const inProgress1 = makeGame({
      id: 'game-wip-1',
      status: 'in_progress',
      weeksPlayed: 2,
    });
    await store.saveCheckpoint(inProgress1);

    // Actualizar misma partida in_progress por id
    const inProgress1Updated = makeGame({
      id: 'game-wip-1',
      status: 'in_progress',
      weeksPlayed: 5,
    });
    const afterUpdate = await store.saveCheckpoint(inProgress1Updated);
    expect(afterUpdate).toHaveLength(2);
    expect(afterUpdate.find((g) => g.id === 'game-wip-1')?.weeksPlayed).toBe(5);

    // Guardar una segunda partida in_progress con distinto id reemplaza la in_progress previa y conserva completadas
    const inProgress2 = makeGame({
      id: 'game-wip-2',
      status: 'in_progress',
      weeksPlayed: 1,
    });
    const afterNewInProgress = await store.saveCheckpoint(inProgress2);
    expect(afterNewInProgress.filter((g) => g.status === 'in_progress')).toHaveLength(1);
    expect(afterNewInProgress.find((g) => g.status === 'in_progress')?.id).toBe('game-wip-2');
    expect(afterNewInProgress.filter((g) => g.status === 'completed').map((g) => g.id)).toEqual([
      'game-done',
    ]);

    const afterDiscard = await store.discardGame();
    expect(afterDiscard).toHaveLength(1);
    expect(afterDiscard[0].id).toBe('game-done');
    expect(afterDiscard[0].status).toBe('completed');
  });

  it('deleteUser borra la carpeta del perfil y deja activeUserId en null si era el activo', async () => {
    const u1 = await store.createUser('Primero');
    const u2 = await store.createUser('Segundo');
    const u2Dir = path.join(tempDir, 'users', u2.id);
    expect(fs.existsSync(u2Dir)).toBe(true);

    // u2 es el activo
    const afterDeleteActive = await store.deleteUser(u2.id);
    expect(afterDeleteActive.activeUserId).toBeNull();
    expect(afterDeleteActive.users.map((u) => u.id)).toEqual([u1.id]);
    expect(fs.existsSync(u2Dir)).toBe(false);
    expect(await store.getActiveUser()).toBeNull();

    // Si u1 es activo y se intenta borrar un id válido inexistente, u1 permanece activo
    await store.selectUser(u1.id);
    const afterMissing = await store.deleteUser('user-1700000000000-000000');
    expect(afterMissing.activeUserId).toBe(u1.id);
  });

  it('devuelve mensajes claros en español sin rutas para perfil inexistente, nombre inválido y sin perfil activo', async () => {
    await expect(store.updateSettings({ highContrast: true })).rejects.toThrow(
      'No hay un perfil activo seleccionado.'
    );
    await expect(store.saveCheckpoint(makeGame())).rejects.toThrow(
      'No hay un perfil activo seleccionado.'
    );
    await expect(store.discardGame()).rejects.toThrow('No hay un perfil activo seleccionado.');

    await expect(store.selectUser('user-1700000000000-000000')).rejects.toThrow(
      'Perfil no encontrado.'
    );

    await expect(store.createUser('Nombre@Invalido')).rejects.toThrow(
      'Usa solo letras, números, espacios, guion (-) o punto (.).'
    );
  });

  it('calcula gamesCount por perfil contando solo partidas completadas sin exponer datos ni leer valores manipulados de users.json', async () => {
    const u1 = await store.createUser('Valeria');
    const u2 = await store.createUser('Diego');

    // Valeria: 2 completadas + 1 en curso => gamesCount = 2
    await store.selectUser(u1.id);
    await store.saveCheckpoint(makeGame({ id: 'g-v-wip', status: 'in_progress' }));
    await store.saveCheckpoint(
      makeGame({
        id: 'g-v-1',
        status: 'completed',
        endedAt: '2026-12-14T04:00:00.000Z',
        post: { mood: 4, stress: 2 },
      })
    );
    await store.saveCheckpoint(
      makeGame({
        id: 'g-v-2',
        status: 'completed',
        endedAt: '2026-12-14T04:10:00.000Z',
        post: { mood: 3, stress: 3 },
      })
    );

    // Diego: 1 en curso únicamente => gamesCount = 0
    await store.selectUser(u2.id);
    await store.saveCheckpoint(makeGame({ id: 'g-d-wip', status: 'in_progress' }));

    // Manipular users.json con un gamesCount falso: getUsers debe ignorarlo y recalcular desde games.json
    const usersPath = path.join(tempDir, 'users.json');
    const rawUsers = JSON.parse(await fs.promises.readFile(usersPath, 'utf-8'));
    rawUsers.users[0].gamesCount = 999;
    await fs.promises.writeFile(usersPath, JSON.stringify(rawUsers, null, 2), 'utf-8');

    const listed = await store.getUsers();
    const valeria = listed.users.find((u) => u.id === u1.id);
    const diego = listed.users.find((u) => u.id === u2.id);

    expect(valeria?.gamesCount).toBe(2);
    expect(diego?.gamesCount).toBe(0);
    expect(valeria && 'decisions' in valeria).toBe(false);

    // deleteUser devuelve los perfiles restantes con su gamesCount actualizado
    const afterDelete = await store.deleteUser(u2.id);
    expect(afterDelete.users).toHaveLength(1);
    expect(afterDelete.users[0].id).toBe(u1.id);
    expect(afterDelete.users[0].gamesCount).toBe(2);
  });
});
