// Validación en tiempo de ejecución de las cargas IPC recibidas desde el renderer.
// Funciones puras (sin dependencias de Electron) para poder probarlas con Vitest.

import { validateProfileName } from '../src/logic/profileName';
import {
  AreaDelta,
  AreaId,
  AreaValues,
  DecisionRecord,
  EndReason,
  Extreme,
  GameRecord,
  LikertPair,
  LimitHit,
  OptionSide,
  UserSettings,
} from '../src/shared/types';

export const MAX_ID_LENGTH = 64;
export const MAX_WEEKS = 16;

/** Formato exacto de identificador de perfil generado por `createUser`: `user-<timestamp>-<6 hex/alfanum>`. */
export const USER_ID_PATTERN = /^user-\d+-[a-z0-9]{6}$/;

/** Formato de identificador de carta del mazo oficial (`c01` a `c24`). */
export const CARD_ID_PATTERN = /^c(0[1-9]|1[0-9]|2[0-4])$/;

const GAME_ID_PATTERN = /^[A-Za-z0-9_-]+$/;
const AREA_IDS: readonly AreaId[] = ['studies', 'friends', 'rest'];
const VALID_AREA_IDS: ReadonlySet<string> = new Set(AREA_IDS);
const VALID_SIDES: ReadonlySet<OptionSide> = new Set(['left', 'right']);
const VALID_END_REASONS: ReadonlySet<EndReason> = new Set(['limit', 'semester']);
const VALID_EXTREMES: ReadonlySet<Extreme> = new Set(['min', 'max']);

const ALLOWED_SETTINGS_KEYS: ReadonlySet<string> = new Set([
  'version',
  'highContrast',
  'textSize',
  'reduceMotion',
  'audioEnabled',
  'audioVolume',
  'hasSeenGuide',
]);

export class IpcValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IpcValidationError';
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Identificador genérico seguro (para partidas): cadena no vacía, acotada y solo [A-Za-z0-9_-]. */
export function isValidId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_ID_LENGTH &&
    GAME_ID_PATTERN.test(value)
  );
}

/** Identificador de perfil estricto: coincide exactamente con el formato generado por `createUser`. */
export function isValidUserId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_ID_LENGTH &&
    USER_ID_PATTERN.test(value)
  );
}

/** Identificador de carta válido (`c01` a `c24`). */
export function isValidCardId(value: unknown): value is string {
  return typeof value === 'string' && CARD_ID_PATTERN.test(value);
}

/** Valida el conteo opcional de partidas completadas de un perfil (entero >= 0). */
export function validateGamesCount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new IpcValidationError('El conteo de partidas completadas debe ser un entero no negativo.');
  }
  return value;
}

/** Valida el identificador de usuario para `select-user` y `delete-user`. */
export function validateUserId(payload: unknown): string {
  if (!isValidUserId(payload)) {
    throw new IpcValidationError('El identificador de perfil no es válido.');
  }
  return payload;
}

/** Valida y recorta el nombre de perfil para `create-user` usando las reglas de §6. */
export function validateUserName(payload: unknown): string {
  if (typeof payload !== 'string') {
    throw new IpcValidationError('El nombre del perfil debe ser un texto válido.');
  }
  const result = validateProfileName(payload);
  if (!result.valid) {
    throw new IpcValidationError(result.error ?? 'El nombre del perfil no es válido.');
  }
  return result.trimmed;
}

/**
 * Valida la carga parcial del canal `update-settings`.
 * Valida tipos y rangos (`audioVolume` en `0..1`, `textSize` en `'normal' | 'large'`, booleanos)
 * y rechaza claves desconocidas.
 */
