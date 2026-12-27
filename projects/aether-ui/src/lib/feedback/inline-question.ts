import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import { AeButton } from '../core/button';

/**
 * Asks before a change, in the place of what it is about: "danger" when it cannot be undone, "warning"
 * when it can. For a bigger decision, use ae-modal.
 */
@Component({
  selector: 'ae-inline-question',
  imports: [AeButton],
  template: `
    <p class="ae-ui ae-strong">{{ question() }}</p>
    @if (detail()) {
      <p class="ae-ui">{{ detail() }}</p>
    }
    <div class="ae-row">
      <button aeButton size="sm" (click)="kept.emit()">{{ keep() }}</button>
      <button
        aeButton
        [variant]="tone() === 'danger' ? 'danger' : 'primary'"
        size="sm"
        [loading]="sending()"
        (click)="confirmed.emit()"
      >
        {{ action() }}
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-question',
    '[class.ae-question--warning]': "tone() === 'warning'",
    role: 'group',
    '[attr.aria-label]': 'question()',
  },
})
export class AeInlineQuestion {
  /** For example "Supprimer « Seconde » ?" */
  readonly question = input.required<string>();
  readonly detail = input<string>();
  readonly tone = input<'danger' | 'warning'>('danger');
  readonly action = input('Supprimer');
  readonly keep = input('Garder');
  readonly sending = input(false, { transform: booleanAttribute });
  readonly kept = output<void>();
  readonly confirmed = output<void>();
}
