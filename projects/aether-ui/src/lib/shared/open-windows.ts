import { signal } from '@angular/core';

const windows = signal<readonly HTMLDialogElement[]>([]);

/**
 * Windows that block the page, the last one opened at the end. Only what is inside the last
 * one can be used.
 */
export const openWindows = windows.asReadonly();

export function addWindow(dialog: HTMLDialogElement) {
  windows.update((open) => [...open.filter((one) => one !== dialog), dialog]);
}

export function removeWindow(dialog: HTMLDialogElement) {
  if (!windows().includes(dialog)) return;
  windows.update((open) => open.filter((one) => one !== dialog));
}