export function validateSettingsPatch(payload: unknown): Partial<UserSettings> {
  if (!isPlainObject(payload)) {
    throw new IpcValidationError('Los ajustes deben ser un objeto válido.');
  }

  for (const key of Object.keys(payload)) {
    if (!ALLOWED_SETTINGS_KEYS.has(key)) {
      throw new IpcValidationError('Los ajustes contienen claves no permitidas.');
    }
  }

  const result: Partial<UserSettings> = {};

  if ('version' in payload && payload.version !== undefined) {
    if (payload.version !== 1) {
      throw new IpcValidationError('La versión de ajustes no es válida.');
    }
    result.version = 1;
  }

  const booleanKeys = ['highContrast', 'reduceMotion', 'audioEnabled', 'hasSeenGuide'] as const;

  for (const key of booleanKeys) {
    if (key in payload && payload[key] !== undefined) {
      if (typeof payload[key] !== 'boolean') {
        throw new IpcValidationError(`El ajuste ${key} debe ser booleano.`);
      }
      result[key] = payload[key];
    }
  }

  if ('textSize' in payload && payload.textSize !== undefined) {
    if (payload.textSize !== 'normal' && payload.textSize !== 'large') {
      throw new IpcValidationError("El tamaño de texto debe ser 'normal' o 'large'.");
    }
    result.textSize = payload.textSize;
  }

  if ('audioVolume' in payload && payload.audioVolume !== undefined) {
    const vol = payload.audioVolume;
    if (typeof vol !== 'number' || !Number.isFinite(vol) || vol < 0 || vol > 1) {
      throw new IpcValidationError('El volumen debe ser un número entre 0 y 1.');
    }
    result.audioVolume = vol;
  }

  return result;
}

function validateLikertPair(value: unknown, fieldName: string): LikertPair {
  if (!isPlainObject(value)) {
    throw new IpcValidationError(`El autorreporte ${fieldName} debe ser un objeto válido.`);
  }
  const { mood, stress } = value;
  if (typeof mood !== 'number' || !Number.isInteger(mood) || mood < 1 || mood > 5) {
    throw new IpcValidationError(`El ánimo (${fieldName}) debe ser un entero entre 1 y 5.`);
  }
  if (typeof stress !== 'number' || !Number.isInteger(stress) || stress < 1 || stress > 5) {
    throw new IpcValidationError(`El estrés (${fieldName}) debe ser un entero entre 1 y 5.`);
  }
  return { mood, stress };
}

function validateAreaValues(value: unknown, fieldName: string): AreaValues {
  if (!isPlainObject(value)) {
    throw new IpcValidationError(`Los valores de áreas (${fieldName}) deben ser un objeto válido.`);
  }
  for (const key of Object.keys(value)) {
    if (!VALID_AREA_IDS.has(key)) {
      throw new IpcValidationError(`Los valores de áreas (${fieldName}) contienen claves no permitidas.`);
    }
  }
  const out = {} as AreaValues;
  for (const area of AREA_IDS) {
    const v = value[area];
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 100) {
      throw new IpcValidationError(`El área ${area} (${fieldName}) debe ser un entero entre 0 y 100.`);
    }
    out[area] = v;
  }
  return out;
}

function validateAreaDelta(value: unknown, fieldName: string): AreaDelta {
  if (!isPlainObject(value)) {
    throw new IpcValidationError(`Los deltas de áreas (${fieldName}) deben ser un objeto válido.`);
  }
  for (const key of Object.keys(value)) {
    if (!VALID_AREA_IDS.has(key)) {
      throw new IpcValidationError(`Los deltas de áreas (${fieldName}) contienen claves no permitidas.`);
    }
  }
  const out = {} as AreaDelta;
  for (const area of AREA_IDS) {
    const d = value[area];
    if (typeof d !== 'number' || !Number.isInteger(d) || d < -20 || d > 20 || d % 5 !== 0) {
      throw new IpcValidationError(
        `El cambio de ${area} (${fieldName}) debe ser múltiplo de 5 entre -20 y 20.`
      );
    }
    out[area] = d;
  }
  return out;
}

