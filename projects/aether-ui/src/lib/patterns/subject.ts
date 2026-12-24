/**
 * Colour of a subject, always the same for the same code: "subject-1" to "subject-14".
 */
export function subjectClass(code: string) {
  let sum = 0;
  for (let index = 0; index < code.length; index++)
    sum += code.charCodeAt(index);
  return `subject-${(sum % 14) + 1}`;
}
