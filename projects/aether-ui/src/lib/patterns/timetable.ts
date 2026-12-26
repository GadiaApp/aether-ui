import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { formatHour } from '../shared/french';
import { COURSE_CHANGES } from './course-change';
import { PLACE_STATES } from './place-state';
import { subjectClass } from './subject';

const VARIANTS = {
  ...COURSE_CHANGES,
  exam: { label: 'Évaluation', icon: 'target' },
} satisfies Record<string, { label: string; icon: IconName }>;

export type CourseVariant = 'normal' | keyof typeof VARIANTS;

const MARKS = {
  locked: { label: 'Verrouillé', icon: 'lock-simple', written: false },
  linked: { label: 'En barrette', icon: 'stack', written: false },
  moving: { label: 'Change de place', icon: 'swap', written: false },
  added: { label: 'Nouvelle', icon: 'plus', written: false },
  conflict: { label: 'Conflit', icon: 'warning-circle', written: true },
  colleague: {
    label: 'Déplacé par un collègue',
    icon: 'user-switch',
    written: true,
  },
} satisfies Record<string, { label: string; icon: IconName; written: boolean }>;

/**
 * What to know about a course while the timetable is being built.
 */
export type CourseMark = keyof typeof MARKS;
export type CourseSize = 'full' | 'compact' | 'tiny';

/**
 * One course. The colour of the subject is never alone: its name or its code is written.
 */