function validateCededCounts(value: unknown): Record<AreaId, number> {
  if (!isPlainObject(value)) {
    throw new IpcValidationError('El conteo de áreas cedidas debe ser un objeto válido.');
  }
  for (const key of Object.keys(value)) {
    if (!VALID_AREA_IDS.has(key)) {
      throw new IpcValidationError('El conteo de áreas cedidas contiene claves no permitidas.');
    }
  }
  const out = {} as Record<AreaId, number>;
  for (const area of AREA_IDS) {
    const count = value[area];
    if (typeof count !== 'number' || !Number.isInteger(count) || count < 0 || count > MAX_WEEKS) {
      throw new IpcValidationError(
        `El conteo cedido de ${area} debe ser un entero entre 0 y ${MAX_WEEKS}.`
      );
    }
    out[area] = count;
  }
  return out;
}

function validateDecisionRecord(value: unknown, index: number): DecisionRecord {
  if (!isPlainObject(value)) {
    throw new IpcValidationError(`La decisión ${index + 1} no es válida.`);
  }

  const { week, cardId, side, before, delta, after, ceded, rebalance, decisionMs } = value;

  if (typeof week !== 'number' || !Number.isInteger(week) || week < 1 || week > MAX_WEEKS) {
    throw new IpcValidationError(`La semana debe ser un entero entre 1 y ${MAX_WEEKS}.`);
  }
  if (!isValidCardId(cardId)) {
    throw new IpcValidationError('El identificador de carta de la decisión no es válido.');
  }
  if (typeof side !== 'string' || !VALID_SIDES.has(side as OptionSide)) {
    throw new IpcValidationError("La opción elegida debe ser 'left' o 'right'.");
  }

  const validBefore = validateAreaValues(before, `decisión ${index + 1} before`);
  const validDelta = validateAreaDelta(delta, `decisión ${index + 1}`);
  const validAfter = validateAreaValues(after, `decisión ${index + 1} after`);

  if (!Array.isArray(ceded) || ceded.length > AREA_IDS.length) {
    throw new IpcValidationError('La lista de áreas cedidas no es válida.');
  }
  const seenCeded = new Set<AreaId>();
  const validCeded: AreaId[] = [];
  for (const area of ceded) {
    if (typeof area !== 'string' || !VALID_AREA_IDS.has(area)) {
      throw new IpcValidationError('Un área cedida no es válida.');
    }
    const typedArea = area as AreaId;
    if (!seenCeded.has(typedArea)) {
      seenCeded.add(typedArea);
      validCeded.push(typedArea);
    }
  }

  if (typeof rebalance !== 'boolean') {
    throw new IpcValidationError('El indicador de reequilibrio debe ser booleano.');
  }
  if (typeof decisionMs !== 'number' || !Number.isFinite(decisionMs) || decisionMs < 0) {
    throw new IpcValidationError('El tiempo de decisión debe ser un número no negativo.');
  }

  return {
    week,
    cardId,
    side: side as OptionSide,
    before: validBefore,
    delta: validDelta,
    after: validAfter,
    ceded: validCeded,
    rebalance,
    decisionMs,
  };
}

function validateLimitHits(value: unknown): LimitHit[] {
  if (!Array.isArray(value) || value.length > AREA_IDS.length) {
    throw new IpcValidationError('La lista de extremos alcanzados no es válida.');
  }
  return value.map((item) => {
    if (!isPlainObject(item)) {
      throw new IpcValidationError('Un registro de extremo alcanzado no es válido.');
    }
    const { area, extreme } = item;
    if (typeof area !== 'string' || !VALID_AREA_IDS.has(area)) {
      throw new IpcValidationError('El área del extremo alcanzado no es válida.');
    }
    if (typeof extreme !== 'string' || !VALID_EXTREMES.has(extreme as Extreme)) {
      throw new IpcValidationError("El tipo de extremo debe ser 'min' o 'max'.");
    }
    return {
      area: area as AreaId,
      extreme: extreme as Extreme,
    };
  });
}

/**
 * Valida un `GameRecord` completo recibido por el canal `save-checkpoint`.
 */
