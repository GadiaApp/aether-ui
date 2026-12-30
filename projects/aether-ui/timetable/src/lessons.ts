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
import {
  AeBadge,
  AeIcon,
  COURSE_CHANGES,
  CourseChange,
  formatHour,
  ɵnextId as nextId,
  plural,
  subjectClass,
} from '@gadia/aether-ui';

/**
 * One lesson of a day, on a phone. The hour and the room stand out: this is what is looked for in a
 * corridor. The lesson of now has a frame, drawn above the bar of its subject.
 */
@Component({
  selector: 'ae-lesson-row',
  imports: [AeIcon, NgTemplateOutlet],
  template: `
    <span class="ae-lesson__time">
      <strong>{{ write(from()) }}</strong>
      &ngsp;<span class="ae-small ae-muted"
        ><span class="ae-sr">à </span>{{ write(to()) }}</span
      >
    </span>
    &ngsp;
    @if (pressable()) {
      <button
        type="button"
        [class]="classes() + ' ae-course--interactive'"
        [class.is-selected]="chosen()"
        [attr.aria-expanded]="chosen()"
        (click)="pressed.emit()"
      >
        <ng-container [ngTemplateOutlet]="inside" />
        @if (chosen()) {
          <span class="ae-course__ring"></span>
        }
      </button>
    } @else {
      <div [class]="classes()">
        <ng-container [ngTemplateOutlet]="inside" />
      </div>
    }
    <ng-template #inside>
      @if (moment() === 'now') {
        <span class="ae-lesson__strip ae-lesson__strip--now">
          <ae-icon size="sm" weight="fill" name="clock" />En ce moment, jusqu’à
          {{ write(to()) }}
        </span>
      } @else if (moment() === 'next') {
        <span class="ae-lesson__strip">
          <ae-icon size="sm" weight="fill" name="arrow-circle-right" />Prochain
          cours{{ startsIn() ? ', dans ' + startsIn() : '' }}
        </span>
      }
      <span class="ae-lesson__main">
        <span class="ae-lesson__what">
          <strong class="ae-lesson__subject">{{ subject() }}</strong>
          @if (teacher()) {
            &ngsp;<span class="ae-small ae-muted">{{ teacher() }}</span>
          }
        </span>
        @if (room(); as name) {
          &ngsp;<strong
            class="ae-lesson__room"
            [class.ae-lesson__room--long]="name.length > 5"
            ><span class="ae-sr">Salle </span>{{ name }}</strong
          >
        }
      </span>
      @if (shownChange(); as shown) {
        &ngsp;<span class="ae-lesson__change">
          <ae-icon size="sm" weight="bold" [name]="shown.icon" />{{
            shown.text
          }}
        </span>
      }
      @if (note()) {
        &ngsp;<span class="ae-lesson__note">
          <ae-icon size="sm" name="note-pencil" /><span
            ><span class="ae-sr">Mot : </span>{{ note() }}</span
          >
        </span>
      }
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-lesson',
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
  readonly moment = input<'now' | 'next'>();
  /** Before the next lesson, for example "15 minutes" */
  readonly startsIn = input<string>();
  readonly change = input<CourseChange>();
  /** The change in full, for example "Remplacé par Hélène Faure" */
  readonly changeText = input<string>();
  /** What to know or to bring, for example "Apporter la blouse" */
  readonly note = input<string>();
  /** Not a lesson, such as a booked room: it has no colour */
  readonly plain = input(false, { transform: booleanAttribute });
  /** The lesson opens its detail */
  readonly pressable = input(false, { transform: booleanAttribute });
  readonly chosen = input(false);
  readonly pressed = output<void>();

  protected readonly write = formatHour;
  protected readonly shownChange = computed(() => {
    const change = this.change();
    if (!change) return null;
    const { icon, label } = COURSE_CHANGES[change];
    return { icon, text: this.changeText() ?? label };
  });
  protected readonly classes = computed(() =>
    [
      'ae-course ae-lesson__card',
      this.plain()
        ? 'ae-course--plain'
        : subjectClass(this.code() ?? this.subject(), this.color()),
      this.moment() ? `is-${this.moment()}` : '',
      this.change() === 'cancelled' ? 'ae-course--cancelled' : '',
    ].join(' '),
  );
}

/**
 * Time without a lesson, between two others.
 */
@Component({
  selector: 'ae-lesson-pause',
  imports: [AeIcon],
  template: `
    <span class="ae-num">{{ write(from()) }}</span>
    <span class="ae-row">
      <ae-icon size="sm" [name]="meal() ? 'fork-knife' : 'clock'" />{{
        meal() ? 'Repas' : 'Pas de cours'
      }}, jusqu’à {{ write(to()) }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-lesson ae-lesson--pause' },
})
export class AeLessonPause {
  readonly from = input.required<number>();
  readonly to = input.required<number>();
  readonly meal = input(false, { transform: booleanAttribute });

  protected readonly write = formatHour;
}

export interface LessonChange {
  id: string;
  /** "Jeudi 11 mars", read aloud in place of the small calendar */
  day: string;
  /** On the small calendar, for example "Jeu", "11" and "mars" */
  weekday: string;
  date: string;
  month: string;
  /** For example "10 h 05" */
  hour: string;
  subject: string;
  code?: string;
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  color?: number;
  /** All of them, the most important first, for example "Salle changée : A112" */
  changes: { kind: CourseChange; text: string }[];
}

/**
 * Lessons that will not be as usual, one card each: the day as on a calendar, the colour of the
 * subject, and a mark for each change. It never says why. On a phone, it can be folded under its
 * count.
 */
@Component({
  selector: 'ae-change-list',
  imports: [AeBadge, AeIcon],
  template: `
    @if (foldable()) {
      <button
        type="button"
        class="ae-changes__head"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="id"
        (click)="open.set(!open())"
      >
        <span class="ae-changes__mark"
          ><ae-icon weight="fill" name="calendar-check"
        /></span>
        <span class="ae-changes__text">
          <span class="ae-ui ae-strong">{{ title() }}</span>
          &ngsp;<span class="ae-small ae-muted">{{ period() }}</span>
        </span>
        <ae-icon [name]="open() ? 'caret-up' : 'caret-down'" />
      </button>
    }
    <ul class="ae-changes__list" [id]="id" [hidden]="foldable() && !open()">
      @for (item of shown(); track item.source.id) {
        <li>
          <button
            type="button"
            [class]="'ae-changes__one ' + item.color"
            [class.is-cancelled]="item.isCancelled"
            (click)="chosen.emit(item.source)"
          >
            <span class="ae-sr">{{ item.source.day }}, </span>
            <span class="ae-changes__day" aria-hidden="true">
              <span>{{ item.source.weekday }}</span>
              <strong>{{ item.source.date }}</strong>
              <span>{{ item.source.month }}</span>
            </span>
            &ngsp;<span class="ae-changes__text">
              <span class="ae-changes__what">
                <strong class="ae-changes__subject">{{
                  item.source.subject
                }}</strong>
                &ngsp;<span class="ae-small ae-muted ae-num">{{
                  item.source.hour
                }}</span>
              </span>
              <span class="ae-changes__marks">
                @for (mark of item.marks; track mark.text) {
                  &ngsp;<ae-badge [tone]="mark.tone" [icon]="mark.icon">{{
                    mark.text
                  }}</ae-badge>
                }
              </span>
            </span>
            <ae-icon size="sm" name="caret-right" />
          </button>
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-changes', '[class.ae-changes--folded]': 'foldable()' },
})
export class AeChangeList {
  readonly changes = input.required<LessonChange[]>();
  /** Under its count, for a phone. Otherwise the page gives the title */
  readonly foldable = input(false, { transform: booleanAttribute });
  readonly period = input('Dans les 7 prochains jours');
  readonly open = model(false);
  readonly chosen = output<LessonChange>();

  protected readonly id = nextId('ae-changes');
  protected readonly title = computed(() => {
    const count = this.changes().length;
    return count === 0 ? 'Aucun changement' : plural(count, 'changement');
  });
  protected readonly shown = computed(() =>
    this.changes().map((source) => ({
      source,
      color: subjectClass(source.code ?? source.subject, source.color),
      isCancelled: source.changes.some(({ kind }) => kind === 'cancelled'),
      marks: source.changes.map(({ kind, text }) => ({
        ...COURSE_CHANGES[kind],
        text,
      })),
    })),
  );
}
