import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  AeIcon,
  COURSE_CHANGES,
  CourseChange,
  IconName,
  subjectClass,
} from '@gadia/aether-ui';

import { flowChanges } from './flow';

const SHORT_TEXT = 140;

/** Characters that the column of the classes has room for */
const SHORT_NAME = 6;

/** Letters of a name of room: most are like "B204", and few are longer than "Laboratoire 2" */
const ROOM_LETTERS = { least: 4, most: 14 };

const TAG_ICONS: Record<CourseChange, IconName> = {
  added: 'plus',
  cancelled: 'prohibit',
  moved: 'clock-clockwise',
  room: 'door',
  substitute: 'user-switch',
};

/**
 * What happens to a lesson, on a screen: a word, an icon and a colour. Only "Annulé" is solid.
 */
@Component({
  selector: 'ae-change-tag',
  imports: [AeIcon],
  template: `<ae-icon weight="bold" [name]="icon()" />{{ written() }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'ae-screentag ae-screentag--' + change()" },
})
export class AeChangeTag {
  readonly change = input.required<CourseChange>();
  /** More than the word alone, for example "Déplacé à 16 h" */
  readonly text = input<string>();

  protected readonly icon = computed(() => TAG_ICONS[this.change()]);
  protected readonly written = computed(
    () => this.text() ?? COURSE_CHANGES[this.change()].label,
  );
}

/**
 * Change of the day, on a screen. It never says why. Seven fit on a panel. The name of a group can be
 * long: it is then above the subject, and has its width.
 */
@Component({
  selector: 'ae-change-row',
  imports: [AeChangeTag],
  template: `
    <strong class="ae-screenchange__time">{{ time() }}</strong>
    <strong class="ae-screenchange__class">{{ classroom() }}</strong>
    <span class="ae-screenchange__subject">
      <span>{{ subject() }}</span>
      @if (fresh()) {
        &ngsp;<strong class="ae-screenchange__fresh">Nouveau</strong>
      }
    </span>
    <strong class="ae-screenchange__room">{{ room() }}</strong>
    @for (tag of tags(); track tag.key) {
      <ae-change-tag [change]="tag.change" [text]="tag.text" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screenchange',
    '[class.is-cancelled]': "change() === 'cancelled'",
    '[class.is-fresh]': 'fresh()',
    '[class.is-long]': 'classroom().length > longest',
  },
})
export class AeChangeRow {
  readonly time = input.required<string>();
  readonly classroom = input.required<string>();
  readonly subject = input.required<string>();
  readonly change = input.required<CourseChange>();
  /** Where the lesson takes place now. Without one when it is cancelled */
  readonly room = input<string>();
  /** Has just arrived: for ten minutes, for example */
  readonly fresh = input(false, { transform: booleanAttribute });
  /** More than the word alone, for example "Déplacé à 16 h" */
  readonly text = input<string>();

  protected readonly longest = SHORT_NAME;

  /** Always one. A list, so that another change is a new tag, which comes in */
  protected readonly tags = computed(() => {
    const change = this.change();
    const text = this.text();
    return [{ key: `${change} ${text}`, change, text }];
  });
}

export interface BoardLesson {
  /** Class or group. A group whose name says too much is only "Groupe" */
  classroom: string;
  subject: string;
  code?: string;
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  color?: number;
  cancelled?: boolean;
  /** Not a lesson: the room is booked, or closed. It has no colour */
  plain?: boolean;
  /** Name of the substitute */
  substitute?: string;
  /** When it is not at the hour of its column: "Jusqu'à 10 h 30", or its start among several */
  time?: string;
}

export interface BoardRoom {
  room: string;
  /** One for each hour, or two that follow each other in it. A null is a free room */
  lessons: (BoardLesson | BoardLesson[] | null)[];
}

/**
 * Rooms of a floor, for the next two or three hours. It is a panel by itself: the hours are its
 * title. The column of the rooms is as wide as the longest name, and a lesson can take two lines.
 */
