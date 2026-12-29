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
      subjectClass(this.code() ?? this.subject(), this.color()),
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
  /** For example "Jeudi 11 mars, 10 h 05" */
  when: string;
  subject: string;
  change: CourseChange;
  /** The change in full, for example "Salle changée : A112" */
  text: string;
}

/**
 * Changes to come, folded above the timetable. It never says why.
 */
@Component({
  selector: 'ae-change-list',
  imports: [AeIcon],
  template: `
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
    <ul class="ae-changes__list" [id]="id" [hidden]="!open()">
      @for (item of shown(); track item.source.id) {
        <li>
          <button
            type="button"
            class="ae-changes__one"
            (click)="chosen.emit(item.source)"
          >
            <span class="ae-changes__text">
              <span class="ae-small ae-muted ae-num">{{
                item.source.when
              }}</span>
              &ngsp;<span class="ae-ui">{{ item.source.subject }}</span>
              &ngsp;<span class="ae-changes__what">
                <ae-icon size="sm" weight="bold" [name]="item.icon" />{{
                  item.source.text
                }}
              </span>
            </span>
            <ae-icon size="sm" name="caret-right" />
          </button>
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-changes' },
})
export class AeChangeList {
  readonly changes = input.required<LessonChange[]>();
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
      icon: COURSE_CHANGES[source.change].icon,
    })),
  );
}
