import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { AeIcon } from '@gadia/aether-ui';

import { AeCourse, CourseVariant } from './timetable';

export interface OverviewCourse {
  subject: string;
  code?: string;
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  color?: number;
  room?: string;
  teacher?: string;
  variant?: CourseVariant;
}

/**
 * One moment of the day. Without a course, it is free: "Libre" is shown for the chosen hour.
 */
export interface OverviewSlot {
  courses: OverviewCourse[];
  /** Number of columns it lasts */
  columns?: number;
}

export interface OverviewRow {
  id: string;
  label: string;
  detail?: string;
  slots: OverviewSlot[];
}

/**
 * Every class, teacher or room of the school, on one line each. The hours and the names stay in
 * place while the rest scrolls.
 */
@Component({
  selector: 'ae-overview-table',
  imports: [AeCourse, AeIcon],
  template: `
    <table class="ae-overview__table">
      <caption class="ae-sr">
        {{ label() }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ rowLabel() }}</th>
          @for (hour of hours(); track $index) {
            <th scope="col" [class.is-chosen]="$index === freeAt()">
              <button
                type="button"
                class="ae-overview__hour"
                [attr.aria-pressed]="$index === freeAt()"
                [attr.aria-label]="'Qui est libre à ' + hour"
                (click)="freeAt.set($index === freeAt() ? null : $index)"
              >
                {{ hour }}
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of shown(); track row.id) {
          <tr>
            <th scope="row">
              {{ row.label }}
              @if (row.detail) {
                &ngsp;<span class="ae-small ae-subtle">{{ row.detail }}</span>
              }
            </th>
            @for (slot of row.slots; track $index) {
              <td
                [attr.colspan]="slot.columns ?? null"
                [class.is-chosen]="slot.chosen"
              >
                @for (course of slot.courses; track $index) {
                  <button
                    aeCourse
                    type="button"
                    size="compact"
                    class="ae-course--interactive"
                    [subject]="course.subject"
                    [code]="course.code"
                    [color]="course.color"
                    [room]="course.room"
                    [teacher]="course.teacher"
                    [variant]="course.variant ?? 'normal'"
                    (click)="chosen.emit(course)"
                  ></button>
                } @empty {
                  <span
                    [class.ae-overview__free]="slot.chosen"
                    [class.ae-sr]="!slot.chosen"
                  >
                    @if (slot.chosen) {
                      <ae-icon size="sm" weight="fill" name="check-circle" />
                    }
                    Libre
                  </span>
                }
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-overview',
    role: 'region',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
  },
})
export class AeOverviewTable {
  readonly label = input.required<string>();
  /** What a line is: "Classe", "Professeur" or "Salle" */
  readonly rowLabel = input.required<string>();
  /** Written as they are read, for example "8 h 05" */
  readonly hours = input.required<string[]>();
  readonly rows = input.required<OverviewRow[]>();
  /** Which hour, from 0, shows who is free */
  readonly freeAt = model<number | null>(null);
  readonly chosen = output<OverviewCourse>();

  protected readonly shown = computed(() =>
    this.rows().map((row) => {
      let next = 0;
      const slots = row.slots.map((slot) => {
        const first = next;
        next += slot.columns ?? 1;
        const at = this.freeAt();
        return { ...slot, chosen: at !== null && at >= first && at < next };
      });
      return { ...row, slots };
    }),
  );
}

export interface OverviewDay {
  label: string;
  /** Written as they are read, for example "8 h 05" */
  hours: string[];
}

const describeCourse = ({ subject, room, teacher, variant }: OverviewCourse) =>
  [subject, room, teacher, variant === 'cancelled' ? 'annulé' : undefined]
    .filter(Boolean)
    .join(', ');

/**
 * The same lines for a whole week. A course only has its code: its text says everything else.
 */
@Component({
  selector: 'ae-overview-week',
  imports: [AeCourse],
  template: `
    <table class="ae-overview__table ae-overview__table--week">
      <caption class="ae-sr">
        {{ label() }}
      </caption>
      <thead>
        <tr>
          <th scope="col" rowspan="2">{{ rowLabel() }}</th>
          @for (day of days(); track $index) {
            <th
              scope="colgroup"
              class="ae-overview__firsthour"
              [attr.colspan]="day.hours.length"
            >
              {{ day.label }}
            </th>
          }
        </tr>
        <tr>
          @for (hour of hours(); track $index) {
            <th scope="col" [class.ae-overview__firsthour]="hour.isFirst">
              {{ hour.label }}
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of shown(); track row.id) {
          <tr>
            <th scope="row">{{ row.label }}</th>
            @for (slot of row.slots; track $index) {
              <td
                [attr.colspan]="slot.columns ?? null"
                [class.ae-overview__firsthour]="slot.isFirst"
              >
                @if (slot.courses[0]; as course) {
                  <span class="ae-overview__cell" [attr.title]="slot.title">
                    <ae-course
                      size="tiny"
                      aria-hidden="true"
                      [subject]="course.subject"
                      [code]="course.code"
                      [color]="course.color"
                      [variant]="course.variant ?? 'normal'"
                    />
                    @if (slot.courses.length > 1) {
                      <span class="ae-overview__more" aria-hidden="true"
                        >+{{ slot.courses.length - 1 }}</span
                      >
                    }
                    <span class="ae-sr">{{ slot.title }}</span>
                  </span>
                }
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-overview',
    role: 'region',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
  },
})
export class AeOverviewWeek {
  readonly label = input.required<string>();
  /** What a line is: "Classe", "Professeur" or "Salle" */
  readonly rowLabel = input.required<string>();
  readonly days = input.required<OverviewDay[]>();
  /** The slots of a line follow those of all the days, one after the other */
  readonly rows = input.required<OverviewRow[]>();

  protected readonly hours = computed(() =>
    this.days().flatMap(({ hours }) =>
      hours.map((label, index) => ({ label, isFirst: index === 0 })),
    ),
  );
  protected readonly shown = computed(() =>
    this.rows().map((row) => {
      let next = 0;
      const slots = row.slots.map((slot) => {
        const isFirst = this.hours()[next]?.isFirst ?? false;
        next += slot.columns ?? 1;
        return {
          ...slot,
          isFirst,
          title: slot.courses.map(describeCourse).join('. '),
        };
      });
      return { ...row, slots };
    }),
  );
}

/**
 * Sheet to print, in black and white: what is placed inside loses its colours, and keeps its words.
 */
@Component({
  selector: 'ae-print-sheet',
  template: `
    <div class="ae-printsheet__head">
      <div
        class="ae-printsheet__title"
        role="heading"
        [attr.aria-level]="level()"
      >
        {{ heading() }}
      </div>
      @if (subtitle()) {
        <span class="ae-small">{{ subtitle() }}</span>
      }
      <span class="ae-caption">Imprimé le {{ printedOn() }}</span>
    </div>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-printsheet', 'data-theme': 'light' },
})
export class AePrintSheet {
  readonly heading = input.required<string>();
  readonly level = input(2);
  readonly subtitle = input<string>();
  /** For example "9 mars 2027 à 9 h 58" */
  readonly printedOn = input.required<string>();
}
