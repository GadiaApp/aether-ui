import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';

import { AeIconButton } from '../core/button';
import { AeInput, AeInputGroup } from './input';
import { provideValueAccessor, ValueControl } from './value-control';

/**
 * Password that can be shown while it is typed.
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
        (click)="shown.set(!shown())"
      ></button>
    </ae-input-group>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AePassword)],
  host: { class: 'ae-control', '[attr.autocomplete]': 'null' },
})
export class AePassword extends ValueControl<string | null> {
  readonly value = model<string | null>('');
  readonly autocomplete = input<
    'current-password' | 'new-password' | 'one-time-code'
  >('current-password');
  protected readonly shown = signal(false);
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

  private readonly control =
    viewChild.required<ElementRef<HTMLInputElement>>('control');

  protected clear() {
    this.change('');
    this.control().nativeElement.focus();
  }
}
