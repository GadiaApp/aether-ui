import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';

import { AeAvatar } from '../core/avatar';
import { AeButton, AeIconButton } from '../core/button';
import { AeIcon } from '../core/icon';
import { TimetableDayName } from './timetable';

/**
 * Child of a family, as shown to a parent.
 */
export interface FamilyChild {
  id: string;
  name: string;
  /** Without it, the first word of the name */
  firstName?: string;
  classroom?: string;
  photo?: string;
}

/**
 * Which child a parent looks at. Null means all of them.
 */
@Component({
  selector: 'ae-child-picker',
  imports: [AeAvatar, AeIcon],
  template: `
    @if (withAll()) {
      <button
        type="button"
        class="ae-picker__item"
        [attr.aria-pressed]="chosen() === null"
        (click)="chosen.set(null)"
      >
        <span class="ae-picker__mark"
          ><ae-icon
            size="lg"
            name="users-three"
            [weight]="chosen() === null ? 'fill' : 'regular'"
        /></span>
        <span class="ae-picker__name">Tous</span>
      </button>
    }
    @for (child of shown(); track child.id) {
      <button
        type="button"
        class="ae-picker__item"
        [attr.aria-pressed]="child.id === chosen()"
        (click)="chosen.set(child.id)"
      >
        <ae-avatar decorative [name]="child.name" [src]="child.photo" />
        <span class="ae-picker__name">{{ child.firstName }}</span>
        @if (child.classroom) {
          &ngsp;<span class="ae-caption">{{ child.classroom }}</span>
        }
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-picker ae-picker--children',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
})
export class AeChildPicker {
  readonly label = input('Choisir un enfant');
  readonly children = input.required<FamilyChild[]>();
  /** Without it, one child is always chosen: a timetable cannot show them all */
  readonly withAll = input(true, { transform: booleanAttribute });
  readonly chosen = model<string | null>(null);

  protected readonly shown = computed(() =>
    this.children().map((child) => ({
      ...child,
      firstName: child.firstName ?? child.name.split(' ')[0],
    })),
  );
}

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
 * Goes from one day to another. A swipe can do the same, never alone: the buttons are always there.
 */
@Component({
  selector: 'ae-day-nav',
  imports: [AeButton, AeIconButton],
  template: `
    <button
      aeIconButton
      icon="caret-left"
      label="Jour précédent"
      (click)="moved.emit(-1)"
    ></button>
    <span class="ae-daynav__day" role="status">{{ day() }}</span>
    <button
      aeIconButton
      icon="caret-right"
      label="Jour suivant"
      (click)="moved.emit(1)"
    ></button>
    @if (!isToday()) {
      <button aeButton size="sm" (click)="todayAsked.emit()">
        Aujourd’hui
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-daynav', role: 'group', 'aria-label': 'Changer de jour' },
})
export class AeDayNav {
  /** Written as it is read, for example "Mardi 9 mars" */
  readonly day = input.required<string>();
  readonly isToday = input(false, { transform: booleanAttribute });
  /** One day back, or one day forward */
  readonly moved = output<-1 | 1>();
  readonly todayAsked = output<void>();
}
