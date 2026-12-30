import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import {
  AeIcon,
  COURSE_CHANGES,
  formatHour,
  IconName,
  subjectClass,
} from '@gadia/aether-ui';

import { PLACE_STATES, PlaceState } from './place-state';
import { AePreviewGroup, ItemPreview, ItemStatus } from './preview';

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
 * What this course is worth for the one being placed: they can be exchanged, or it is in the way.
 */
export interface CourseAim {
  state: PlaceState;
  reason: string;
}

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
    <span class="ae-course__subject">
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
      <span class="ae-course__time" [class.ae-sr]="isTimeHidden()">
        {{ start() }} – {{ end() }}
      </span>
    }
    @for (mark of shownMarks(); track mark.label) {
      <span
        class="ae-course__mark"
        [class.ae-course__mark--written]="mark.written"
      >
        <ae-icon size="sm" weight="fill" [name]="mark.icon" />
        &ngsp;<span [class.ae-sr]="!mark.written">{{ mark.label }}</span>
      </span>
    }
    @if (aimed(); as shown) {
      <span class="ae-course__mark">
        <ae-icon size="sm" weight="fill" [name]="shown.icon" />
        &ngsp;<span class="ae-sr">{{ shown.label }}. {{ shown.reason }}</span>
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
  /** Not a course, such as a booked room: it has no colour */
  readonly plain = input(false);
  readonly variant = input<CourseVariant>('normal');
  readonly marks = input<CourseMark[]>([]);
  /** When the course only takes place one week out of two */
  readonly week = input<'A' | 'B'>();
  /** While another course is being placed. It takes the place of the marks */
  readonly aim = input<CourseAim>();

  protected readonly shownMarks = computed(() =>
    this.aim() ? [] : this.marks().map((mark) => MARKS[mark]),
  );
  /** A mark in words takes the line of the hours, which the timetable shows beside */
  protected readonly isTimeHidden = computed(
    () =>
      this.size() !== 'full' || this.shownMarks().some((one) => one.written),
  );
  protected readonly aimed = computed(() => {
    const aim = this.aim();
    return aim && { ...PLACE_STATES[aim.state], reason: aim.reason };
  });
  protected readonly change = computed(() => {
    const variant = this.variant();
    return variant === 'normal' ? null : VARIANTS[variant];
  });
  protected readonly classes = computed(() => {
    const color = this.plain()
      ? 'ae-course--plain'
      : subjectClass(this.code() ?? this.subject(), this.color());
    const aim = this.aim();
    const marks = aim
      ? [` is-aimed is-${aim.state}`]
      : this.marks().map((mark) => ` is-${mark}`);
    if (this.week()) marks.push(' has-week');
    return `ae-course ae-course--${this.size()} ae-course--${this.variant()} ${color}${marks.join('')}`;
  });
}

/**
 * Course placed in a week. Hours are decimal numbers: 8.5 is half past eight.
 */
export interface TimetableCourse {
  /** Given back as it is, to find the course again */
  id?: string;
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
  /** The one that is being placed, or looked at */
  selected?: boolean;
  aim?: CourseAim;
}

/**
 * Where a course being placed could go. With "discouraged", it can but should not. With a conflict,
 * it cannot. Both say why.
 */
export interface TimetablePlace {
  /** Given back as it is, to find the place again */
  id?: string;
  day: number;
  from: number;
  to: number;
  conflict?: string;
  discouraged?: string;
  /** Free room for this place */
  room?: string;
  /** When the course would only take place one week out of two */
  week?: 'A' | 'B';
}

/** One period of the school day */
export interface TimetablePeriod {
  from: number;
  to: number;
}

/** Part of a day without any course */
export interface TimetableClosure extends TimetablePeriod {
  day: number;
  label: string;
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

interface Placed {
  course: TimetablePeriod;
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

const crosses = (first: TimetablePeriod, second: TimetablePeriod) =>
  first.from < second.to && second.from < first.to;

/**
 * A course of the weeks A only leaves room for a place of the weeks B under it.
 */
const isShared = (course: TimetableCourse, place: TimetablePlace) =>
  course.week !== undefined &&
  place.week !== undefined &&
  course.week !== place.week;

function leaveRoom(items: PlacedCourse[], places: TimetablePlace[]) {
  for (const item of items) {
    const { course } = item;
    const isJoined = places.some(
      (place) => crosses(course, place) && isShared(course, place),
    );
    if (isJoined) item.half ??= course.week === 'A' ? 'top' : 'bottom';
  }
  return items;
}

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

const centerOf = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left + width / 2, top + height / 2] as const;
};

