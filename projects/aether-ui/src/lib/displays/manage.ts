import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';

import { AeBadge } from '../core/badge';
import { AeIcon } from '../core/icon';
import { provideValueAccessor, ValueControl } from '../forms/value-control';
import { nextId } from '../shared/ids';
import { DisplayLayout } from './frame';

/**
 * Screen of the school, in the list of those who manage them.
 */
@Component({
  selector: 'ae-device-row',
  imports: [AeBadge, AeIcon],
  template: `
    <ae-icon size="lg" name="monitor" />
    <span class="ae-device__who">
      <strong class="ae-ui">{{ name() }}</strong>
      &ngsp;<span class="ae-small ae-muted">{{ detail() }}</span>
    </span>
    <ae-badge
      [tone]="online() ? 'success' : 'warning'"
      [icon]="online() ? 'check-circle' : 'cloud-slash'"
      >{{ online() ? 'En ligne' : 'Hors ligne' }}</ae-badge
    >
    <span class="ae-device__seen">{{ lastSeen() }}</span>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-device' },
})
export class AeDeviceRow {
  readonly name = input.required<string>();
  /** Where it is and what it shows, for example "Bâtiment B, 2e étage. 2 panneaux : cours, messages" */
  readonly detail = input.required<string>();
  readonly online = input(false, { transform: booleanAttribute });
  /** For example "à 9 h 57" or "hier à 18 h" */
  readonly lastSeen = input.required<string>();
}

const LAYOUTS: { value: DisplayLayout; label: string; panels: number[] }[] = [
  { value: 'one', label: 'Un panneau', panels: [1] },
  { value: 'two', label: 'Deux panneaux', panels: [1, 2] },
  { value: 'three', label: 'Trois panneaux', panels: [1, 2, 3] },
];

/**
 * Chooses how the panels share a screen, from small drawings.
 */
@Component({
  selector: 'ae-layout-picker',
  template: `
    @for (option of layouts; track option.value) {
      <label
        class="ae-layouts__item"
        [class.is-selected]="option.value === value()"
        [class.is-disabled]="isDisabled()"
      >
        <input
          #control
          type="radio"
          class="ae-sr"
          [name]="name"
          [checked]="option.value === value()"
          [disabled]="isDisabled()"
          (change)="change(option.value)"
        />
        <span
          class="ae-layouts__drawing"
          aria-hidden="true"
          [attr.data-layout]="option.value"
        >
          @for (panel of option.panels; track panel) {
            <span></span>
          }
        </span>
        <span class="ae-small ae-strong">{{ option.label }}</span>
      </label>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeLayoutPicker)],
  host: {
    class: 'ae-layouts',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
  },
})
export class AeLayoutPicker extends ValueControl<DisplayLayout> {
  readonly value = model<DisplayLayout>('one');
  readonly label = input('Modèle de page');

  protected readonly layouts = LAYOUTS;
  protected readonly name = nextId('ae-layouts');

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = LAYOUTS[index].value === this.value();
    });
  }
}

/**
 * Real screen, only smaller, to check it before saving. What is inside cannot be used.
 */
@Component({
  selector: 'ae-display-preview',
  template: `<div inert><ng-content /></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screenpreview',
    role: 'img',
    '[attr.aria-label]': "'Aperçu : ' + label()",
  },
})
export class AeDisplayPreview {
  readonly label = input.required<string>();
}
