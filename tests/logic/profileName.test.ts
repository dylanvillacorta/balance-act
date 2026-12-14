import { describe, expect, it } from 'vitest';
import {
  normalizeProfileName,
  PROFILE_NAME_MAX_LENGTH,
  validateProfileName,
} from '../../src/logic/profileName';

describe('profileName', () => {
  it('acepta longitud mínima de 1 carácter y máxima de 32', () => {
    expect(validateProfileName('A').valid).toBe(true);
    expect(validateProfileName('A'.repeat(PROFILE_NAME_MAX_LENGTH)).valid).toBe(true);
    expect(validateProfileName('A'.repeat(PROFILE_NAME_MAX_LENGTH + 1)).valid).toBe(false);
  });

  it('recorta espacios extremos antes de validar longitud y contenido', () => {
    const result = validateProfileName('   Ana María   ');
    expect(result.valid).toBe(true);
    expect(result.trimmed).toBe('Ana María');
    expect(validateProfileName('     ').valid).toBe(false);
    expect(validateProfileName('').valid).toBe(false);
  });

  it('acepta tildes, diéresis, ñ/Ñ, dígitos, guion, punto y espacios internos', () => {
    expect(validateProfileName('José Núñez-2026.1').valid).toBe(true);
    expect(validateProfileName('Ángelagüero 09').valid).toBe(true);
    expect(validateProfileName('Ñandú-12.3').valid).toBe(true);
  });

  it('rechaza caracteres prohibidos', () => {
    expect(validateProfileName('Ana_123').valid).toBe(false);
    expect(validateProfileName('user@mail.com').valid).toBe(false);
    expect(validateProfileName('nombre/ruta').valid).toBe(false);
    expect(validateProfileName('hola!').valid).toBe(false);
    expect(validateProfileName('a*b').valid).toBe(false);
  });

  it('normaliza para comparación sin distinguir mayúsculas ni espacios extremos', () => {
    expect(normalizeProfileName('  María José  ')).toBe(normalizeProfileName('maría josé'));
    expect(normalizeProfileName('EST-2026.A')).toBe(normalizeProfileName('est-2026.a'));
  });
});
