import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';
import {
  ɵnextId as nextId,
  ɵprovideValueAccessor as provideValueAccessor,
  ɵValueControl as ValueControl,
} from '@gadia/aether-ui';

export type Importance = 'little' | 'medium' | 'high' | 'highest';

const LEVELS: { value: Importance; short: string; full: string }[] = [
  { value: 'little', short: 'Peu', full: 'peu important' },
  { value: 'medium', short: 'Moyen', full: 'moyennement important' },
  { value: 'high', short: 'Important', full: 'important' },
  { value: 'highest', short: 'Très', full: 'très important' },
];

/**
 * How much a wish matters, in words: a number would mean nothing to the person who chooses.
 */
@Component({
  selector: 'ae-importance-scale',
  template: `
    <span class="ae-ui ae-importance__label" [id]="name">{{ label() }}</span>
    <div class="ae-segment" role="radiogroup" [attr.aria-labelledby]="name">
      @for (level of levels; track level.value) {
        <label
          class="ae-segment__item"
          [class.is-selected]="level.value === value()"
          [class.is-disabled]="isDisabled()"
        >
          <input
            #control
            type="radio"
            class="ae-sr"
            [name]="name"
            [checked]="level.value === value()"
            [disabled]="isDisabled()"
            [attr.aria-label]="level.full"
            (change)="change(level.value)"
          />
          {{ level.short }}
        </label>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeImportanceScale)],
  host: { class: 'ae-importance' },
})
export class AeImportanceScale extends ValueControl<Importance> {
  readonly value = model<Importance>('medium');
  readonly label = input.required<string>();

  protected readonly levels = LEVELS;
  protected readonly name = nextId('ae-importance');

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = LEVELS[index].value === this.value();
    });
  }
}
