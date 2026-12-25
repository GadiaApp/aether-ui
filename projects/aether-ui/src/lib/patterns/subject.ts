const COLORS = 14;

/** Names and codes of the common subjects, in the order of the colours planned for them */
const PLANNED = [
  ['MATH', 'MATHS', 'MATHEMATIQUES'],
  ['FR', 'FRA', 'FRAN', 'FRANCAIS'],
  ['SVT', 'SCIENCESDELAVIEETDELATERRE'],
  ['HIST', 'HG', 'HISTGEO', 'HISTOIRE', 'GEOGRAPHIE', 'HISTOIREGEOGRAPHIE'],
  ['ANG', 'ANGL', 'ANGLAIS'],
  ['PC', 'PHYS', 'PHYSIQUE', 'CHIMIE', 'PHYSIQUECHIMIE'],
  ['ESP', 'ESPA', 'ESPAGNOL'],
  ['EPS', 'EDUCATIONPHYSIQUEETSPORTIVE'],
  ['TECH', 'TECHNO', 'TECHNOLOGIE'],
  ['ARTS', 'ARTSPLASTIQUES'],
  ['MUS', 'MUSIQUE', 'EDUCATIONMUSICALE'],
  ['ALL', 'ALLEMAND'],
  ['EMC', 'ENSEIGNEMENTMORALETCIVIQUE'],
  ['VDC', 'VIEDECLASSE'],
];

const plannedColors = new Map(
  PLANNED.flatMap((names, index) => names.map((name) => [name, index])),
);

/** "Anglais LV1" and "ANGLAIS" are the same subject */
const simplify = (code: string) =>
  code
    .normalize('NFD')
    .toUpperCase()
    .replace(/\bLV[A-C1-3]\b/g, '')
    .replace(/[^A-Z0-9]/g, '');

/** The order of the letters counts, so that two codes seldom get the same colour */
function mix(code: string) {
  let sum = 0;
  for (let index = 0; index < code.length; index++)
    sum = (sum * 31 + code.charCodeAt(index)) >>> 0;
  return sum;
}

/**
 * Colour of a subject, "subject-1" to "subject-14", always the same for the same code. The
 * common subjects have the colour planned by the design system. A school that wants another one
 * gives its number.
 */
export function subjectClass(code: string, color?: number) {
  const index =
    color === undefined
      ? (plannedColors.get(simplify(code)) ?? mix(code))
      : color - 1;
  return `subject-${(((index % COLORS) + COLORS) % COLORS) + 1}`;
}
