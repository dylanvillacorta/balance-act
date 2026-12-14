import { describe, expect, it } from 'vitest';
import {
  normalizeProfileName,
  PROFILE_NAME_MAX_LENGTH,
  validateProfileName,
} from '../../src/logic/profileName';

describe('profileName', () => {
  it('acepta longitud mínima de 1 carácter y máxima de 32 (incluso con espacios extremos)', () => {
    expect(validateProfileName('A').valid).toBe(true);
    expect(validateProfileName('0').valid).toBe(true);
    expect(validateProfileName('A'.repeat(PROFILE_NAME_MAX_LENGTH)).valid).toBe(true);
    expect(validateProfileName(`  ${'A'.repeat(PROFILE_NAME_MAX_LENGTH)}  `).valid).toBe(true);

    const tooLong = validateProfileName('A'.repeat(PROFILE_NAME_MAX_LENGTH + 1));
    expect(tooLong.valid).toBe(false);
    expect(tooLong.error).toContain('32');
  });

  it('recorta espacios extremos y rechaza cadenas vacías o solo espacios/control', () => {
    const result = validateProfileName('   Ana María   ');
    expect(result.valid).toBe(true);
    expect(result.trimmed).toBe('Ana María');

    for (const empty of ['', ' ', '     ', '\t\n  ']) {
      const res = validateProfileName(empty);
      expect(res.valid).toBe(false);
      expect(res.error).toBe('Escribe un nombre o código de estudiante.');
    }
  });

  it('acepta tildes, diéresis, ñ/Ñ, dígitos, códigos numéricos, guion, punto y espacios internos', () => {
    expect(validateProfileName('José Núñez-2026.1').valid).toBe(true);
    expect(validateProfileName('Ángelagüero 09').valid).toBe(true);
    expect(validateProfileName('Ñandú-12.3').valid).toBe(true);
    expect(validateProfileName('áéíóúü ÁÉÍÓÚÜ ñÑ').valid).toBe(true);
    expect(validateProfileName('20260123').valid).toBe(true);
    expect(validateProfileName('EST-2026.01').valid).toBe(true);
    expect(validateProfileName('A. B. C-1').valid).toBe(true);
  });

  it('rechaza caracteres prohibidos y saltos/tabulaciones internos', () => {
    const invalidNames = [
      'Ana_123',
      'user@mail.com',
      'nombre/ruta',
      'nombre\\ruta',
      'hola!',
      '¿quién?',
      'a*b',
      'Ana, María',
      'Ana:1',
      'Ana;1',
      'Ana(1)',
      'Ana+1',
      'Ana=1',
      'Ana\tMaría',
      'Ana\nMaría',
      '"Ana"',
      'Ana 😀',
    ];
    for (const bad of invalidNames) {
      const res = validateProfileName(bad);
      expect(res.valid).toBe(false);
      expect(res.error).toBe('Usa solo letras, números, espacios, guion (-) o punto (.).');
    }
  });

  it('normaliza para comparación sin distinguir mayúsculas ni espacios extremos', () => {
    expect(normalizeProfileName('  María José  ')).toBe(normalizeProfileName('maría josé'));
    expect(normalizeProfileName('EST-2026.A')).toBe(normalizeProfileName('est-2026.a'));
    expect(normalizeProfileName('ÑANDÚ ÁÉÍÓÚÜ')).toBe(normalizeProfileName('ñandú áéíóúü'));
    expect(normalizeProfileName('  a  ')).not.toBe(normalizeProfileName('b'));
  });
});
