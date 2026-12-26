import { afterNextRender, DestroyRef, ElementRef, inject } from '@angular/core';

/** Parts of a screen that can come, go or change their place */
const PARTS = [
  '.ae-screenpanel__body',
  '.ae-screenpanel__body > *',
  '.ae-screenpanel__empty',
  '.ae-screenpanel h3',
  '.ae-screenpanel li',
  '.ae-screenboard tbody tr',
  '.ae-screenboard td',
  '.ae-screentag',
  '.ae-screenopening__state',
  '.ae-door__rest li',
  '.ae-door__note',
].join();
const STILL =
  '[data-motion="none"], .ae-screenpreview--thin, .ae-panels__preview';
const CURVE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const FALL = 'translateY(calc(-28 * var(--display-unit, var(--door-unit))))';

/**
 * Shows what changes in a part of a screen: what is new comes down to its place, and the others
 * slide to theirs. Nothing moves the first time, or when a whole list is replaced by another one.
 * Call it where a component is built.
 */
export function flowChanges() {
  const host: HTMLElement = inject(ElementRef).nativeElement;
  const destroyed = inject(DestroyRef);

  afterNextRender(() => {
    let places = placesIn(host);
    const mutations = new MutationObserver((records) => {
      const before = places;
      places = placesIn(host);
      if (isStill(host)) return;
      const added = new Set(
        records
          .flatMap(({ addedNodes }) => [...addedNodes])
          .filter((node) => node instanceof HTMLElement)
          .filter((node) => node.isConnected && !before.has(node)),
      );
      for (const part of added)
        if (
          part.matches(PARTS) &&
          !isInside(part, added) &&
          !isAnotherList(part, added)
        )
          come(part);
      for (const [part, top] of places) {
        const from = before.get(part);
        if (from !== undefined && from !== top) slide(part, from - top);
      }
    });
    const sizes = new ResizeObserver(() => (places = placesIn(host)));
    mutations.observe(host, { childList: true, subtree: true });
    sizes.observe(host);
    destroyed.onDestroy(() => {
      mutations.disconnect();
      sizes.disconnect();
    });
  });
}

/** A movement in progress does not count in offsetTop */
const placesIn = (host: HTMLElement) =>
  new Map(
    [...host.querySelectorAll<HTMLElement>(PARTS)].map((part) => [
      part,
      part.offsetTop,
    ]),
  );

const isStill = (host: HTMLElement) =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  host.closest(STILL) !== null;

/** A new line already brings what it contains */
const isInside = (part: HTMLElement, added: Set<HTMLElement>) =>
  [...added].some((other) => other !== part && other.contains(part));

const isAnotherList = (part: HTMLElement, added: Set<HTMLElement>) =>
  [...part.parentElement!.children].every((one) =>
    added.has(one as HTMLElement),
  );

const come = (part: HTMLElement) =>
  part.animate([{ opacity: 0, transform: FALL }, {}], {
    duration: 500,
    easing: CURVE,
  });

const slide = (part: HTMLElement, from: number) =>
  part.animate([{ transform: `translateY(${from}px)` }, {}], {
    duration: 500,
    easing: CURVE,
  });
