let last = 0;

/**
 * Identifier used once in the page, to link a label or an error to its control.
 */
export const nextId = (prefix: string) => `${prefix}-${++last}`;
