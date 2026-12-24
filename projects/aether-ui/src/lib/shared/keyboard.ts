/**
 * Digit of a key, or undefined. The top row of a French keyboard writes & é " ' without
 * Shift: the place of the key then says which digit it is.
 */
export function digitOf({ key, code, shiftKey }: KeyboardEvent) {
  if (/^\d$/.test(key)) return Number(key);
  const place = shiftKey ? null : /^Digit(\d)$/.exec(code);
  return place ? Number(place[1]) : undefined;
}
