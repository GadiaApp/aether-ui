import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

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
 * One moment of the day. Without a course, it is free.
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
  imports: [AeCourse],
  template: `
    <table class="ae-overview__table">
      <caption class="ae-sr">
        {{ label() }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ rowLabel() }}</th>
          @for (hour of hours(); track $index) {
            <th scope="col" class="ae-num">{{ hour }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row.id) {
          <tr>
            <th scope="row">
              {{ row.label }}
              @if (row.detail) {
                &ngsp;<span class="ae-small ae-subtle">{{ row.detail }}</span>
              }
            </th>
            @for (slot of row.slots; track $index) {
              <td [attr.colspan]="slot.columns ?? null">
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
                  <span class="ae-overview__free">Libre</span>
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
  readonly chosen = output<OverviewCourse>();
}

/**
 * Sheet to print, in black and white: what is placed inside loses its colours, and keeps its words.
 */
@Component({
  selector: 'ae-print-sheet',
  template: `
    <div class="ae-printsheet__head">
      <div>
        <div class="ae-heading" role="heading" [attr.aria-level]="level()">
          {{ heading() }}
        </div>
        @if (subtitle()) {
          <p class="ae-small">{{ subtitle() }}</p>
        }
      </div>
      <p class="ae-small">Imprimé le {{ printedOn() }}</p>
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
