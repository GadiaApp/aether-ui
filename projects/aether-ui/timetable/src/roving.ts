import { afterEveryRender, Directive, ElementRef, inject } from '@angular/core';

import { nearest } from './timetable';

const ITEM = 'button[data-item]';

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

/**
 * The keyboard enters once in a grid of buttons, on the chosen one or the last one visited. The
 * arrows then go from one to the next, as on a map, and Home and End to the first and the last.
 */
@Directive({
  selector: '[aeRoving]',
  host: {
    '(keydown)': 'move($event)',
    '(focusin)': 'visit($event)',
  },
})
export class AeRoving {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private visited: HTMLElement | null = null;

  constructor() {
    afterEveryRender(() => this.keepOne());
  }

  protected visit({ target }: FocusEvent) {
    const item = (target as Element).closest<HTMLElement>(ITEM);
    if (!item) return;
    this.visited = item;
    this.keepOne();
  }

  protected move(event: KeyboardEvent) {
    const items = this.items();
    const current = document.activeElement as HTMLElement;
    if (!items.includes(current)) return;
    const next = this.target(event.key, items, current);
    if (next === undefined) return;
    event.preventDefault();
    next?.focus();
  }

  private target(key: string, items: HTMLElement[], current: HTMLElement) {
    if (key === 'Home') return items[0];
    if (key === 'End') return items.at(-1);
    const direction = ARROWS[key];
    return direction && (nearest(current, items, direction) ?? null);
  }

  private keepOne() {
    const items = this.items();
    const chosen = items.find((item) => item.ariaExpanded === 'true');
    const visited = items.find((item) => item === this.visited);
    const entry = visited ?? chosen ?? items[0];
    for (const item of items) item.tabIndex = item === entry ? 0 : -1;
  }

  private items() {
    return [...this.host.querySelectorAll<HTMLElement>(ITEM)];
  }
}
