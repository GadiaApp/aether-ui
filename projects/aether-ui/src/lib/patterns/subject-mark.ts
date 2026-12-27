import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  input,
} from '@angular/core';

import { subjectClass } from './subject';

/**
 * Colour of a subject. Its name is always written next to it: a screen reader skips the mark.
 */
@Directive({
  selector: 'ae-subject-mark',
  host: { '[class]': 'classes()', 'aria-hidden': 'true' },
})
export class AeSubjectMark {
  /** Number of the colour, from 1 to 14 */
  readonly color = input.required<number>();
  /** A line as high as its row, or a small block */
  readonly shape = input<'line' | 'block'>('line');

  protected readonly classes = computed(
    () =>
      `ae-subjectmark ae-subjectmark--${this.shape()} ${subjectClass('', this.color())}`,
  );
}

/**
 * What a subject will look like, while it is being described.
 */
@Component({
  selector: 'ae-subject-preview',
  template: `
    <strong class="ae-ui">{{ heading() }}</strong>
    &ngsp;<span class="ae-small ae-muted"><ng-content /></span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class AeSubjectPreview {
  readonly heading = input.required<string>();
  readonly color = input.required<number>();

  protected readonly classes = computed(
    () => `ae-subjectpreview ${subjectClass('', this.color())}`,
  );
}
