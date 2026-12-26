import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';

import { AeButton } from '../core/button';
import { AeIcon } from '../core/icon';
import { PLACE_STATES, PlaceState } from '../patterns/place-state';
import { formatNumber } from '../shared/french';

export interface RankedPlace {
  id: string;
  /** For example "Jeudi 8 h 55" */
  when: string;
  state: PlaceState;
  /** Why it is a good place, or why it is not */
  reason: string;
  room?: string;
}

/**
 * Best places for a lesson, the best one first. It does the same as dropping the lesson on the
 * timetable, with the keyboard too. An impossible place says why, and cannot be chosen.
 */
@Component({
  selector: 'ae-ranked-places',
  imports: [AeButton, AeIcon],
  template: `
    <ol class="ae-places" [attr.aria-label]="label()">
      @for (place of shown(); track place.source.id) {
        <li>
          <button
            type="button"
            class="ae-places__one"
            [class]="'is-' + place.source.state"
            [disabled]="place.source.state === 'impossible'"
            (click)="chosen.emit(place.source)"
          >
            <ae-icon weight="fill" [name]="place.icon" />
            <span class="ae-places__text">
              <span class="ae-row-between">
                <strong class="ae-ui">{{ place.source.when }}</strong>
                @if (place.source.room) {
                  &ngsp;<span class="ae-small">{{ place.source.room }}</span>
                }
              </span>
              &ngsp;<span class="ae-places__why"
                ><strong>{{ place.label }}.</strong>
                {{ place.source.reason }}</span
              >
            </span>
          </button>
        </li>
      }
    </ol>
    @if (hidden() > 0) {
      <button aeButton variant="quiet" size="sm" (click)="all.set(true)">
        {{ moreText() }}
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeRankedPlaces {
  readonly label = input('Meilleures places');
  readonly places = input.required<RankedPlace[]>();
  /** How many are shown at first */
  readonly first = input(5);
  readonly chosen = output<RankedPlace>();

  protected readonly all = signal(false);
  protected readonly shown = computed(() =>
    this.places()
      .slice(0, this.all() ? undefined : this.first())
      .map((source) => ({ source, ...PLACE_STATES[source.state] })),
  );
  protected readonly hidden = computed(
    () => this.places().length - this.shown().length,
  );
  protected readonly moreText = computed(() =>
    this.hidden() > 1
      ? `Voir les ${this.hidden()} autres places`
      : 'Voir l’autre place',
  );
}

/**
 * Hours of a course that are still to be shared into lessons, or that are too many.
 */
@Component({
  selector: 'ae-hours-left',
  imports: [AeIcon],
  template: `
    <ae-icon size="sm" weight="fill" [name]="shown().icon" />{{ shown().text }}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'status', '[class]': "'ae-hoursleft is-' + shown().state" },
})
export class AeHoursLeft {
  /** Hours of a week that are already shared */
  readonly shared = input.required<number>();
  /** Hours of a week for this course */
  readonly total = input.required<number>();

  protected readonly shown = computed(() => {
    const [shared, total] = [this.shared(), this.total()];
    const write = (hours: number) => `${formatNumber(hours)}\u00a0h`;
    if (shared === total)
      return {
        state: 'good',
        icon: 'check-circle' as const,
        text: `Tout est réparti : ${write(shared)} sur ${write(total)}`,
      };
    if (shared < total)
      return {
        state: 'left',
        icon: 'warning' as const,
        text: `Il reste ${write(total - shared)} à répartir sur ${write(total)}`,
      };
    return {
      state: 'over',
      icon: 'warning-circle' as const,
      text: `${write(shared - total)} de trop : ${write(shared)} réparties pour ${write(total)} par semaine`,
    };
  });
}
