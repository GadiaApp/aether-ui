import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';

import { AeButton } from '../core/button';
import { AeField } from './field';
import { AeInput } from './input';

/**
 * Address or code to take elsewhere: it cannot be changed, and a button copies it. When the browser
 * refuses, the whole text is selected so that the person copies it.
 */
@Component({
  selector: 'ae-copy-field',
  imports: [AeButton, AeField, AeInput],
  template: `
    <ae-field [label]="label()" [help]="message()">
      <div class="ae-copy">
        <input
          #field
          aeInput
          readonly
          spellcheck="false"
          [value]="value()"
          (focus)="field.select()"
        />
        <button
          aeButton
          type="button"
          [icon]="state() === 'copied' ? 'check' : 'copy'"
          [attr.aria-label]="'Copier : ' + label()"
          (click)="copy()"
        >
          Copier
        </button>
      </div>
    </ae-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeCopyField {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly help = input<string>();

  private readonly field =
    viewChild.required<ElementRef<HTMLInputElement>>('field');

  /** Another value has not been copied yet */
  protected readonly state = linkedSignal<
    string,
    'waiting' | 'copied' | 'refused'
  >({ source: this.value, computation: () => 'waiting' });
  protected readonly message = computed(() => {
    if (this.state() === 'copied') return 'Copié';
    if (this.state() === 'refused')
      return 'La copie est refusée. Le texte est sélectionné : copiez-le vous-même.';
    return this.help();
  });

  protected async copy() {
    try {
      await navigator.clipboard.writeText(this.value());
      this.state.set('copied');
    } catch {
      this.state.set('refused');
      this.field().nativeElement.focus();
    }
  }
}
