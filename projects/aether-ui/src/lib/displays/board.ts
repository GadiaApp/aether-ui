import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { COURSE_CHANGES, CourseChange } from '../patterns/course-change';

/**
 * What happens to a lesson, on a screen. Only "Annulé" has a solid background.
 */
@Component({
  selector: 'ae-change-tag',
  imports: [AeIcon],
  template: `<ae-icon weight="bold" [name]="shown().icon" />{{
      shown().label
    }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screentag',
    '[class.ae-screentag--solid]': "change() === 'cancelled'",
  },
})
export class AeChangeTag {
  readonly change = input.required<CourseChange>();
  protected readonly shown = computed(() => COURSE_CHANGES[this.change()]);
}

/**
 * Change of the day, on a screen. It never says why.
 */
@Component({
  selector: 'ae-change-row',
  imports: [AeChangeTag],
  template: `
    <span class="ae-screenrow__lead">{{ time() }}</span>
    <span class="ae-screenrow__main">
      <span class="ae-screenrow__title"
        >{{ classroom() }} · {{ subject() }}</span
      >
      @if (room()) {
        &ngsp;<span class="ae-screenrow__detail">
          {{ room() }}
          @if (formerRoom()) {
            au lieu de {{ formerRoom() }}
          }
        </span>
      }
    </span>
    <ae-change-tag [change]="change()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenrow' },
})
export class AeChangeRow {
  readonly time = input.required<string>();
  readonly classroom = input.required<string>();
  readonly subject = input.required<string>();
  readonly change = input.required<CourseChange>();
  readonly room = input<string>();
  readonly formerRoom = input<string>();
}

export interface BoardLesson {
  time: string;
  /** Class or group. A group whose name says too much is only "Groupe" */
  classroom: string;
  subject: string;
  change?: CourseChange;
}

export interface BoardRoom {
  room: string;
  /** Without it, the room is free */
  now?: BoardLesson;
  next: BoardLesson[];
}

/**
 * Rooms of a floor: the lesson of now, then the next ones.
 */
@Component({
  selector: 'ae-room-board',
  imports: [AeChangeTag],
  template: `
    @for (place of rooms(); track place.room) {
      <section class="ae-screenroom">
        <h3 class="ae-screenroom__name">{{ place.room }}</h3>
        &ngsp;
        <div class="ae-screenrow__main">
          @if (place.now; as lesson) {
            <span class="ae-screenrow__title">
              @if (lesson.change === 'cancelled') {
                Pas de cours
              } @else {
                {{ lesson.classroom }} · {{ lesson.subject }}
              }
            </span>
          } @else {
            <span class="ae-screenrow__title">Libre</span>
          }
          @for (lesson of place.next; track $index) {
            <span class="ae-screenroom__next">
              <span class="ae-screenrow__detail"
                >{{ lesson.time }} · {{ lesson.classroom }} ·
                {{ lesson.subject }}</span
              >
              @if (lesson.change; as change) {
                <ae-change-tag [change]="change" />
              }
            </span>
          }
        </div>
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenlist' },
})
export class AeRoomBoard {
  readonly rooms = input.required<BoardRoom[]>();
}

export interface FreeRoomGroup {
  /** Building or floor */
  label: string;
  rooms: { room: string; until: string }[];
}

/**
 * Rooms where pupils may work. Only give those that the school opens to them.
 */
@Component({
  selector: 'ae-free-room-list',
  template: `
    @for (group of groups(); track group.label) {
      <section>
        <h3 class="ae-screenfree__label">{{ group.label }}</h3>
        <ul class="ae-screenfree__rooms">
          @for (place of group.rooms; track place.room) {
            <li>
              <span class="ae-screenrow__lead">{{ place.room }}</span>
              &ngsp;<span class="ae-screenrow__detail"
                >jusqu’à {{ place.until }}</span
              >
            </li>
          }
        </ul>
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenlist' },
})
export class AeFreeRoomList {
  readonly groups = input.required<FreeRoomGroup[]>();
}

/**
 * Next holiday or end of a term, and in how many days. Four on a panel at most.
 */
@Component({
  selector: 'ae-countdown-date',
  template: `
    <span class="ae-screenrow__main">
      <span class="ae-screenrow__title">{{ name() }}</span>
      &ngsp;<span class="ae-screenrow__detail">{{ date() }}</span>
    </span>
    <span class="ae-screenrow__lead">{{ left() }}</span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenrow' },
})
export class AeCountdownDate {
  readonly name = input.required<string>();
  readonly date = input.required<string>();
  readonly days = input.required<number>();

  protected readonly left = computed(() => {
    const days = this.days();
    if (days <= 0) return 'aujourd’hui';
    return days === 1 ? 'demain' : `dans ${days} jours`;
  });
}

/**
 * Message of the school, as plain text.
 */
@Component({
  selector: 'ae-display-message',
  template: `{{ text() }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenmessage' },
})
export class AeDisplayMessage {
  readonly text = input.required<string>();
}
