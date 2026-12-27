import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeAvatar } from '../core/avatar';
import { AeIcon } from '../core/icon';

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
          &ngsp;<span class="ae-picker__class">{{ child.classroom }}</span>
        }
        @if (!withAll() && child.id === chosen()) {
          <ae-icon size="lg" weight="fill" name="check-circle" />
        }
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-picker ae-picker--children',
    role: 'group',
    '[class.ae-picker--cards]': '!withAll()',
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
