import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { AeIcon, subjectClass } from '@gadia/aether-ui';

import { AePreviewGroup, ItemPreview } from './preview';
import { AeRoving } from './roving';
import { AeCourse, CourseVariant } from './timetable';

export interface OverviewCourse {
  /** Given back as it is, to find the course again */
  id?: string;
  subject: string;
  code?: string;
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  color?: number;
  room?: string;
  teacher?: string;
  variant?: CourseVariant;
  /** Not a course, such as a booked room: it has no colour, and only its preview */
  plain?: boolean;
  /** Where it starts in its slot, from 0 to 1, when it is not with the first column */
  from?: number;
  /** Where it ends in its slot, from 0 to 1, when it is not with the last column */
  to?: number;
}

/** Fine enough to tell five minutes from ten in a slot of several hours */
const TRACKS = 240;

/**
 * Where a course is in its slot. Two courses that follow each other are side by side, and those at
 * the same time are one under the other.
 */
function tracksOf({ from = 0, to = 1 }: Pick<OverviewCourse, 'from' | 'to'>) {
  const first = Math.min(Math.round(from * TRACKS), TRACKS - 1);
  const last = Math.max(Math.round(to * TRACKS), first + 1);
  return `${first + 1} / ${last + 1}`;
}

/** Courses that share a moment go together: a narrow slot only shows the first of them */
function groupCourses(courses: OverviewCourse[]) {
  const groups: { from: number; to: number; courses: OverviewCourse[] }[] = [];
  const inOrder = [...courses].sort(
    (one, other) => (one.from ?? 0) - (other.from ?? 0),
  );
  for (const course of inOrder) {
    const { from = 0, to = 1 } = course;
    const before = groups.at(-1);
    if (before && from < before.to) {
      before.to = Math.max(before.to, to);
      before.courses.push(course);
    } else groups.push({ from, to, courses: [course] });
  }
  return groups;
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
  imports: [AeCourse, AeIcon, AePreviewGroup],
  hostDirectives: [AeRoving],
  template: `
    <ae-preview-group [content]="previewOf" [hideFor]="chosenId()">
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
                @if (opensRows()) {
                  <button
                    type="button"
                    class="ae-overview__name"
                    (click)="rowChosen.emit(row)"
                  >
                    {{ row.label }}
                  </button>
                } @else {
                  {{ row.label }}
                }
                @if (row.detail) {
                  &ngsp;<span class="ae-small ae-subtle">{{ row.detail }}</span>
                }
              </th>
              @for (slot of row.slots; track $index) {
                <td
                  [attr.colspan]="slot.columns ?? null"
                  [class.is-chosen]="slot.chosen"
                >
                  @if (slot.courses.length) {
                    <div class="ae-overview__line">
                      @for (course of slot.courses; track $index) {
                        @if (readOnly() || course.plain) {
                          <ae-course
                            size="compact"
                            [style.grid-column]="tracksOf(course)"
                            [plain]="course.plain ?? false"
                            [attr.data-preview]="preview() ? course.id : null"
                            [subject]="course.subject"
                            [code]="course.code"
                            [color]="course.color"
                            [room]="course.room"
                            [teacher]="course.teacher"
                            [variant]="course.variant ?? 'normal'"
                          />
                        } @else {
                          <button
                            aeCourse
                            type="button"
                            data-item
                            size="compact"
                            [style.grid-column]="tracksOf(course)"
                            class="ae-course--interactive"
                            [class.is-selected]="
                              course.id && course.id === chosenId()
                            "
                            [attr.aria-expanded]="course.id === chosenId()"
                            [attr.data-preview]="preview() ? course.id : null"
                            [subject]="course.subject"
                            [code]="course.code"
                            [color]="course.color"
                            [room]="course.room"
                            [teacher]="course.teacher"
                            [variant]="course.variant ?? 'normal'"
                            (click)="chosen.emit(course)"
                          ></button>
                        }
                      }
                    </div>
                  } @else {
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
    </ae-preview-group>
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
  /** The course whose detail is open */
  readonly chosenId = input<string | null>(null);
  /** What to read of a course without opening it. The detail has to say it too */
  readonly preview = input<(id: string) => ItemPreview | null>();
  protected readonly previewOf = (id: string) => this.preview()?.(id) ?? null;
  /** The courses are only read: the keyboard does not stop on each of them */
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** The name of a line can be pressed, to open what it names */
  readonly opensRows = input(false, { transform: booleanAttribute });
  readonly rowChosen = output<OverviewRow>();
  protected readonly tracksOf = tracksOf;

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

/** "10 h 05" on two lines: the columns of a week are narrow */
const allowTwoLines = (hour: string) => hour.replace(/\u00a0(?=\d+$)/, ' ');

const describeCourse = ({ subject, room, teacher, variant }: OverviewCourse) =>
  [subject, room, teacher, variant === 'cancelled' ? 'annulé' : undefined]
    .filter(Boolean)
    .join(', ');

/**
 * The same lines for a whole week. A course only has its code: its text says everything else.
 */
@Component({
  selector: 'ae-overview-week',
  imports: [AeCourse, AePreviewGroup, NgTemplateOutlet],
  hostDirectives: [AeRoving],
  template: `
    <ae-preview-group [content]="previewOf" [hideFor]="chosenId()">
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
              <th scope="row">
                @if (opensRows()) {
                  <button
                    type="button"
                    class="ae-overview__name"
                    [attr.title]="row.label"
                    (click)="rowChosen.emit(row)"
                  >
                    {{ row.label }}
                  </button>
                } @else {
                  {{ row.label }}
                }
              </th>
              @for (slot of row.slots; track $index) {
                <td
                  [attr.colspan]="slot.columns ?? null"
                  [class.ae-overview__firsthour]="slot.isFirst"
                >
                  @if (slot.groups.length) {
                    <div class="ae-overview__line">
                      @for (group of slot.groups; track group.key) {
                        @let course = group.courses[0];
                        @if (
                          pressable() &&
                          !course.plain &&
                          group.courses.length === 1
                        ) {
                          <button
                            type="button"
                            data-item
                            class="ae-overview__cell ae-overview__cell--open"
                            [class.is-selected]="course.id === chosenId()"
                            [style.grid-column]="tracksOf(group)"
                            [attr.aria-expanded]="course.id === chosenId()"
                            [attr.data-preview]="preview() ? course.id : null"
                            (click)="chosen.emit(course)"
                          >
                            <ng-container
                              [ngTemplateOutlet]="cell"
                              [ngTemplateOutletContext]="{
                                $implicit: group,
                                course,
                              }"
                            />
                          </button>
                        } @else {
                          <span
                            class="ae-overview__cell"
                            [style.grid-column]="tracksOf(group)"
                            [attr.title]="preview() ? null : group.title"
                            [attr.data-preview]="
                              preview()
                                ? group.courses.length > 1
                                  ? group.key
                                  : course.id
                                : null
                            "
                          >
                            <ng-container
                              [ngTemplateOutlet]="cell"
                              [ngTemplateOutletContext]="{
                                $implicit: group,
                                course,
                              }"
                            />
                          </span>
                        }
                      }
                    </div>
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </ae-preview-group>
    <ng-template #cell let-slot let-course="course">
      <ae-course
        size="tiny"
        aria-hidden="true"
        [plain]="course.plain ?? false"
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
    </ng-template>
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
  /** A course opens its detail, when it is alone in its slot */
  readonly pressable = input(false, { transform: booleanAttribute });
  readonly chosen = output<OverviewCourse>();
  /** The course whose detail is open */
  readonly chosenId = input<string | null>(null);
  /** What to read of a course without opening it. The detail has to say it too */
  readonly preview = input<(id: string) => ItemPreview | null>();
  protected readonly previewOf = (id: string) =>
    this.crowded().get(id) ?? this.preview()?.(id) ?? null;
  /** The name of a line can be pressed, to open what it names */
  readonly opensRows = input(false, { transform: booleanAttribute });
  readonly rowChosen = output<OverviewRow>();

  protected readonly tracksOf = tracksOf;

  protected readonly hours = computed(() =>
    this.days().flatMap(({ hours }) =>
      hours.map((hour, index) => ({
        label: allowTwoLines(hour),
        isFirst: index === 0,
      })),
    ),
  );
  protected readonly shown = computed(() =>
    this.rows().map((row) => {
      let next = 0;
      const slots = row.slots.map((slot, index) => {
        const isFirst = this.hours()[next]?.isFirst ?? false;
        next += slot.columns ?? 1;
        return {
          ...slot,
          isFirst,
          groups: groupCourses(slot.courses).map((group, place) => ({
            ...group,
            key: `${row.id} ${index} ${place}`,
            title: group.courses.map(describeCourse).join('. '),
          })),
        };
      });
      return { ...row, slots };
    }),
  );
  /** A place with several courses only has room for the code of the first one */
  private readonly crowded = computed(
    () =>
      new Map<string, ItemPreview>(
        this.shown().flatMap(({ slots }) =>
          slots
            .flatMap(({ groups }) => groups)
            .filter(({ courses }) => courses.length > 1)
            .map(({ key, courses }) => [
              key,
              {
                title: `${courses.length} cours`,
                lines: courses.map((course) => ({
                  icon: 'book-open' as const,
                  text: describeCourse(course),
                })),
              },
            ]),
        ),
      ),
  );
}