/**
 * The nearest element in a direction. Being out of line counts three times more than being far.
 */
export function nearest(
  from: Element,
  others: HTMLElement[],
  [across, down]: readonly [number, number],
) {
  const [x, y] = centerOf(from);
  const found = others
    .filter((other) => other !== from)
    .map((other) => {
      const [otherX, otherY] = centerOf(other);
      const ahead = (otherX - x) * across + (otherY - y) * down;
      const aside = Math.abs(across ? otherY - y : otherX - x);
      return { other, ahead, cost: ahead + 3 * aside };
    })
    .filter(({ ahead }) => ahead > 8)
    .sort((first, second) => first.cost - second.cost);
  return found.at(0)?.other;
}

const AIM_TONES = {
  free: 'success',
  discouraged: 'warning',
  impossible: 'danger',
} as const satisfies Record<PlaceState, string>;

function statusesOf({ aim, marks = [], variant }: TimetableCourse) {
  if (aim) return [{ ...PLACE_STATES[aim.state], tone: AIM_TONES[aim.state] }];
  const found: ItemStatus[] = marks.map((mark) =>
    mark === 'conflict' ? { ...MARKS[mark], tone: 'danger' } : MARKS[mark],
  );
  if (variant && variant !== 'normal') found.push(VARIANTS[variant]);
  return found;
}

