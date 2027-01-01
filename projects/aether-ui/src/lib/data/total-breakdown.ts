import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';

export interface TotalPart {
  id: string;
  count: number;
  label: string;
  hint?: string;
  /** Somebody has something to do with these */
  needsAction?: boolean;
}

/**
 * A total, and everything that it is made of. Pressing a part shows what it holds: the page does it
 * with "value". The total comes from elsewhere than the parts: when they do not add up, it says so.
 */
@Component({
  selector: 'ae-total-breakdown',
  imports: [AeIcon],
  template: `
    <p class="ae-total__sum">
      <strong class="ae-title ae-num">{{ total() }}</strong>
      &ngsp;<span class="ae-ui">{{ label() }}</span>
    </p>
    @if (!isComplete()) {
      <p class="ae-total__problem ae-ui" role="alert">
        <ae-icon name="warning-circle" weight="fill" />{{ problem() }}
      </p>
    }
    <ul class="ae-card ae-lines">
      @for (part of parts(); track part.id) {
        <li>
          <button
            type="button"
            class="ae-line"
            [disabled]="locked() || part.count === 0"
            [attr.aria-pressed]="value() === part.id"
            (click)="value.set(value() === part.id ? null : part.id)"
          >
            <strong class="ae-heading ae-num ae-total__count">{{
              part.count
            }}</strong>
            &ngsp;<span class="ae-line__text">
              <span class="ae-ui ae-strong">{{ part.label }}</span>
              @if (part.hint) {
                &ngsp;<span class="ae-small ae-muted">{{ part.hint }}</span>
              }
            </span>
            @if (part.needsAction && part.count > 0) {
              &ngsp;<strong class="ae-small ae-total__action"
                ><ae-icon name="warning" size="sm" weight="fill" />{{
                  action()
                }}</strong
              >
            }
          </button>
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-total' },
})
export class AeTotalBreakdown {
  readonly total = input.required<number>();
  /** What is counted, for example "pages reçues, c’est-à-dire :" */
  readonly label = input.required<string>();
  readonly parts = input.required<TotalPart[]>();
  readonly problem = input('Le total ne correspond pas à ces nombres.');
  readonly action = input('À traiter');
  /** The parts cannot be opened */
  readonly locked = input(false, { transform: booleanAttribute });
  /** The part that is open */
  readonly value = model<string | null>(null);

  protected readonly isComplete = computed(
    () =>
      this.parts().reduce((sum, { count }) => sum + count, 0) === this.total(),
  );
}
