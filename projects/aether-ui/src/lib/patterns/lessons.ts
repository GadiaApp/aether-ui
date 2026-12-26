import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { formatHour } from '../shared/french';
import { COURSE_CHANGES, CourseChange } from './course-change';
import { subjectClass } from './subject';

const MOMENTS = {
  now: 'En ce moment',
  next: 'Prochain cours',
  past: 'Terminé',
};

export type LessonMoment = keyof typeof MOMENTS;

/**
 * One lesson of a day. The hour and the room come first: this is what is looked for in a corridor.
 */
@Component({
  selector: 'ae-lesson-row, button[aeLessonRow], a[aeLessonRow]',
  imports: [AeIcon],
  template: `
    <span class="ae-lesson__time">
      <strong>{{ write(from()) }}</strong>
      &ngsp;<span><span class="ae-sr">à </span>{{ write(to()) }}</span>
    </span>
    <span class="ae-lesson__main">
      <span class="ae-lesson__top">
        <span class="ae-lesson__room">{{ room() ?? 'Sans salle' }}</span>
        @if (written(); as text) {
          &ngsp;<span class="ae-lesson__moment">{{ text }}</span>
        }
        @if (shownChange(); as shown) {
          &ngsp;<span class="ae-lesson__change">
            <ae-icon size="sm" weight="fill" [name]="shown.icon" />{{
              shown.label
            }}
          </span>
        }
      </span>
      &ngsp;<span class="ae-ui ae-strong">{{ subject() }}</span>
      @if (teacher()) {
        &ngsp;<span class="ae-small ae-muted">{{ teacher() }}</span>
      }
      @if (before()) {
        &ngsp;<span class="ae-small ae-muted">Au lieu de {{ before() }}</span>
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.aria-current]': "moment() === 'now' ? 'time' : null",
  },
})
export class AeLessonRow {
  readonly subject = input.required<string>();
  readonly code = input<string>();
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  readonly color = input<number>();
  /** Hours are decimal numbers: 8.5 is half past eight */
  readonly from = input.required<number>();
  readonly to = input.required<number>();
  readonly room = input<string>();
  readonly teacher = input<string>();
  readonly moment = input<LessonMoment>();
  readonly change = input<CourseChange>();
  /** Former room, hour or teacher */
  readonly before = input<string>();

  protected readonly write = formatHour;
  protected readonly written = computed(() => {
    const moment = this.moment();
    return moment && MOMENTS[moment];
  });
  protected readonly shownChange = computed(() => {
    const change = this.change();
    return change && COURSE_CHANGES[change];
  });
  protected readonly classes = computed(() =>
    [
      'ae-lesson',
      subjectClass(this.code() ?? this.subject(), this.color()),
      this.moment() ? `is-${this.moment()}` : '',
      this.change() === 'cancelled' ? 'is-cancelled' : '',
    ].join(' '),
  );
}

/**
 * Change to come, with its former and its new value.
 */
export interface LessonChange {
  change: CourseChange;
  /** For example "10 h 05" */
  time: string;
  subject: string;
  before?: string;
  after?: string;
}

export interface LessonChangeDay {
  label: string;
  changes: LessonChange[];
}

/**
 * Changes to come, day by day. It never says why.
 */
@Component({
  selector: 'ae-change-list',
  imports: [AeIcon],
  template: `
    @for (day of shown(); track $index) {
      <section>
        <div class="ae-changes__day" role="heading" [attr.aria-level]="level()">
          {{ day.label }}
        </div>
        <ul class="ae-changes__list">
          @for (item of day.changes; track $index) {
            <li class="ae-changes__one">
              <span class="ae-changes__time">{{ item.time }}</span>
              <span class="ae-changes__text">
                <span class="ae-ui ae-strong">{{ item.subject }}</span>
                @if (item.after) {
                  &ngsp;<span class="ae-ui">{{ item.after }}</span>
                }
                @if (item.before) {
                  &ngsp;<span class="ae-small ae-muted"
                    >Au lieu de {{ item.before }}</span
                  >
                }
              </span>
              <span class="ae-lesson__change">
                <ae-icon size="sm" weight="fill" [name]="item.icon" />{{
                  item.label
                }}
              </span>
            </li>
          }
        </ul>
      </section>
    } @empty {
      <p class="ae-ui ae-muted">Aucun changement à venir</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-changes' },
})
export class AeChangeList {
  readonly days = input.required<LessonChangeDay[]>();
  readonly level = input(3);

  protected readonly shown = computed(() =>
    this.days().map(({ label, changes }) => ({
      label,
      changes: changes.map((item) => ({
        ...item,
        ...COURSE_CHANGES[item.change],
      })),
    })),
  );
}