@Component({
  selector: 'ae-room-board',
  imports: [AeIcon],
  template: `
    <table [attr.aria-label]="label()">
      <thead>
        <tr>
          <th scope="col">Salle</th>
          @for (hour of hours(); track $index) {
            <th scope="col">{{ hour }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (line of shown(); track line.room) {
          <tr>
            <th scope="row">{{ line.room }}</th>
            @for (cell of line.cells; track cell.key) {
              @if (cell.lessons.length) {
                <td [class.is-shared]="cell.lessons.length > 1">
                  @for (lesson of cell.lessons; track $index) {
                    <div
                      [class]="'ae-screenboard__item ' + lesson.color"
                      [class.is-cancelled]="lesson.cancelled"
                    >
                      @if (cell.lessons.length > 1) {
                        <span class="ae-screenboard__lesson">
                          @if (lesson.time) {
                            <span class="ae-screenboard__time">{{
                              lesson.time
                            }}</span>
                            &ngsp;
                          }
                          <strong>{{ lesson.classroom }}</strong>
                          {{ lesson.cancelled ? 'Annulé' : lesson.subject }}
                        </span>
                      } @else {
                        <span class="ae-screenboard__lesson">
                          @if (lesson.time && lesson.substitute) {
                            <span class="ae-screenboard__time">{{
                              lesson.time
                            }}</span>
                            &ngsp;
                          }
                          <strong>{{ lesson.classroom }}</strong>
                          {{ lesson.subject }}
                        </span>
                        @if (
                          lesson.cancelled || lesson.time || lesson.substitute
                        ) {
                          <strong class="ae-screenboard__note">
                            @if (lesson.cancelled) {
                              <ae-icon weight="bold" name="prohibit" />Annulé
                            } @else {
                              @if (lesson.substitute) {
                                <ae-icon weight="bold" name="user-switch" />Avec
                                {{ lesson.substitute }}
                              } @else {
                                <ae-icon weight="bold" name="clock" />{{
                                  lesson.time
                                }}
                              }
                            }
                          </strong>
                        }
                      }
                    </div>
                  }
                </td>
              } @else {
                <td class="is-free">Libre</td>
              }
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screenpanel ae-screenboard',
    '[style.--room-letters]': 'letters()',
  },
})
export class AeRoomBoard {
  readonly label = input('Cours par salle');
  readonly hours = input.required<string[]>();
  readonly rooms = input.required<BoardRoom[]>();

  protected readonly letters = computed(() => {
    const { least, most } = ROOM_LETTERS;
    const longest = Math.max(...this.rooms().map(({ room }) => room.length));
    return Math.min(Math.max(longest, least), most);
  });

  /** Another lesson at the same hour is a new cell, which comes in */
  protected readonly shown = computed(() =>
    this.rooms().map(({ room, lessons }) => ({
      room,
      cells: lessons.map((found, hour) => ({
        key: `${hour} ${JSON.stringify(found)}`,
        lessons: [found ?? []].flat().map((lesson) => ({
          ...lesson,
          color: lesson.plain
            ? ''
            : subjectClass(lesson.code ?? lesson.subject, lesson.color),
        })),
      })),
    })),
  );

  constructor() {
    flowChanges();
  }
}

export interface FreeRoomGroup {
  /** Building or floor. Not needed when the panel already has this title */
  label?: string;
  rooms: { room: string; until: string }[];
}

/**
 * Rooms where pupils may work. Only give those that the school opens to them. They share the height
 * of the panel, up to twice their usual one.
 */
@Component({
  selector: 'ae-free-room-list',
  template: `
    @for (group of groups(); track $index) {
      @if (group.label) {
        <h3>{{ group.label }}</h3>
      }
      <ul [style.--rooms]="group.rooms.length">
        @for (place of group.rooms; track place.room) {
          <li>
            <strong>{{ place.room }}</strong>
            &ngsp;<span
              >{{ large() ? 'Libre jusqu’à' : 'jusqu’à' }}
              {{ place.until }}</span
            >
          </li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenfree', '[class.ae-screenfree--large]': 'large()' },
})
export class AeFreeRoomList {
  readonly groups = input.required<FreeRoomGroup[]>();
  /** For three rooms at most, with one panel for each building */
  readonly large = input(false, { transform: booleanAttribute });
}

/**
 * Next holiday or end of a term, and in how many days. Four on a panel at most.
 */
@Component({
  selector: 'ae-countdown-date',
  template: `
    <strong class="ae-screendate__day">{{ date() }}</strong>
    <span class="ae-screendate__name">
      <strong>{{ name() }}</strong>
      @if (detail()) {
        &ngsp;<span>{{ detail() }}</span>
      }
    </span>
    <strong class="ae-screendate__left">{{ left() }}</strong>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screendate' },
})
export class AeCountdownDate {
  readonly date = input.required<string>();
  readonly name = input.required<string>();
  /** For example "Reprise lundi 19 avril" */
  readonly detail = input<string>();
  readonly days = input.required<number>();

  protected readonly left = computed(() => {
    const days = this.days();
    if (days <= 0) return 'aujourd’hui';
    return days === 1 ? 'demain' : `dans ${days}\u00a0jours`;
  });
}

/**
 * Message of the school or, with "quiet", an absent teacher and their hours. An absence never has
 * its reason.
 */
@Component({
  selector: 'ae-display-message',
  template: `
    <strong>{{ heading() }}</strong>
    <p>{{ text() }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenmessage', '[class.is-quiet]': 'quiet()' },
})
export class AeDisplayMessage {
  readonly heading = input.required<string>();
  readonly text = input.required<string>();
  readonly quiet = input(false, { transform: booleanAttribute });
}

/**
 * Message alone on a page, that comes after the other pages of the screen.
 */
@Component({
  selector: 'ae-message-page',
  imports: [AeIcon],
  template: `
    <ae-icon weight="fill" name="megaphone" />
    <div class="ae-screennotice__text">
      <h2>{{ heading() }}</h2>
      <p [class.is-long]="long()">{{ text() }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenpanel ae-screennotice' },
})
export class AeMessagePage {
  readonly heading = input.required<string>();
  readonly text = input.required<string>();

  protected readonly long = computed(() => this.text().length > SHORT_TEXT);
}
