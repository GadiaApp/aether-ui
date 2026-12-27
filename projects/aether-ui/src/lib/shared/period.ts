const DAY_MS = 86_400_000;

const dayOf = (date: string) => Date.parse(date) / DAY_MS;

/**
 * Where days go in a longer time, in percent. Both ends are included, dates are written
 * "2027-09-06", and "least" keeps a single day visible.
 */
export function placeInPeriod(
  { from, to }: { from: string; to: string },
  whole: { from: string; to: string },
  least: number,
) {
  const start = dayOf(whole.from);
  const length = dayOf(whole.to) - start + 1;
  const at = (day: number) =>
    Math.min(100, Math.max(0, ((day - start) / length) * 100));
  const left = at(dayOf(from));
  return { left, width: Math.max(least, at(dayOf(to) + 1) - left) };
}
