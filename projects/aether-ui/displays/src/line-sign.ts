const HEX = /^#[\da-f]{6}$/i;

/** Below this, a text cannot be read from the other side of a hall */
const LEAST_CONTRAST = 2;

/** How bright a colour looks, from 0 to 1, by the formula of the WCAG */
function luminanceOf(color: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const part = parseInt(color.slice(start, start + 2), 16) / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastOf(one: string, other: string) {
  const [low, high] = [luminanceOf(one), luminanceOf(other)].sort(
    (a, b) => a - b,
  );
  return (high + 0.05) / (low + 0.05);
}

/**
 * Colours of the sign of a line, as its network draws it. The text only changes when nobody could
 * read it, such as white on yellow. Null without a colour: the sign is then the usual one.
 */
export function signColors(color?: string | null, textColor?: string | null) {
  if (!color || !HEX.test(color)) return null;
  const wanted = textColor && HEX.test(textColor) ? textColor : '#000000';
  if (contrastOf(color, wanted) >= LEAST_CONTRAST)
    return { background: color, text: wanted };
  const isBright = contrastOf(color, '#000000') > contrastOf(color, '#ffffff');
  return { background: color, text: isBright ? '#000000' : '#ffffff' };
}
