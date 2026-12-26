import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { provideValueAccessor, ValueControl } from '../forms/value-control';
import { nextId } from '../shared/ids';

/**
 * Names of the colours of the subjects. The first one is number 1.
 */
export const SUBJECT_COLOR_NAMES = [
  'Violet',
  'Rose',
  'Vert d’eau',
  'Bleu',
  'Orange',
  'Prune',
  'Ocre',
  'Vert',
  'Sapin',
  'Magenta',
  'Bleu nuit',
  'Bronze',
  'Indigo',
  'Gris',
];

/**
 * Colour of a subject, among the fourteen that stay readable in both themes. Its name is written.
 */
@Component({
  selector: 'ae-subject-color-picker',
  imports: [AeIcon],
  template: `
    <span class="ae-label" aria-hidden="true"
      >{{ label() }}&nbsp;: {{ chosenName() }}</span
    >
    <div class="ae-swatches">
      @for (name of names; track name) {
        <label
          class="ae-swatches__one"
          [class]="'subject-' + ($index + 1)"
          [class.is-selected]="$index + 1 === value()"
          [attr.title]="name"
        >
          <input
            #control
            type="radio"
            class="ae-sr"
            [name]="group"
            [checked]="$index + 1 === value()"
            [disabled]="isDisabled()"
            [attr.aria-label]="name"
            (change)="change($index + 1)"
          />
          @if ($index + 1 === value()) {
            <ae-icon size="sm" weight="bold" name="check" />
          }
        </label>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeSubjectColorPicker)],
  host: {
    class: 'ae-swatchpicker',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
  },
})
export class AeSubjectColorPicker extends ValueControl<number> {
  /** From 1 to 14 */
  readonly value = model(1);
  readonly label = input('Couleur');

  protected readonly names = SUBJECT_COLOR_NAMES;
  protected readonly group = nextId('ae-swatches');
  protected readonly chosenName = computed(
    () => SUBJECT_COLOR_NAMES[this.value() - 1],
  );

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = index + 1 === this.value();
    });
  }
}
