import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  signal,
} from '@angular/core';

import { AeIconButton } from '../core/button';
import { AeInput, AeInputGroup } from './input';
import { provideValueAccessor, ValueControl } from './value-control';

/**
 * Password that can be shown while it is typed. Showing it leaves the cursor where it is.
 */
@Component({
  selector: 'ae-password',
  imports: [AeIconButton, AeInput, AeInputGroup],
  template: `
    <ae-input-group>
      <input
        #control
        aeInput
        autocapitalize="none"
        spellcheck="false"
        [type]="shown() ? 'text' : 'password'"
        [attr.autocomplete]="autocomplete()"
        [attr.aria-label]="ariaLabel()"
        [value]="value() ?? ''"
        [disabled]="isDisabled()"
        (input)="change(control.value)"
      />
      <button
        aeIconButton
        size="sm"
        label="Afficher le mot de passe"
        [icon]="shown() ? 'eye-slash' : 'eye'"
        [disabled]="isDisabled()"
        [attr.aria-pressed]="shown()"
        (mousedown)="$event.preventDefault()"
        (click)="shown.set(!shown())"
      ></button>
    </ae-input-group>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AePassword)],
  host: {
    class: 'ae-control',
    '[attr.autocomplete]': 'null',
    '[attr.aria-label]': 'null',
  },
})
export class AePassword extends ValueControl<string | null> {
  readonly value = model<string | null>('');
  readonly autocomplete = input<
    'current-password' | 'new-password' | 'one-time-code'
  >('current-password');
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  protected readonly shown = signal(false);

  constructor() {
    super();
    this.mirror((control) => {
      const text = this.value() ?? '';
      if (control.value !== text) control.value = text;
    });
  }
}

/**
 * Search, with a button to clear it.
 */
@Component({
  selector: 'ae-search-field',
  imports: [AeIconButton, AeInput, AeInputGroup],
  template: `
    <ae-input-group icon="magnifying-glass">
      <input
        #control
        aeInput
        type="text"
        role="searchbox"
        autocomplete="off"
        [attr.aria-label]="label()"
        [placeholder]="placeholder() ?? label()"
        [value]="value() ?? ''"
        [disabled]="isDisabled()"
        (input)="change(control.value)"
      />
      @if (value() && !isDisabled()) {
        <button
          aeIconButton
          size="sm"
          icon="x"
          label="Effacer la recherche"
          (click)="clear()"
        ></button>
      }
    </ae-input-group>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeSearchField)],
  host: { class: 'ae-control' },
})
export class AeSearchField extends ValueControl<string | null> {
  readonly value = model<string | null>('');
  readonly label = input('Rechercher');
  readonly placeholder = input<string>();

  constructor() {
    super();
    this.mirror((control) => {
      const text = this.value() ?? '';
      if (control.value !== text) control.value = text;
    });
  }

  protected clear() {
    this.change('');
    this.focus();
  }
}
