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

/** What happens in a room now. An absence never has its reason */
export type DoorState =
  | {
      kind: 'lesson';
      classroom: string;
      subject: string;
      code?: string;
      /** Number of the colour, from 1 to 14, when the school has chosen one */
      color?: number;
      from: string;
      to: string;
      /** Name of the substitute */
      substitute?: string;
    }
  /** "until" is the hour of the next lesson. Without one, the room is free until the evening */
  | { kind: 'free'; until?: string }
  /** "lesson" says which one, for example "2de B, Français, 10 h 05" */
  | { kind: 'moved'; lesson: string; room: string }
  /** For something else than a lesson. Nothing says what: everybody can read it */
  | { kind: 'booked'; until: string }
  | { kind: 'closed'; detail: string }
  /** Each line of "detail" stays a line */
  | { kind: 'over'; detail?: string };

export interface DoorLesson {
  time: string;
  classroom: string;
  subject: string;
  change?: CourseChange;
  /** Where the lesson takes place, when it is no longer here */
  room?: string;
}

const LINES = 6;
const SHORT_ROOM = 4;

function noteOf({ change, room }: DoorLesson) {
  if (room) return { icon: 'arrow-right' as IconName, text: `En ${room}` };
  if (!change) return null;
  const { icon, label } = COURSE_CHANGES[change];
  return { icon: icon as IconName, text: label };
}

/**
 * Small screen at the door of a room, read from one metre: its texts can be smaller than those of a
 * hall. --door-unit is one pixel of a 800 × 1280 screen, or of a 1280 × 800 one.
 */
@Component({
  selector: 'ae-door-screen',
  imports: [AeIcon],
  template: `
    <div class="ae-door__inner">
      <h1 [class.is-long]="long()">{{ room() }}</h1>
      <div class="ae-door__clock">
        <strong>{{ time() }}</strong>&ngsp;<span>{{ date() }}</span>
        @if (staleSince()) {
          &ngsp;<strong class="ae-door__stale"
            ><ae-icon weight="bold" name="cloud-slash" />Mis à jour à
            {{ staleSince() }}</strong
          >
        }
      </div>
      @for (item of shown(); track item.key) {
        @let now = item.state;
        <div [class]="'ae-door__now ae-door__now--' + now.kind + ' ' + color()">
          @switch (now.kind) {
            @case ('lesson') {
              <span class="ae-door__label">En ce moment</span>
              &ngsp;<strong class="ae-door__title">{{ now.classroom }}</strong>
              &ngsp;<span class="ae-door__subject">{{ now.subject }}</span>
              &ngsp;<span class="ae-door__hours"
                >De {{ now.from }} à {{ now.to }}</span
              >
              @if (now.substitute) {
                &ngsp;<strong class="ae-door__substitute"
                  ><ae-icon weight="bold" name="user-switch" />Avec
                  {{ now.substitute }}</strong
                >
              }
            }
            @case ('free') {
              <strong class="ae-door__title"
                ><ae-icon weight="bold" name="door-open" />Libre</strong
              >
              &ngsp;<span>jusqu’à {{ now.until ?? 'ce soir' }}</span>
            }
            @case ('moved') {
              <strong>{{ now.lesson }}</strong>
              &ngsp;<strong class="ae-door__title"
                >Ce cours a lieu en {{ now.room
                }}<ae-icon weight="bold" name="arrow-right"
              /></strong>
            }
            @case ('booked') {
              <strong class="ae-door__title"
                ><ae-icon weight="bold" name="calendar-check" />Réservée</strong
              >
              &ngsp;<span>jusqu’à {{ now.until }}</span>
            }
            @case ('closed') {
              <strong class="ae-door__title"
                ><ae-icon weight="bold" name="lock" />Salle fermée</strong
              >
              &ngsp;<span>{{ now.detail }}</span>
            }
            @case ('over') {
              <strong class="ae-door__title">Plus de cours aujourd’hui</strong>
              @if (now.detail) {
                &ngsp;<span class="ae-door__lines">{{ now.detail }}</span>
              }
            }
          }
        </div>
      }
      @if (next(); as lesson) {
        <p class="ae-door__next">
          <span class="ae-door__label">Ensuite</span>
          &ngsp;<strong>{{ lesson.time }}</strong> &ngsp;<span
            ><strong>{{ lesson.classroom }}</strong> {{ lesson.subject }}</span
          >
        </p>
      }
      @if (lines().length) {
        <div class="ae-door__rest">
          <h2>Reste de la journée</h2>
          <ol>
            @for (lesson of lines(); track lesson.key) {
              <li [class.is-cancelled]="lesson.change === 'cancelled'">
                <strong class="ae-door__time">{{ lesson.time }}</strong>
                &ngsp;<strong class="ae-door__class">{{
                  lesson.classroom
                }}</strong>
                &ngsp;<span>{{ lesson.subject }}</span>
                @if (lesson.note; as note) {
                  &ngsp;<strong class="ae-door__note"
                    ><ae-icon weight="bold" [name]="note.icon" />{{
                      note.text
                    }}</strong
                  >
                }
              </li>
            }
          </ol>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-door',
    '[class.ae-door--landscape]': "orientation() === 'landscape'",
    '[attr.data-motion]': "still() ? 'none' : null",
  },
})
export class AeDoorScreen {
  readonly orientation = input<'landscape' | 'portrait'>('portrait');
  readonly room = input.required<string>();
  /** For example "10 h 20" */
  readonly time = input.required<string>();
  readonly date = input.required<string>();
  readonly state = input.required<DoorState>();
  /** Next lesson that takes place in the room */
  readonly next = input<DoorLesson>();
  /** Lessons after the current one, cancelled ones too. Only the first six are shown */
  readonly rest = input<DoorLesson[]>([]);
  /** Hour of the last answer, only when the network is down */
  readonly staleSince = input<string>();
  /** Nothing moves, for a device that is too slow */
  readonly still = input(false, { transform: booleanAttribute });

  /** Another state is a new element, which comes in. The same one in a new answer is not */
  protected readonly shown = computed(() => {
    const state = this.state();
    return [{ key: JSON.stringify(state), state }];
  });

  /** "B204" can be read from far away, "Gymnase" would not fit at this size */
  protected readonly long = computed(() => this.room().length > SHORT_ROOM);
  protected readonly color = computed(() => {
    const now = this.state();
    return now.kind === 'lesson'
      ? subjectClass(now.code ?? now.subject, now.color)
      : '';
  });
  protected readonly lines = computed(() =>
    this.rest()
      .slice(0, LINES)
      .map((lesson) => ({
        ...lesson,
        key: `${lesson.time} ${lesson.classroom} ${lesson.subject}`,
        note: noteOf(lesson),
      })),
  );

  constructor() {
    flowChanges();
  }
}