export function validateGameRecord(payload: unknown): GameRecord {
  if (!isPlainObject(payload)) {
    throw new IpcValidationError('Los datos de la partida deben ser un objeto válido.');
  }

  const {
    id,
    startedAt,
    endedAt,
    status,
    pre,
    post,
    values,
    weeksPlayed,
    pendingCardId,
    decisions,
    endReason,
    limitHits,
    cededCounts,
    rebalanceCount,
    activeMs,
    meanDecisionMs,
  } = payload;

  if (!isValidId(id)) {
    throw new IpcValidationError('El identificador de la partida no es válido.');
  }
  if (typeof startedAt !== 'string' || startedAt.length === 0 || Number.isNaN(Date.parse(startedAt))) {
    throw new IpcValidationError('La fecha de inicio de la partida no es válida.');
  }
  if (
    endedAt !== null &&
    (typeof endedAt !== 'string' || endedAt.length === 0 || Number.isNaN(Date.parse(endedAt)))
  ) {
    throw new IpcValidationError('La fecha de cierre de la partida no es válida.');
  }
  if (status !== 'in_progress' && status !== 'completed') {
    throw new IpcValidationError("El estado de la partida debe ser 'in_progress' o 'completed'.");
  }

  const validPre = validateLikertPair(pre, 'pre');
  const validPost = post === null ? null : validateLikertPair(post, 'post');
  const validValues = validateAreaValues(values, 'actuales');

  if (
    typeof weeksPlayed !== 'number' ||
    !Number.isInteger(weeksPlayed) ||
    weeksPlayed < 0 ||
    weeksPlayed > MAX_WEEKS
  ) {
    throw new IpcValidationError(`Las semanas jugadas deben estar entre 0 y ${MAX_WEEKS}.`);
  }

  if (pendingCardId !== null && !isValidCardId(pendingCardId)) {
    throw new IpcValidationError('La carta pendiente no es válida.');
  }

  if (!Array.isArray(decisions) || decisions.length > MAX_WEEKS) {
    throw new IpcValidationError(
      `La lista de decisiones no puede superar los ${MAX_WEEKS} elementos.`
    );
  }
  const validDecisions = decisions.map((d, idx) => validateDecisionRecord(d, idx));

  if (
    endReason !== null &&
    (typeof endReason !== 'string' || !VALID_END_REASONS.has(endReason as EndReason))
  ) {
    throw new IpcValidationError("El motivo de cierre debe ser 'limit', 'semester' o null.");
  }

  const validLimitHits = validateLimitHits(limitHits);
  const validCededCounts = validateCededCounts(cededCounts);

  if (
    typeof rebalanceCount !== 'number' ||
    !Number.isInteger(rebalanceCount) ||
    rebalanceCount < 0 ||
    rebalanceCount > MAX_WEEKS
  ) {
    throw new IpcValidationError(
      `El conteo de reequilibrios debe ser un entero entre 0 y ${MAX_WEEKS}.`
    );
  }

  if (typeof activeMs !== 'number' || !Number.isFinite(activeMs) || activeMs < 0) {
    throw new IpcValidationError('El tiempo activo debe ser un número no negativo.');
  }

  if (
    meanDecisionMs !== null &&
    (typeof meanDecisionMs !== 'number' || !Number.isFinite(meanDecisionMs) || meanDecisionMs < 0)
  ) {
    throw new IpcValidationError('El tiempo medio por decisión debe ser null o un número no negativo.');
  }

  return {
    id,
    startedAt,
    endedAt,
    status,
    pre: validPre,
    post: validPost,
    values: validValues,
    weeksPlayed,
    pendingCardId,
    decisions: validDecisions,
    endReason: endReason as EndReason | null,
    limitHits: validLimitHits,
    cededCounts: validCededCounts,
    rebalanceCount,
    activeMs,
    meanDecisionMs,
  };
}

/**
 * Convierte cualquier error del proceso principal en un mensaje seguro en español
 * para el renderer, evitando exponer rutas internas del sistema de archivos.
 */
export function sanitizeIpcError(error: unknown): Error {
  if (error instanceof IpcValidationError) {
    return new Error(error.message);
  }
  if (error instanceof Error && error.name === 'StoreError') {
    return new Error(error.message);
  }
  return new Error('No se pudo completar la operación en el almacenamiento local.');
}
