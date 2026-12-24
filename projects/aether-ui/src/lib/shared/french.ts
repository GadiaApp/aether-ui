/**
 * Keeps a number and its unit on the same line.
 */
const SPACE = '\u00a0';

/**
 * Decimal comma, two digits at most.
 */
export const formatNumber = (value: number) =>
  value.toLocaleString('fr-FR', {
    maximumFractionDigits: 2,
    useGrouping: false,
  });

/**
 * Hour from a decimal number: 8.5 is written "8 h 30".
 */
export function formatHour(hour: number) {
  const minutes = Math.round(hour * 60);
  const rest = minutes % 60;
  const whole = `${Math.floor(minutes / 60)}${SPACE}h`;
  return rest === 0
    ? whole
    : `${whole}${SPACE}${String(rest).padStart(2, '0')}`;
}

/**
 * Count with its noun: "1 résultat", "2 résultats". In French, zero is singular.
 */
export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count}${SPACE}${count > 1 ? many : one}`;