@Component({
  selector: 'ae-course, button[aeCourse], a[aeCourse]',
  imports: [AeIcon],
  template: `
    @if (change(); as flag) {
      <span class="ae-course__flag">
        <ae-icon size="sm" [name]="flag.icon" />
        <span [class.ae-sr]="size() !== 'full'">{{ flag.label }}</span>
      </span>
    }
    <span class="ae-course__subject" [attr.title]="subject()">
      {{ size() === 'tiny' ? (code() ?? subject()) : subject() }}
    </span>
    @if (size() !== 'tiny' && (room() || teacher())) {
      <span class="ae-course__meta">
        @if (room()) {
          <span>{{ room() }}</span>
        }
        @if (teacher()) {
          &ngsp;<span>{{ teacher() }}</span>
        }
      </span>
    }
    @if (start()) {
      <span class="ae-course__time" [class.ae-sr]="size() !== 'full'">
        {{ start() }} – {{ end() }}
      </span>
    }
    @for (mark of shownMarks(); track mark.label) {
      <span
        class="ae-course__mark"
        [class.ae-course__mark--written]="mark.written"
        [attr.title]="mark.label"
      >
        <ae-icon size="sm" weight="fill" [name]="mark.icon" />
        &ngsp;<span [class.ae-sr]="!mark.written">{{ mark.label }}</span>
      </span>
    }
    @if (week()) {
      <span class="ae-course__week"
        ><span class="ae-sr">Semaine </span>{{ week() }}</span
      >
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class AeCourse {
  readonly subject = input.required<string>();
  readonly code = input<string>();
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  readonly color = input<number>();
  readonly room = input<string>();
  readonly teacher = input<string>();
  readonly start = input<string>();
  readonly end = input<string>();
  readonly size = input<CourseSize>('full');
  readonly variant = input<CourseVariant>('normal');
  readonly marks = input<CourseMark[]>([]);
  /** When the course only takes place one week out of two */
  readonly week = input<'A' | 'B'>();

  protected readonly shownMarks = computed(() =>
    this.marks().map((mark) => MARKS[mark]),
  );
  protected readonly change = computed(() => {
    const variant = this.variant();
    return variant === 'normal' ? null : VARIANTS[variant];
  });
  protected readonly classes = computed(() => {
    const color = subjectClass(this.code() ?? this.subject(), this.color());
    const marks = this.marks().map((mark) => ` is-${mark}`);
    if (this.week()) marks.push(' has-week');
    return `ae-course ae-course--${this.size()} ae-course--${this.variant()} ${color}${marks.join('')}`;
  });
}

/**
 * Course placed in a week. Hours are decimal numbers: 8.5 is half past eight.
 */
export interface TimetableCourse {
  day: number;
  from: number;
  to: number;
  subject: string;
  code?: string;
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  color?: number;
  room?: string;
  teacher?: string;
  variant?: CourseVariant;
  marks?: CourseMark[];
  /** When the course only takes place one week out of two */
  week?: 'A' | 'B';
}

/**
 * Where a course being placed could go. With "discouraged", it can but should not. With a conflict,
 * it cannot. Both say why.
 */
export interface TimetablePlace {
  day: number;
  from: number;
  to: number;
  conflict?: string;
  discouraged?: string;
  /** Free room for this place */
  room?: string;
}

export interface TimetableBreak {
  from: number;
  to: number;
  label?: string;
}

export interface TimetableDayName {
  label: string;
  date: string;
}

interface PlacedCourse {
  course: TimetableCourse;
  lane: number;
  lanes: number;
  /** Two courses that take turns, week A then week B, share one place: A above, B below */
  half?: 'top' | 'bottom';
}

const byHour = (first: TimetableCourse, second: TimetableCourse) =>
  first.from - second.from || second.to - first.to;

const takeTurns = (first: TimetableCourse, second: TimetableCourse) =>
  first.week === 'A' &&
  second.week === 'B' &&
  first.from === second.from &&
  first.to === second.to;

const byWeek = (first: TimetableCourse, second: TimetableCourse) =>
  (first.week ?? '').localeCompare(second.week ?? '');

/**
 * Shares the width between the courses that overlap: each takes the first free lane, and all
 * those of the same group have the same width.
 */
export function placeCourses(courses: TimetableCourse[]): PlacedCourse[] {
  const placed: PlacedCourse[] = [];
  let group: PlacedCourse[] = [];
  let ends: number[] = [];
  const closeGroup = () => {
    for (const item of group) item.lanes = ends.length;
    placed.push(...group);
    group = [];
    ends = [];
  };
  for (const course of [...courses].sort(
    (first, second) => byHour(first, second) || byWeek(first, second),
  )) {
    const other = group.find((item) => takeTurns(item.course, course));
    if (other) {
      other.half = 'top';
      group.push({ course, lane: other.lane, lanes: 1, half: 'bottom' });
      continue;
    }
    if (ends.every((end) => end <= course.from)) closeGroup();
    const free = ends.findIndex((end) => end <= course.from);
    const lane = free === -1 ? ends.length : free;
    ends[lane] = course.to;
    group.push({ course, lane, lanes: 1 });
  }
  closeGroup();
  return placed;
}

/**
 * Below this height, in pixels, a course only has room for two lines, then for one
 */
const FULL_HEIGHT = 68;
const COMPACT_HEIGHT = 34;

/**
 * Week of a class, a teacher or a room. While a course is being placed, it also shows the places
 * where the course can go, those where it cannot and why, and the course itself.
 */
@Component({
  selector: 'ae-timetable',
  imports: [AeCourse, AeIcon],
  template: `
    <div class="ae-timetable__corner"></div>
    @for (day of days(); track $index) {
      <div
        class="ae-timetable__day"
        aria-hidden="true"
        [class.is-today]="$index === today()"
      >
        {{ day.label }}<strong>{{ day.date }}</strong>
      </div>
    }
    <div
      class="ae-timetable__gutter"
      aria-hidden="true"
      [style.height.px]="height()"
    >
      @for (hour of hours(); track hour) {
        <span class="ae-timetable__hour" [style.top.px]="topOf(hour)">
          {{ write(hour) }}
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
        @for (hour of hours(); track hour) {
          <span class="ae-timetable__line" [style.top.px]="topOf(hour)"></span>
        }
        @for (pause of breaks(); track $index) {
          <span
            class="ae-timetable__break"
            [style.top.px]="topOf(pause.from)"
            [style.height.px]="(pause.to - pause.from) * hourHeight()"
          ></span>
        }
        @for (item of day.courses; track $index) {
          <div
            class="ae-timetable__slot"
            [style.top.px]="placeTop(item)"
            [style.height.px]="placeHeight(item)"
            [style.left.%]="(100 * item.lane) / item.lanes"
            [style.width.%]="100 / item.lanes"
          >
            <button
              aeCourse
              type="button"
              class="ae-course--interactive"
              [subject]="item.course.subject"
              [code]="item.course.code"
              [color]="item.course.color"
              [room]="item.course.room"
              [teacher]="item.course.teacher"
              [variant]="item.course.variant ?? 'normal'"
              [marks]="item.course.marks ?? []"
              [week]="item.course.week"
              [start]="write(item.course.from)"
              [end]="write(item.course.to)"
              [size]="sizeOf(item)"
              (click)="chosen.emit(item.course)"
            ></button>
          </div>
        }
        @for (place of day.places; track $index) {
          <div
            class="ae-timetable__slot"
            [style.top.px]="topOf(place.from)"
            [style.height.px]="heightOf(place)"
          >
            @if (place.conflict) {
              <p class="ae-timetable__conflict">
                <strong>
                  <ae-icon size="sm" weight="bold" name="prohibit" />{{
                    states.impossible.label
                  }}<span class="ae-sr">, {{ write(place.from) }}</span>
                </strong>
                &ngsp;<span>{{ place.conflict }}</span>
              </p>
            } @else {
              <button
                type="button"
                class="ae-timetable__place"
                [class.is-discouraged]="place.discouraged"
                (click)="placed.emit(place)"
                (dragover)="$event.preventDefault()"
                (drop)="$event.preventDefault(); placed.emit(place)"
              >
                <strong>
                  <ae-icon
                    size="sm"
                    weight="fill"
                    [name]="place.discouraged ? 'warning' : 'check-circle'"
                  />{{
                    place.discouraged
                      ? states.discouraged.label
                      : states.free.label
                  }}<span class="ae-sr"
                    >, {{ day.name }}, {{ write(place.from) }}</span
                  >
                </strong>
                @if (place.discouraged ?? place.room; as detail) {
                  &ngsp;<span>{{ detail }}</span>
                }
              </button>
            }
          </div>
        }
        @if (day.held; as course) {
          <div
            class="ae-timetable__slot"
            [style.top.px]="topOf(course.from)"
            [style.height.px]="heightOf(course)"
          >
            <div class="ae-timetable__held">
              <span class="ae-sr">Cours en main&nbsp;:</span>
              <ae-course
                size="compact"
                [subject]="course.subject"
                [code]="course.code"
                [color]="course.color"
                [room]="course.room"
                [teacher]="course.teacher"
                [start]="write(course.from)"
                [end]="write(course.to)"
              />
            </div>
          </div>
        }
        @if (index === today() && isNowShown()) {
          <span class="ae-now" [style.top.px]="topOf(now()!)">
            <span class="ae-now__glow"></span>
            <span class="ae-now__cap">{{ write(now()!) }}</span>
          </span>
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-timetable',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[style.--tt-days]': 'days().length',
  },
})
export class AeTimetable {
  readonly label = input.required<string>();
  readonly days = input.required<TimetableDayName[]>();
  readonly courses = input.required<TimetableCourse[]>();
  readonly breaks = input<TimetableBreak[]>([]);
  readonly places = input<TimetablePlace[]>([]);
  /** Course being placed, where it would go */
  readonly held = input<TimetableCourse>();
  readonly startHour = input(8);
  readonly endHour = input(18);
  /** Pixels for one hour */
  readonly hourHeight = input(76);
  /** Current hour, as a decimal number */
  readonly now = input<number>();
  /** Which day is today, from 0 */
  readonly today = input<number>();
  readonly chosen = output<TimetableCourse>();
  readonly placed = output<TimetablePlace>();

  protected readonly write = formatHour;
  protected readonly states = PLACE_STATES;
  protected readonly height = computed(
    () => (this.endHour() - this.startHour()) * this.hourHeight(),
  );
  protected readonly hours = computed(() =>
    Array.from(
      { length: Math.ceil(this.endHour() - this.startHour()) },
      (_, index) => this.startHour() + index,
    ),
  );
  protected readonly columns = computed(() =>
    this.days().map(({ label, date }, index) => ({
      name: `${label} ${date}`,
      courses: placeCourses(this.courses().filter(({ day }) => day === index)),
      places: this.places().filter(
        (place) => place.day === index && !this.isTaken(place),
      ),
      held: this.held()?.day === index ? this.held() : undefined,
    })),
  );
  protected readonly isNowShown = computed(() => {
    const now = this.now();
    if (now === undefined) return false;
    return now >= this.startHour() && now <= this.endHour();
  });

  protected topOf(hour: number) {
    return (hour - this.startHour()) * this.hourHeight();
  }

  protected heightOf({ from, to }: { from: number; to: number }) {
    return (to - from) * this.hourHeight();
  }

  protected placeHeight({ course, half }: PlacedCourse) {
    return this.heightOf(course) / (half ? 2 : 1);
  }

  protected placeTop(item: PlacedCourse) {
    const below = item.half === 'bottom' ? this.placeHeight(item) : 0;
    return this.topOf(item.course.from) + below;
  }

  protected sizeOf(item: PlacedCourse): CourseSize {
    const { lanes } = item;
    const height = this.placeHeight(item);
    if (height < COMPACT_HEIGHT || lanes > 2) return 'tiny';
    return height < FULL_HEIGHT || lanes > 1 ? 'compact' : 'full';
  }

  private isTaken(place: TimetablePlace) {
    const held = this.held();
    return held?.day === place.day && held.from === place.from;
  }
}

/**
 * Course that waits for a place, next to the timetable. It can be pressed, or dragged to a place.
 */
@Component({
  selector: 'button[aeCourseToPlace]',
  template: `
    <span class="ae-toplace__text">
      <span class="ae-ui ae-strong">{{ subject() }}</span>
      @if (teacher()) {
        &ngsp;<span class="ae-small ae-muted">{{ teacher() }}</span>
      }
    </span>
    @if (length()) {
      &ngsp;<span class="ae-small ae-num ae-strong">{{ length() }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    draggable: 'true',
    '[class]': 'classes()',
    '[attr.aria-pressed]': 'held()',
    '(dragstart)': 'start($event)',
  },
})
export class AeCourseToPlace {
  readonly subject = input.required<string>();
  readonly code = input<string>();
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  readonly color = input<number>();
  readonly teacher = input<string>();
  /** Written as it is read, for example "1 h" */
  readonly length = input<string>();
  readonly held = input(false);
  readonly dragged = output<void>();

  protected readonly classes = computed(
    () =>
      `ae-toplace ${subjectClass(this.code() ?? this.subject(), this.color())}`,
  );

  /** Firefox only drags what carries some data */
  protected start({ dataTransfer }: DragEvent) {
    dataTransfer?.setData('text/plain', this.subject());
    this.dragged.emit();
  }
}

/**
 * One day, for a phone.
 */
@Component({
  selector: 'ae-timetable-day',
  imports: [AeCourse],
  template: `
    <ol class="ae-daylist">
      @for (line of lines(); track $index) {
        <li class="ae-dayline">
          <span class="ae-dayline__time">
            <strong>{{ write(line.from) }}</strong>{{ write(line.to) }}
          </span>
          @if (line.course; as course) {
            <button
              aeCourse
              type="button"
              class="ae-course--interactive"
              size="compact"
              [subject]="course.subject"
              [code]="course.code"
              [color]="course.color"
              [room]="course.room"
              [teacher]="course.teacher"
              [variant]="course.variant ?? 'normal'"
              [marks]="course.marks ?? []"
              [week]="course.week"
              (click)="chosen.emit(course)"
            ></button>
          } @else {
            <span class="ae-dayline__break">{{ line.label }}</span>
          }
        </li>
      }
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-control' },
})
export class AeTimetableDay {
  readonly courses = input.required<TimetableCourse[]>();
  readonly breaks = input<TimetableBreak[]>([]);
  readonly chosen = output<TimetableCourse>();

  protected readonly write = formatHour;
  protected readonly lines = computed(() => {
    const courses = this.courses().map((course) => ({
      from: course.from,
      to: course.to,
      label: undefined,
      course,
    }));
    const breaks = this.breaks().map((pause) => ({
      from: pause.from,
      to: pause.to,
      label: pause.label ?? 'Pause',
      course: undefined,
    }));
    const isBreak = (line: { label?: string }) => Number(Boolean(line.label));
    return [...courses, ...breaks].sort(
      (first, second) =>
        first.from - second.from || isBreak(second) - isBreak(first),
    );
  });
}