/** Everything about a course, that its box may be too small to show */
function previewCourse(course: TimetableCourse): ItemPreview {
  const { subject, from, to, week, room, teacher, aim } = course;
  const hours = `${formatHour(from)} à ${formatHour(to)}`;
  return {
    title: subject,
    lines: [
      { icon: 'clock', text: week ? `${hours}, semaine ${week}` : hours },
      ...(room ? [{ icon: 'map-pin', text: room } as const] : []),
      ...(teacher ? [{ icon: 'user', text: teacher } as const] : []),
      ...(aim?.reason ? [{ icon: 'info', text: aim.reason } as const] : []),
    ],
    statuses: statusesOf(course),
  };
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
  imports: [AeCourse, AeIcon, AePreviewGroup],
  template: `
    <ae-preview-group [content]="previewOf">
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
        @for (period of slots(); track period.from) {
          <span
            class="ae-timetable__hour ae-timetable__hour--slot"
            [style.top.px]="topOf(period.from)"
          >
            <strong>{{ write(period.from) }}</strong>{{ write(period.to) }}
          </span>
        } @empty {
          @for (hour of hours(); track hour) {
            <span class="ae-timetable__hour" [style.top.px]="topOf(hour)">
              {{ write(hour) }}
            </span>
          }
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
          @for (hour of lines(); track hour) {
            <span
              class="ae-timetable__line"
              [style.top.px]="topOf(hour)"
            ></span>
          }
          @for (closure of day.closures; track closure.from) {
            <p
              class="ae-timetable__closed"
              [style.top.px]="topOf(closure.from)"
              [style.height.px]="heightOf(closure)"
            >
              {{ closure.label }}
            </p>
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
              @if (readOnly()) {
                <ae-course
                  [attr.data-preview]="index + '-' + $index"
                  [subject]="item.course.subject"
                  [code]="item.course.code"
                  [color]="item.course.color"
                  [room]="item.course.room"
                  [teacher]="item.course.teacher"
                  [variant]="item.course.variant ?? 'normal'"
                  [marks]="item.course.marks ?? []"
                  [week]="item.course.week"
                  [aim]="item.course.aim"
                  [start]="write(item.course.from)"
                  [end]="write(item.course.to)"
                  [size]="sizeOf(item)"
                />
              } @else {
                <button
                  aeCourse
                  type="button"
                  class="ae-course--interactive"
                  [attr.data-preview]="index + '-' + $index"
                  [subject]="item.course.subject"
                  [code]="item.course.code"
                  [color]="item.course.color"
                  [room]="item.course.room"
                  [teacher]="item.course.teacher"
                  [variant]="item.course.variant ?? 'normal'"
                  [marks]="item.course.marks ?? []"
                  [week]="item.course.week"
                  [aim]="item.course.aim"
                  [class.is-selected]="item.course.selected"
                  [attr.aria-pressed]="item.course.selected"
                  [start]="write(item.course.from)"
                  [end]="write(item.course.to)"
                  [size]="sizeOf(item)"
                  (click)="chosen.emit(item.course)"
                ></button>
              }
            </div>
          }
          @for (place of day.places; track $index) {
            <div
              class="ae-timetable__slot"
              [style.top.px]="placeTop({ course: place, half: halfOf(place) })"
              [style.height.px]="
                placeHeight({ course: place, half: halfOf(place) })
              "
            >
              @if (place.conflict && conflictsOpen()) {
                <button
                  type="button"
                  class="ae-timetable__conflict"
                  [class.is-half]="place.week"
                  (click)="placed.emit(place)"
                >
                  @if (place.week) {
                    <span class="ae-course__week" aria-hidden="true">{{
                      place.week
                    }}</span>
                  }
                  <strong>
                    <ae-icon size="sm" weight="bold" name="prohibit" />{{
                      states.impossible.label
                    }}<span class="ae-sr"
                      >, {{ day.name }}, {{ write(place.from)
                      }}{{ weekOf(place) }}</span
                    >
                  </strong>
                  &ngsp;<span>{{ place.conflict }}</span>
                </button>
              } @else if (place.conflict) {
                <p class="ae-timetable__conflict" [class.is-half]="place.week">
                  @if (place.week) {
                    <span class="ae-course__week" aria-hidden="true">{{
                      place.week
                    }}</span>
                  }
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
                  [class.is-half]="place.week"
                  (click)="placed.emit(place)"
                  (dragover)="$event.preventDefault()"
                  (drop)="$event.preventDefault(); placed.emit(place)"
                >
                  @if (place.week) {
                    <span class="ae-course__week" aria-hidden="true">{{
                      place.week
                    }}</span>
                  }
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
                      >, {{ day.name }}, {{ write(place.from)
                      }}{{ weekOf(place) }}</span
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
    </ae-preview-group>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-timetable',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[style.--tt-days]': 'days().length',
    '(keydown)': 'move($event)',
  },
})
export class AeTimetable {
  readonly label = input.required<string>();
  readonly days = input.required<TimetableDayName[]>();
  readonly courses = input.required<TimetableCourse[]>();
  readonly breaks = input<TimetableBreak[]>([]);
  /** Periods of the school day, to write instead of every hour */
  readonly slots = input<TimetablePeriod[]>([]);
  readonly closures = input<TimetableClosure[]>([]);
  readonly places = input<TimetablePlace[]>([]);
  /** Nothing can be pressed, and the places are not shown */
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** Lets a place in conflict be pressed: the page then asks what to do */
  readonly conflictsOpen = input(false);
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
  /** Escape was pressed: the person gives up placing the course */
  readonly dropped = output<void>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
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
  protected readonly lines = computed(() => {
    const slots = this.slots();
    return slots.length > 0 ? slots.map(({ from }) => from) : this.hours();
  });
  protected readonly columns = computed(() =>
    this.days().map(({ label, date }, index) => {
      const courses = this.courses().filter(({ day }) => day === index);
      const places = this.places().filter(
        (place) =>
          !this.readOnly() &&
          place.day === index &&
          !this.isTaken(place) &&
          !courses.some(
            (course) => crosses(course, place) && !isShared(course, place),
          ),
      );
      return {
        name: `${label} ${date}`.trim(),
        courses: leaveRoom(placeCourses(courses), places),
        places,
        closures: this.closures().filter(({ day }) => day === index),
        held: this.held()?.day === index ? this.held() : undefined,
      };
    }),
  );
  /** None while places are offered: it would cover the next one to press */
  protected readonly previewOf = (position: string) => {
    if (this.places().length > 0) return null;
    const [day, index] = position.split('-').map(Number);
    const item = this.columns().at(day)?.courses.at(index);
    return item ? previewCourse(item.course) : null;
  };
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

  protected halfOf({ week }: TimetablePlace) {
    if (!week) return undefined;
    return week === 'A' ? ('top' as const) : ('bottom' as const);
  }

  protected weekOf({ week }: TimetablePlace) {
    return week ? `, semaine ${week}` : '';
  }

  /** The arrows go from one course or place to the next, as on a map */
  protected move(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      this.dropped.emit();
      return;
    }
    const direction = ARROWS[event.key];
    const focused = document.activeElement;
    if (!direction || !focused) return;
    const buttons = [
      ...this.element.nativeElement.querySelectorAll('button'),
    ] as HTMLElement[];
    if (!buttons.includes(focused as HTMLElement)) return;
    event.preventDefault();
    nearest(focused, buttons, direction)?.focus();
  }

  protected placeHeight({ course, half }: Placed) {
    return this.heightOf(course) / (half ? 2 : 1);
  }

  protected placeTop(item: Placed) {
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
