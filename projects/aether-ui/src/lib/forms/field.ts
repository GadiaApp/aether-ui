import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { nextId } from '../shared/ids';

/**
 * Label, help and error of one control. The control placed inside finds them by itself. An
 * error says what happened and what to do.
 */
@Component({
  selector: 'ae-field',
  imports: [AeIcon],
  template: `
    <label class="ae-label" [id]="labelId" [attr.for]="controlId">
      {{ label() }}
      @if (required()) {
        <span class="ae-label__req" aria-hidden="true">*</span>
      }
    </label>
    <ng-content />
    <span class="ae-field__message" aria-live="polite">
      @if (error(); as message) {
        <span class="ae-error" [id]="errorId">
          <ae-icon name="warning-circle" weight="fill" size="sm" />{{ message }}
        </span>
      } @else if (help()) {
        <span class="ae-help" [id]="helpId">{{ help() }}</span>
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-field', '[class.is-invalid]': 'invalid()' },
})
export class AeField {
  readonly label = input.required<string>();
  readonly help = input<string>();
  readonly error = input<string | null>();
  readonly required = input(false, { transform: booleanAttribute });

  readonly controlId = nextId('ae-control');
  readonly labelId = `${this.controlId}-label`;
  protected readonly helpId = `${this.controlId}-help`;
  protected readonly errorId = `${this.controlId}-error`;

  readonly invalid = computed(() => Boolean(this.error()));
  private claimed = false;

  /**
   * Gives the label to the first control only: two elements cannot have the same id
   */
  claim(owner: DestroyRef) {
    if (this.claimed) return null;
    this.claimed = true;
    owner.onDestroy(() => (this.claimed = false));
    return this.controlId;
  }

  readonly describedBy = computed(() => {
    if (this.invalid()) return this.errorId;
    return this.help() ? this.helpId : null;
  });
}
