import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  input,
  model,
  output,
} from '@angular/core';
import {
  AeIcon,
  COURSE_CHANGES,
  CourseChange,
  formatHour,
  subjectClass,
} from '@gadia/aether-ui';

import { AePreviewGroup, ItemPreview } from './preview';
import { AeRoving } from './roving';
import {
  placeCourses,
  TimetableBreak,
  TimetableCourse,
  TimetableDayName,
} from './timetable';

/**
 * Hours are decimal numbers: 8.5 is half past eight.
 */
export interface ScheduleSlot {
  from: number;
  to: number;
}

/**
 * Time when a day has no lesson at all, for everybody
 */
export interface ScheduleClosure extends ScheduleSlot {
  day: number;
  label: string;
}

export interface ScheduleLesson extends ScheduleSlot {
  id: string;
  day: number;
  subject: string;
  code?: string;
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  color?: number;
  room?: string;
  /** Who teaches, or who is taught */
  detail?: string;
  change?: CourseChange;
  /** The change in full, for example "Remplacé par Hélène Faure" */
  changeText?: string;
  moment?: 'now' | 'next';
  /** When the lesson only takes place one week out of two, in a usual week */
  week?: 'A' | 'B';
  /** Not a lesson, such as a booked room: it has no colour, and only its preview */
  plain?: boolean;
  /** What to know or to bring, for example "Apporter la blouse" */
  note?: string;
}

const MOMENTS = { now: 'En ce moment', next: 'Prochain cours' } as const;

/**
 * Week to read: the room is as visible as the subject, and each change is written. What changes or
 * has to be known comes before the people: a short lesson only shows its first lines.
 * The hours on the left are those of the lessons of the school.
 */
