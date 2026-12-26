import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';

import { AeCheckbox, ChoiceOption } from './choices';
import { provideValueAccessor, ValueControl } from './value-control';

/**
 * Several answers among a few, all visible.
 */
@Component({
  selector: 'ae-checkbox-group',
  imports: [AeCheckbox],
  template: `
    <span class="ae-label" aria-hidden="true">{{ label() }}</span>
    <div class="ae-checkgroup__boxes">
      @for (option of options(); track option.value) {
        <ae-checkbox
          [label]="option.label"
          [hint]="option.hint"
          [disabled]="isDisabled() || !!option.disabled"
          [value]="value().includes(option.value)"
          (valueChange)="toggle(option.value, $event)"
        />
      } @empty {
        <ng-content />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeCheckboxGroup)],
  host: {
    class: 'ae-checkgroup',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
})
export class AeCheckboxGroup<T = string> extends ValueControl<T[]> {
  readonly value = model<T[]>([]);
  readonly label = input.required<string>();
  /** Without any, what is placed inside explains why */
  readonly options = input.required<ChoiceOption<T>[]>();

  protected toggle(one: T, chosen: boolean) {
    const others = this.value().filter((value) => value !== one);
    this.change(chosen ? [...others, one] : others);
  }
}
