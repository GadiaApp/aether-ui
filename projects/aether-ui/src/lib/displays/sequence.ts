import {
  computed,
  DestroyRef,
  effect,
  inject,
  Signal,
  signal,
  untracked,
} from '@angular/core';

const LEAST_SECONDS = 10;

export interface SequencePage {
  id: string;
  /** Ten at least. For a long list, enough to show all its pages */
  seconds: number;
}

/**
 * Shows the pages of a screen one after the other, without end. Only give those that can be shown
 * now: a page that is empty, too old or out of its hours is not in the list. A change is read at the
 * end of the current page, never in the middle. Call it where a component is built.
 */
export function displaySequence<T extends SequencePage>(pages: Signal<T[]>) {
  const lap = signal<T[]>([]);
  const id = signal<string | undefined>(undefined);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function show(page: T | undefined) {
    lap.set(untracked(pages));
    id.set(page?.id);
    if (page)
      timer = setTimeout(
        () => show(following()),
        Math.max(page.seconds, LEAST_SECONDS) * 1000,
      );
  }

  /** When the current page is gone, the first one after it that is still there */
  function following(): T | undefined {
    const now = untracked(pages);
    const before = untracked(lap);
    const at = (list: T[]) =>
      list.findIndex((page) => page.id === untracked(id));
    if (at(now) >= 0) return now[(at(now) + 1) % now.length];
    const next = before
      .slice(at(before) + 1)
      .find((page) => now.some((one) => one.id === page.id));
    return now.find((page) => page.id === next?.id) ?? now[0];
  }

  effect(() => {
    if (pages().length && untracked(id) === undefined)
      untracked(() => show(pages()[0]));
  });
  inject(DestroyRef).onDestroy(() => clearTimeout(timer));

  const same = (page: T) => page.id === id();
  return {
    /** With its last content. Nothing when no page can be shown */
    current: computed(() => pages().find(same) ?? lap().find(same)),
    /** From 1 */
    page: computed(() => lap().findIndex(same) + 1),
    pages: computed(() => lap().length),
  };
}
