const SPANISH_MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

function parseDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatTime(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Formatea milisegundos como duración legible de partida:
 * p. ej. `5 min 20 s`, `1 min 0 s` o `42 s` si es menor a un minuto.
 */
export function formatDuration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) {
    return '—';
  }
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) {
    return `${seconds} s`;
  }
  return `${minutes} min ${seconds} s`;
}

/**
 * Formatea milisegundos en segundos con un decimal (p. ej. `8.4 s`) o guion largo (`—`).
 */
export function formatSeconds(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) {
    return '—';
  }
  return `${(ms / 1000).toFixed(1)} s`;
}

/**
 * Formatea una fecha corta en español (p. ej. `14 nov · 09:40`).
 */
export function formatShortDate(value: string | Date): string {
  const date = parseDate(value);
  if (!date) return '—';

  const day = date.getDate();
  const month = SPANISH_MONTHS[date.getMonth()];
  return `${day} ${month} · ${formatTime(date)}`;
}

/**
 * Formatea la última actividad relativa (`Hoy · 10:15`, `Ayer · 16:20`, fecha corta o `Sin partidas aún`).
 */
export function formatRelativeActivity(
  value: string | Date | null | undefined,
  now: string | Date = new Date(),
): string {
  if (value === null || value === undefined) {
    return 'Sin partidas aún';
  }

  const date = parseDate(value);
  const ref = parseDate(now);
  if (!date || !ref) {
    return 'Sin partidas aún';
  }

  if (isSameCalendarDay(date, ref)) {
    return `Hoy · ${formatTime(date)}`;
  }

  const yesterday = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - 1);
  if (isSameCalendarDay(date, yesterday)) {
    return `Ayer · ${formatTime(date)}`;
  }

  return formatShortDate(date);
}
