import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { nextId } from '../shared/ids';
import { provideValueAccessor, ValueControl } from './value-control';

export interface IconOption {
  icon: IconName;
  /** What it shows, for example "Porte ouverte" */
  label: string;
}

/**
 * Icon among a few. The name of the chosen one is written.
 */
@Component({
  selector: 'ae-icon-picker',
  imports: [AeIcon],
  template: `
    <span class="ae-label" aria-hidden="true"
      >{{ label() }}{{ chosen() && ' : ' + chosen() }}</span
    >
    <div class="ae-iconpicker__icons">
      @for (option of options(); track option.icon) {
        <label
          class="ae-iconpicker__one"
          [class.is-selected]="option.icon === value()"
          [class.is-disabled]="isDisabled()"
          [attr.title]="option.label"
        >
          <input
            #control
            type="radio"
            class="ae-sr"
            [name]="group"
            [checked]="option.icon === value()"
            [disabled]="isDisabled()"
            [attr.aria-label]="option.label"
            (change)="change(option.icon)"
          />
          <ae-icon weight="fill" [name]="option.icon" />
        </label>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeIconPicker)],
  host: {
    class: 'ae-iconpicker',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
  },
})
export class AeIconPicker extends ValueControl<IconName | null> {
  readonly value = model<IconName | null>(null);
  readonly options = input.required<IconOption[]>();
  readonly label = input('Icône');

  protected readonly group = nextId('ae-iconpicker');
  protected readonly chosen = computed(
    () => this.options().find(({ icon }) => icon === this.value())?.label ?? '',
  );

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = this.options()[index]?.icon === this.value();
    });
  }
}
