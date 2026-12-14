export const PROFILE_NAME_MIN_LENGTH = 1;
export const PROFILE_NAME_MAX_LENGTH = 32;

const ALLOWED_PROFILE_NAME_REGEX = /^[\p{L}0-9 .-]+$/u;

export interface ProfileNameValidation {
  valid: boolean;
  trimmed: string;
  normalized: string;
  error?: string;
}

/**
 * Normaliza un nombre de perfil recortando espacios extremos y pasando a minúsculas
 * para comparaciones sin distinguir mayúsculas.
 */
export function normalizeProfileName(raw: string): string {
  return raw.trim().toLocaleLowerCase('es');
}

/**
 * Valida un nombre o código de estudiante según las reglas del parágrafo 6:
 * longitud 1..32 tras trim, letras (incluidas tildes y ñ/Ñ), dígitos, espacios, '-' y '.'.
 */
export function validateProfileName(raw: string): ProfileNameValidation {
  const trimmed = raw.trim();
  const normalized = normalizeProfileName(raw);

  if (trimmed.length < PROFILE_NAME_MIN_LENGTH) {
    return {
      valid: false,
      trimmed,
      normalized,
      error: 'Escribe un nombre o código de estudiante.',
    };
  }

  if (trimmed.length > PROFILE_NAME_MAX_LENGTH) {
    return {
      valid: false,
      trimmed,
      normalized,
      error: `El nombre no puede superar ${PROFILE_NAME_MAX_LENGTH} caracteres.`,
    };
  }

  if (!ALLOWED_PROFILE_NAME_REGEX.test(trimmed)) {
    return {
      valid: false,
      trimmed,
      normalized,
      error: 'Usa solo letras, números, espacios, guion (-) o punto (.).',
    };
  }

  return {
    valid: true,
    trimmed,
    normalized,
  };
}
