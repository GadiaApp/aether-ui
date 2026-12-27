import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  output,
} from '@angular/core';
import { AeIconButton } from '@gadia/aether-ui';

import { TimetableDayName } from './timetable';

/**
 * Which day of the week is shown, on a phone.
 */
@Component({
  selector: 'ae-day-picker',
  template: `
    @for (day of days(); track $index) {
      <button
        type="button"
        class="ae-picker__item"
        [attr.aria-pressed]="$index === chosen()"
        [attr.aria-current]="$index === today() ? 'date' : null"
        (click)="chosen.set($index)"
      >
        <span class="ae-caption" aria-hidden="true">{{
          day.label.slice(0, 3)
        }}</span>
        <span class="ae-picker__date" aria-hidden="true">{{ day.date }}</span>
        <span class="ae-sr">{{ day.label }} {{ day.date }}</span>
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-picker ae-picker--days',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
})
export class AeDayPicker {
  readonly label = input('Choisir un jour');
  readonly days = input.required<TimetableDayName[]>();
  /** Which day is today, from 0 */
  readonly today = input<number>();
  readonly chosen = model(0);
}

/**
 * Goes from one day to another, around an ae-day-picker. A swipe can do the same, never alone: the
 * buttons are always there.
 */
@Component({
  selector: 'ae-day-nav',
  imports: [AeIconButton],
  template: `
    <button
      aeIconButton
      icon="caret-left"
      label="Jour précédent"
      [disabled]="first()"
      (click)="moved.emit(-1)"
    ></button>
    <ng-content />
    <button
      aeIconButton
      icon="caret-right"
      label="Jour suivant"
      [disabled]="last()"
      (click)="moved.emit(1)"
    ></button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-daynav' },
})
export class AeDayNav {
  readonly first = input(false, { transform: booleanAttribute });
  readonly last = input(false, { transform: booleanAttribute });
  /** One day back, or one day forward */
  readonly moved = output<-1 | 1>();
}
