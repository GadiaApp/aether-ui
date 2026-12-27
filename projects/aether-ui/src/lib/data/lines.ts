import { computed, Directive, input } from '@angular/core';

/**
 * Lines in a card. Roomy lines hold a text and a button; the others are for a phone, in place of a
 * table.
 */
@Directive({
  selector: 'ul[aeLines], ol[aeLines]',
  host: { '[class]': 'classes()' },
})
export class AeLines {
  readonly layout = input<'compact' | 'roomy'>('compact');
  readonly tone = input<'danger'>();

  protected readonly classes = computed(
    () =>
      `ae-card ae-card--flush ae-lines ae-lines--${this.layout()}${this.tone() ? ` ae-card--${this.tone()}` : ''}`,
  );
}

/**
 * One line. On a link or a button, the whole line can be pressed.
 */
@Directive({
  selector: 'li[aeLine], a[aeLine], button[aeLine]',
  host: { class: 'ae-line' },
})
export class AeLine {}

/**
 * Texts of a line, one under the other. They take the room that the rest leaves.
 */
@Directive({ selector: '[aeLineText]', host: { class: 'ae-line__text' } })
export class AeLineText {}
