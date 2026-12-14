import { describe, expect, it } from 'vitest';
import {
  IpcValidationError,
  MAX_ID_LENGTH,
  sanitizeIpcError,
  USER_ID_PATTERN,
  validateGameRecord,
  validateGamesCount,
  validateSettingsPatch,
  validateUserId,
  validateUserName,
} from '../../electron/ipcValidation';
import { StoreError } from '../../electron/storage/atomicStore';
import { GameRecord } from '../../src/shared/types';

function makeValidGame(overrides: Partial<GameRecord> = {}): GameRecord {
  return {
    id: 'game-abc-1',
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
        decisionMs: 1450,
      },
    ],
    endReason: null,
    limitHits: [],
    cededCounts: { studies: 0, friends: 1, rest: 0 },
    rebalanceCount: 0,
    activeMs: 1450,
    meanDecisionMs: 1450,
    ...overrides,
  };
}

describe('Validación IPC: userId, traversal y createUser', () => {
  it('acepta únicamente el formato exacto generado por createUser', () => {
    const validId = 'user-1700000000000-a1b2c3';
    expect(USER_ID_PATTERN.test(validId)).toBe(true);
    expect(validateUserId(validId)).toBe(validId);
  });

  it.each([
    ['vacío', ''],
    ['no cadena', 42],
    ['punto actual', '.'],
    ['doble punto', '..'],
    ['traversal POSIX', '../users/otro'],
    ['traversal Windows', '..\\users\\otro'],
    ['traversal anidado', 'user-1700000000000-a1b2c3/../../evil'],
    ['ruta absoluta POSIX', '/etc/passwd'],
    ['ruta absoluta Windows', 'C:\\Windows\\System32'],
    ['ruta UNC', '\\\\servidor\\recurso'],
    ['byte nulo', 'user-1700000000000-a1b2c3\0'],
    ['espacios', 'user-1700000000000-a1b2c3 '],
    ['mayúsculas en sufijo', 'user-1700000000000-A1B2C3'],
    ['guion bajo no esperado', 'user-123_abc'],
    ['sufijo corto', 'user-1700000000000-abc'],
    ['sin prefijo user-', 'perfil-1700000000000-a1b2c3'],
    ['nombre reservado Windows', 'CON'],
    ['demasiado largo', `user-${'1'.repeat(MAX_ID_LENGTH)}-a1b2c3`],
  ])('rechaza userId inválido o traversal (%s)', (_label, badId) => {
    expect(() => validateUserId(badId)).toThrow(IpcValidationError);
  });

  it('valida y recorta nombres de perfil según §6 con mensajes claros sin rutas', () => {
    expect(validateUserName('  Ana Sofía-01.  ')).toBe('Ana Sofía-01.');

    for (const invalid of ['', '   ', 'a'.repeat(33), 'Ana@123', 123]) {
      let thrown: unknown;
      try {
        validateUserName(invalid);
      } catch (err) {
        thrown = err;
      }
      expect(thrown).toBeInstanceOf(IpcValidationError);
      const msg = (thrown as Error).message;
      expect(msg).not.toMatch(/create-user:|C:\\|\/Users\//i);
    }
  });
});

describe('Validación IPC: updateSettings', () => {
  it('acepta ajustes parciales válidos dentro de rango', () => {
    expect(
      validateSettingsPatch({
        version: 1,
        highContrast: true,
        textSize: 'large',
        reduceMotion: false,
        audioEnabled: true,
        audioVolume: 0,
        hasSeenGuide: false,
      })
    ).toEqual({
      version: 1,
      highContrast: true,
      textSize: 'large',
      reduceMotion: false,
      audioEnabled: true,
      audioVolume: 0,
      hasSeenGuide: false,
    });

    expect(validateSettingsPatch({ highContrast: true })).toEqual({ highContrast: true });
  });

  it.each([
    ['null', null],
    ['array', []],
    ['string', 'settings'],
    ['clave desconocida', { highContrast: true, extraEvilKey: 'rejected' }],
    ['otra clave desconocida', { theme: 'dark' }],
    ['version distinta de 1', { version: 2 }],
    ['audioVolume negativo', { audioVolume: -0.01 }],
    ['audioVolume > 1', { audioVolume: 1.01 }],
    ['audioVolume NaN', { audioVolume: Number.NaN }],
    ['audioVolume Infinity', { audioVolume: Number.POSITIVE_INFINITY }],
    ['audioVolume string', { audioVolume: '0.5' }],
    ['textSize inválido', { textSize: 'huge' }],
    ['highContrast no booleano', { highContrast: 1 }],
    ['reduceMotion no booleano', { reduceMotion: 'true' }],
    ['audioEnabled no booleano', { audioEnabled: null }],
    ['hasSeenGuide no booleano', { hasSeenGuide: 0 }],
  ])('rechaza %s', (_label, payload) => {
    expect(() => validateSettingsPatch(payload)).toThrow(IpcValidationError);
  });
});

describe('Validación IPC: saveCheckpoint (GameRecord)', () => {
  it('acepta un GameRecord completo válido con semanas 0..16', () => {
    const valid = makeValidGame();
    expect(validateGameRecord(valid)).toEqual(valid);

    const zeroWeeks = makeValidGame({
      weeksPlayed: 0,
      values: { studies: 50, friends: 50, rest: 50 },
      cededCounts: { studies: 0, friends: 0, rest: 0 },
      meanDecisionMs: null,
      decisions: [],
      activeMs: 0,
    });
    expect(validateGameRecord(zeroWeeks)).toEqual(zeroWeeks);

    const completed = makeValidGame({
      status: 'completed',
      endedAt: '2026-12-14T03:15:00.000Z',
      weeksPlayed: 16,
      pendingCardId: null,
      endReason: 'semester',
      post: { mood: 5, stress: 2 },
    });
    expect(validateGameRecord(completed)).toEqual(completed);
  });

  it.each([
    ['null', null],
    ['array', []],
    ['id inválido con ruta', makeValidGame({ id: '../evil' })],
    ['startedAt inválido', makeValidGame({ startedAt: 'no-es-fecha' })],
    ['endedAt inválido', makeValidGame({ endedAt: 'fecha-mala' })],
    ['status inválido', makeValidGame({ status: 'abandoned' as GameRecord['status'] })],
    ['weeksPlayed negativo', makeValidGame({ weeksPlayed: -1 })],
    ['weeksPlayed > 16', makeValidGame({ weeksPlayed: 17 })],
    ['weeksPlayed decimal', makeValidGame({ weeksPlayed: 1.5 })],
    ['pre.mood fuera de rango 1..5', makeValidGame({ pre: { mood: 6, stress: 3 } })],
    ['pre.stress 0', makeValidGame({ pre: { mood: 3, stress: 0 } })],
    ['post inválido', makeValidGame({ post: { mood: 0, stress: 3 } })],
    ['values fuera de 0..100 (alto)', makeValidGame({ values: { studies: 105, friends: 50, rest: 50 } })],
    ['values fuera de 0..100 (bajo)', makeValidGame({ values: { studies: -5, friends: 50, rest: 50 } })],
    ['values decimal', makeValidGame({ values: { studies: 50.5, friends: 50, rest: 50 } })],
    ['pendingCardId inválido', makeValidGame({ pendingCardId: 'c25' })],
    ['pendingCardId traversal', makeValidGame({ pendingCardId: '../c01' })],
    ['endReason inválido', makeValidGame({ endReason: 'timeout' as GameRecord['endReason'] })],
    ['rebalanceCount > 16', makeValidGame({ rebalanceCount: 17 })],
    ['activeMs negativo', makeValidGame({ activeMs: -1 })],
    ['meanDecisionMs negativo', makeValidGame({ meanDecisionMs: -10 })],
    [
      'decisions con > 16 elementos',
      makeValidGame({
        decisions: Array.from({ length: 17 }, (_, i) => ({
          week: Math.min(16, i + 1),
          cardId: 'c01',
          side: 'left' as const,
          before: { studies: 50, friends: 50, rest: 50 },
          delta: { studies: 5, friends: -5, rest: 0 },
          after: { studies: 55, friends: 45, rest: 50 },
          ceded: ['friends' as const],
          rebalance: false,
          decisionMs: 100,
        })),
      }),
    ],
    [
      'decision.delta no múltiplo de 5',
      makeValidGame({
        decisions: [
          {
            week: 1,
            cardId: 'c01',
            side: 'left',
            before: { studies: 50, friends: 50, rest: 50 },
            delta: { studies: 7, friends: -5, rest: 0 },
            after: { studies: 57, friends: 45, rest: 50 },
            ceded: ['friends'],
            rebalance: false,
            decisionMs: 100,
          },
        ],
      }),
    ],
    [
      'decision.delta fuera de -20..20',
      makeValidGame({
        decisions: [
          {
            week: 1,
            cardId: 'c01',
            side: 'left',
            before: { studies: 50, friends: 50, rest: 50 },
            delta: { studies: 25, friends: -5, rest: 0 },
            after: { studies: 75, friends: 45, rest: 50 },
            ceded: ['friends'],
            rebalance: false,
            decisionMs: 100,
          },
        ],
      }),
    ],
    [
      'decision.week fuera de 1..16',
      makeValidGame({
        decisions: [
          {
            week: 0,
            cardId: 'c01',
            side: 'left',
            before: { studies: 50, friends: 50, rest: 50 },
            delta: { studies: 5, friends: -5, rest: 0 },
            after: { studies: 55, friends: 45, rest: 50 },
            ceded: ['friends'],
            rebalance: false,
            decisionMs: 100,
          },
        ],
      }),
    ],
    [
      'decision.cardId inválido',
      makeValidGame({
        decisions: [
          {
            week: 1,
            cardId: 'c99',
            side: 'left',
            before: { studies: 50, friends: 50, rest: 50 },
            delta: { studies: 5, friends: -5, rest: 0 },
            after: { studies: 55, friends: 45, rest: 50 },
            ceded: ['friends'],
            rebalance: false,
            decisionMs: 100,
          },
        ],
      }),
    ],
  ])('rechaza %s', (_label, payload) => {
    expect(() => validateGameRecord(payload)).toThrow(IpcValidationError);
  });
});

describe('Sanitización de errores IPC hacia el renderer', () => {
  it('conserva mensajes claros en español de validación y dominio sin rutas', () => {
    const valErr = sanitizeIpcError(
      new IpcValidationError('Escribe un nombre o código de estudiante.')
    );
    expect(valErr.message).toBe('Escribe un nombre o código de estudiante.');

    const storeErr = sanitizeIpcError(new StoreError('No hay un perfil activo seleccionado.'));
    expect(storeErr.message).toBe('No hay un perfil activo seleccionado.');
  });

  it('oculta rutas internas ante errores de sistema de archivos', () => {
    const fsErr = Object.assign(
      new Error(
        "EPERM: operation not permitted, rename 'C:\\Users\\alumno\\AppData\\Local\\BalanceAct\\users.json.tmp' -> 'C:\\Users\\alumno\\AppData\\Local\\BalanceAct\\users.json'"
      ),
      { code: 'EPERM' }
    );

    const sanitized = sanitizeIpcError(fsErr);
    expect(sanitized.message).toBe('No se pudo completar la operación en el almacenamiento local.');
    expect(sanitized.message).not.toContain('C:\\');
    expect(sanitized.message).not.toContain('AppData');
    expect(sanitized.message).not.toContain('BalanceAct');
  });
});

describe('Validación IPC: gamesCount', () => {
  it('acepta enteros no negativos y rechaza negativos, decimales o no numéricos', () => {
    expect(validateGamesCount(0)).toBe(0);
    expect(validateGamesCount(3)).toBe(3);

    for (const invalid of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, '2', null, undefined]) {
      expect(() => validateGamesCount(invalid)).toThrow(IpcValidationError);
    }
  });
});
