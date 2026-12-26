import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import { AeSegmentedControl } from '../forms/choices';

export type WeekKind = 'A' | 'B';

export interface SchoolWeek {
  /** Its Monday, for example "2027-09-06" */
  id: string;
  /** For example "Septembre" */
  month: string;
  /** Within its month, for example "6 au 10" */
  short: string;
  /** For example "Du 6 au 10 septembre" */
  full: string;
  /** Null during the holidays */
  kind: WeekKind | null;
  /** Changed by somebody, instead of following the alternation */
  corrected?: boolean;
}

/**
 * Weeks A and B of a school year, month by month or as a list. In the calendar, pressing a week
 * changes it; the list says both answers.
 */
@Component({
  selector: 'ae-week-calendar',
  imports: [AeSegmentedControl],
  template: `
    @if (view() === 'calendar') {
      <div class="ae-weeks">
        @for (month of months(); track $index) {
          <section class="ae-weeks__month">
            <h3 class="ae-ui">{{ month.name }}</h3>
            @for (week of month.weeks; track week.id) {
              @if (week.kind; as kind) {
                <button
                  type="button"
                  class="ae-weeks__week"
                  (click)="change(week, kind === 'A' ? 'B' : 'A')"
                >
                  <span class="ae-num"
                    ><span class="ae-sr">Semaine du </span>{{ week.short
                    }}<span class="ae-sr"> {{ week.month }}&nbsp;:</span></span
                  >
                  &ngsp;<strong
                    class="ae-weeks__kind"
                    [class.is-a]="kind === 'A'"
                    ><span class="ae-sr">semaine </span>{{ kind }}</strong
                  >
                  &ngsp;<span class="ae-sr">Changer</span>
                </button>
              } @else {
                <span class="ae-weeks__off">{{ week.short }}, vacances</span>
              }
            }
          </section>
        }
      </div>
    } @else {
      <ul class="ae-weeklist">
        @for (week of weeks(); track week.id) {
          <li>
            <span class="ae-ui ae-num">{{ week.full }}</span>
            @if (week.kind; as kind) {
              @if (week.corrected) {
                <span class="ae-small ae-muted">Corrigée</span>
              }
              <ae-segmented-control
                [label]="week.full"
                [options]="kinds"
                [value]="kind"
                (valueChange)="change(week, $event)"
              />
            } @else {
              <span class="ae-ui ae-muted">Vacances</span>
            }
          </li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeWeekCalendar {
  readonly weeks = input.required<SchoolWeek[]>();
  readonly view = input<'calendar' | 'list'>('calendar');
  readonly changed = output<{ week: SchoolWeek; kind: WeekKind }>();

  protected readonly kinds: { value: WeekKind; label: string }[] = [
    { value: 'A', label: 'A' },
    { value: 'B', label: 'B' },
  ];
  protected readonly months = computed(() => {
    const months: { name: string; weeks: SchoolWeek[] }[] = [];
    for (const week of this.weeks()) {
      const last = months.at(-1);
      if (last?.name === week.month) last.weeks.push(week);
      else months.push({ name: week.month, weeks: [week] });
    }
    return months;
  });

  protected change(week: SchoolWeek, kind: WeekKind | null) {
    if (kind && kind !== week.kind) this.changed.emit({ week, kind });
  }
}
