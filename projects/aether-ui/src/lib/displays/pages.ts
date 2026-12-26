import { computed, DestroyRef, inject, Signal, signal } from '@angular/core';

const LEAST_SECONDS = 10;

/**
 * Cuts a list that is too long into pages, and goes from one to the next: a text never gets smaller
 * to fit. A page stays 10 seconds at least. Call it where a component is built.
 */
export function displayPages<T>(
  items: Signal<T[]>,
  perPage: number,
  seconds = LEAST_SECONDS,
) {
  const turns = signal(0);
  const timer = setInterval(
    () => turns.update((turn) => turn + 1),
    Math.max(seconds, LEAST_SECONDS) * 1000,
  );
  inject(DestroyRef).onDestroy(() => clearInterval(timer));

  const pages = computed(() =>
    Math.max(1, Math.ceil(items().length / perPage)),
  );
  const page = computed(() => (turns() % pages()) + 1);
  const shown = computed(() =>
    items().slice((page() - 1) * perPage, page() * perPage),
  );
  return { shown, page, pages };
}