@Component({
  selector: 'ae-schedule-week',
  imports: [AeIcon, AePreviewGroup, NgTemplateOutlet],
  template: `
    <ae-preview-group [content]="previewOf" [hideFor]="chosen()">
      <div class="ae-timetable__corner"></div>
      @for (day of days(); track $index) {
        <div
          class="ae-timetable__day ae-schedule__day"
          aria-hidden="true"
          [class.is-today]="$index === today()"
        >
          <strong>{{ day.label }}</strong> {{ day.date
          }}{{ $index === today() ? ', aujourd’hui' : '' }}
        </div>
      }
      <div
        class="ae-timetable__gutter"
        aria-hidden="true"
        [style.height.px]="height()"
      >
        @for (slot of slots(); track slot.from) {
          <span class="ae-schedule__slot" [style.top.px]="topOf(slot.from)">
            <strong>{{ write(slot.from) }}</strong>
            &ngsp;<span>{{ write(slot.to) }}</span>
          </span>
        }
      </div>
      @for (day of columns(); track $index; let index = $index) {
        <div
          class="ae-timetable__col"
          role="group"
          [attr.aria-label]="day.name"
          [attr.aria-current]="index === today() ? 'date' : null"
          [style.height.px]="height()"
        >
          @for (slot of slots(); track slot.from) {
            <span
              class="ae-timetable__line"
              [style.top.px]="topOf(slot.from)"
            ></span>
          }
          @for (pause of breaks(); track pause.from) {
            <span
              class="ae-timetable__break"
              [style.top.px]="topOf(pause.from)"
              [style.height.px]="heightOf(pause)"
            ></span>
          }
          @for (time of day.closed; track time.from) {
            <p
              class="ae-schedule__closed"
              [style.top.px]="topOf(time.from)"
              [style.height.px]="heightOf(time)"
            >
              {{ time.label }}
            </p>
          }
          <ul class="ae-schedule__list">
            @for (item of day.lessons; track item.lesson.id) {
              <li
                class="ae-timetable__slot"
                [attr.aria-current]="
                  item.lesson.moment === 'now' ? 'time' : null
                "
                [style.top.px]="item.top"
                [style.height.px]="item.height"
                [style.left.%]="item.left"
                [style.width.%]="item.width"
              >
                @if (pressable() && !item.lesson.plain) {
                  <button
                    type="button"
                    data-item
                    [class]="item.classes + ' ae-course--interactive'"
                    [class.is-selected]="item.lesson.id === chosen()"
                    [attr.aria-expanded]="item.lesson.id === chosen()"
                    [attr.data-preview]="preview() ? item.lesson.id : null"
                    (click)="press(item.lesson.id)"
                  >
                    <ng-container
                      [ngTemplateOutlet]="inside"
                      [ngTemplateOutletContext]="{ $implicit: item }"
                    />
                    @if (item.lesson.id === chosen()) {
                      <span class="ae-course__ring"></span>
                    }
                  </button>
                } @else {
                  <div
                    [class]="item.classes"
                    [attr.title]="preview() ? null : item.title"
                    [attr.data-preview]="preview() ? item.lesson.id : null"
                  >
                    <ng-container
                      [ngTemplateOutlet]="inside"
                      [ngTemplateOutletContext]="{ $implicit: item }"
                    />
                  </div>
                }
              </li>
            }
          </ul>
        </div>
      }
    </ae-preview-group>
    <ng-template #inside let-item>
      <span class="ae-sr"
        >De {{ write(item.lesson.from) }} à {{ write(item.lesson.to) }}.</span
      >
      @if (item.lesson.week) {
        <span class="ae-schedule__week"
          ><span class="ae-sr">Semaine </span>{{ item.lesson.week }}</span
        >
      }
      <span class="ae-schedule__head">
        <strong class="ae-schedule__subject">{{ item.lesson.subject }}</strong>
        @if (item.lesson.room) {
          &ngsp;<strong class="ae-schedule__room"
            ><span class="ae-sr">Salle </span>{{ item.lesson.room }}</strong
          >
        }
      </span>
      @if (item.change; as change) {
        &ngsp;<span class="ae-schedule__line ae-schedule__change"
          ><ae-icon size="sm" weight="bold" [name]="change.icon" /><span
            class="ae-schedule__note"
            >{{ change.text }}</span
          ></span
        >
      }
      @if (item.lesson.note) {
        &ngsp;<span class="ae-schedule__line"
          ><ae-icon size="sm" name="note-pencil" /><span class="ae-sr"
            >Mot : </span
          ><span class="ae-schedule__note">{{ item.lesson.note }}</span></span
        >
      }
      @if (item.lesson.detail) {
        &ngsp;<span class="ae-schedule__line ae-muted">{{
          item.lesson.detail
        }}</span>
      }
      @if (item.moment) {
        &ngsp;<span class="ae-schedule__line ae-schedule__moment">{{
          item.moment
        }}</span>
      }
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [AeRoving],
  host: {
    class: 'ae-timetable ae-schedule',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[style.--tt-days]': 'days().length',
  },
})
export class AeScheduleWeek {
  readonly label = input.required<string>();
  readonly days = input.required<TimetableDayName[]>();
  readonly lessons = input.required<ScheduleLesson[]>();
  readonly slots = input.required<ScheduleSlot[]>();
  readonly breaks = input<TimetableBreak[]>([]);
  readonly closed = input<ScheduleClosure[]>([]);
  /** Pixels for one hour */
  readonly hourHeight = input(74);
  /** Which day is today, from 0 */
  readonly today = input<number>();
  /** Every lesson opens its detail */
  readonly pressable = input(false, { transform: booleanAttribute });
  /** The lesson whose detail is open. Pressing it again closes it: this is then null */
  readonly chosen = model<string | null>(null);
  /** What to read of a lesson without opening it. The detail has to say it too */
  readonly preview = input<(lesson: ScheduleLesson) => ItemPreview | null>();

  protected readonly write = formatHour;
  protected readonly previewOf = (id: string) => {
    const lesson = this.lessons().find((one) => one.id === id);
    return (lesson && this.preview()?.(lesson)) ?? null;
  };
  private readonly shown = computed(() => [...this.slots(), ...this.lessons()]);
  private readonly start = computed(() =>
    Math.min(...this.shown().map(({ from }) => from), 24),
  );
  protected readonly height = computed(() => {
    const end = Math.max(...this.shown().map(({ to }) => to), this.start());
    return (end - this.start()) * this.hourHeight();
  });
  protected readonly columns = computed(() =>
    this.days().map(({ label, date }, index) => ({
      name: `${label} ${date}`,
      closed: this.closed().filter(({ day }) => day === index),
      lessons: this.placeDay(index),
    })),
  );

  protected topOf(hour: number) {
    return (hour - this.start()) * this.hourHeight();
  }

  protected heightOf({ from, to }: ScheduleSlot) {
    return (to - from) * this.hourHeight();
  }

  protected press(id: string) {
    this.chosen.set(id === this.chosen() ? null : id);
  }

  private placeDay(index: number) {
    const lessons = this.lessons().filter(({ day }) => day === index);
    const placed = placeCourses(lessons satisfies TimetableCourse[]);
    return placed.map(({ course, lane, lanes, half }) => {
      const lesson = course as ScheduleLesson;
      const height = this.heightOf(lesson) / (half ? 2 : 1);
      return {
        lesson,
        top: this.topOf(lesson.from) + (half === 'bottom' ? height : 0),
        height,
        left: (100 * lane) / lanes,
        width: 100 / lanes,
        change: describeChange(lesson),
        moment: lesson.moment && MOMENTS[lesson.moment],
        title: titleOf(lesson),
        classes: classesOf(lesson) + (half ? ' is-half' : ''),
      };
    });
  }
}

function describeChange({ change, changeText }: ScheduleLesson) {
  if (!change) return null;
  const { icon, label } = COURSE_CHANGES[change];
  return { icon, text: changeText ?? label };
}

const titleOf = (lesson: ScheduleLesson) =>
  [
    lesson.subject,
    lesson.room,
    lesson.detail,
    describeChange(lesson)?.text,
    lesson.note,
  ]
    .filter(Boolean)
    .join(', ');

const classesOf = ({
  code,
  subject,
  color,
  change,
  moment,
  plain,
}: ScheduleLesson) =>
  [
    'ae-course ae-schedule__lesson',
    plain ? 'ae-course--plain' : subjectClass(code ?? subject, color),
    change === 'cancelled' ? 'ae-course--cancelled' : '',
    moment ? `is-${moment}` : '',
  ].join(' ');

const LEAST_LENGTH = 60;
const MOST_DRIFT = 50;

/**
 * Horizontal gesture on a phone. It is never the only way: buttons do the same.
 */
@Directive({
  selector: '[aeSwipe]',
  host: {
    '[style.touch-action]': "'pan-y'",
    '(pointerdown)': 'start($event)',
    '(pointerup)': 'end($event)',
    '(pointercancel)': 'from = null',
  },
})
export class AeSwipe {
  /** 1 towards what comes next, when the finger goes to the left */
  readonly swiped = output<-1 | 1>();

  protected from: PointerEvent | null = null;

  protected start(event: PointerEvent) {
    this.from = event;
  }

  protected end({ clientX, clientY }: PointerEvent) {
    if (!this.from) return;
    const length = clientX - this.from.clientX;
    const drift = Math.abs(clientY - this.from.clientY);
    this.from = null;
    if (Math.abs(length) < LEAST_LENGTH || drift > MOST_DRIFT) return;
    this.swiped.emit(length < 0 ? 1 : -1);
  }
}