/**
 * A day of the whole school, to print: small, so that forty lines stay on few sheets. Each lesson has
 * the colour of its subject.
 */
@Component({
  selector: 'ae-overview-sheet',
  template: `
    <table class="ae-oversheet">
      <caption class="ae-sr">
        {{ label() }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ rowLabel() }}</th>
          @for (hour of hours(); track $index) {
            <th scope="col">{{ hour }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row.id) {
          <tr>
            <th scope="row">{{ row.label }}</th>
            @for (slot of row.slots; track $index) {
              <td [attr.colspan]="slot.columns ?? null">
                <div class="ae-overview__line">
                  @for (course of slot.courses; track $index) {
                    <p
                      [style.grid-column]="tracksOf(course)"
                      [class]="'ae-oversheet__lesson ' + colorOf(course)"
                      [class.is-cancelled]="course.variant === 'cancelled'"
                    >
                      @if (course.variant === 'cancelled') {
                        <s>{{ course.subject }}</s> <strong> ANNULÉ</strong>
                      } @else {
                        <strong>{{ course.subject }}</strong><br />{{
                          placeOf(course)
                        }}
                        @if (course.variant === 'substitute') {
                          <strong>(R)</strong>
                        }
                      }
                    </p>
                  }
                </div>
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
    <p class="ae-caption">
      <strong>(R)</strong> : remplacement. Un cours annulé est barré et porte le
      mot ANNULÉ.
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeOverviewSheet {
  readonly label = input.required<string>();
  /** What a line is: "Classe", "Professeur" or "Salle" */
  readonly rowLabel = input.required<string>();
  /** Written as they are read, for example "8 h 05" */
  readonly hours = input.required<string[]>();
  readonly rows = input.required<OverviewRow[]>();

  protected readonly tracksOf = tracksOf;
  protected readonly colorOf = ({
    code,
    subject,
    color,
    plain,
  }: OverviewCourse) => (plain ? '' : subjectClass(code ?? subject, color));
  protected readonly placeOf = ({ room, teacher }: OverviewCourse) =>
    [room, teacher].filter(Boolean).join(' · ');
}

/**
 * Sheet to print. Each subject keeps its colour, softer than on the screen. Everything is written too:
 * nothing is lost in black and white.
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
  host: {
    class: 'ae-printsheet',
    'data-theme': 'light',
    '[class.ae-printsheet--landscape]': 'landscape()',
  },
})
export class AePrintSheet {
  readonly heading = input.required<string>();
  readonly level = input(2);
  readonly subtitle = input<string>();
  /** For example "9 mars 2027 à 9 h 58" */
  readonly printedOn = input.required<string>();
  /** The paper is turned on its side */
  readonly landscape = input(false, { transform: booleanAttribute });
}
