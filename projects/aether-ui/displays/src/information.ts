import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { AeIcon, IconName } from '@gadia/aether-ui';

import { signColors } from './line-sign';

export interface DisplayEvent {
  /** For example "Jeudi 11 mars". An event of today can have its hour here */
  day: string;
  hour?: string;
  title: string;
  /** For example "gymnase" */
  place?: string;
  /** Who may come, for example "Ouvert à tous" */
  audience?: string;
}

export interface DisplayEventGroup {
  /** For example "Cette semaine" */
  label: string;
  events: DisplayEvent[];
}

const capitalize = (text: string) =>
  text.charAt(0).toLocaleUpperCase('fr') + text.slice(1);

/**
 * What is planned in the school. Five on a whole screen, in three groups at most. With "compact",
 * three in a narrow panel.
 */
@Component({
  selector: 'ae-event-list',
  template: `
    @for (group of shown(); track group.label) {
      @if (!compact()) {
        <h3>{{ group.label }}</h3>
      }
      <ul>
        @for (event of group.events; track event.key) {
          <li>
            @if (compact()) {
              <strong>{{ event.title }}</strong>&ngsp;<span>{{
                event.line
              }}</span>
            } @else {
              <span class="ae-screenevent__when">
                <strong>{{ event.day }}</strong>
                @if (event.hour) {
                  &ngsp;<span>{{ event.hour }}</span>
                }
              </span>
              &ngsp;<span class="ae-screenevent__what">
                <strong>{{ event.title }}</strong>
                @if (event.detail) {
                  &ngsp;<span>{{ event.detail }}</span>
                }
              </span>
            }
          </li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screenevents',
    '[class.ae-screenevents--compact]': 'compact()',
  },
})
export class AeEventList {
  readonly groups = input.required<DisplayEventGroup[]>();
  readonly compact = input(false, { transform: booleanAttribute });

  protected readonly shown = computed(() =>
    this.groups().map(({ label, events }) => ({
      label,
      events: events.map((event) => ({
        ...event,
        key: `${event.day} ${event.hour} ${event.title}`,
        line: [event.day, event.hour, event.place].filter(Boolean).join(', '),
        detail: [event.place && capitalize(event.place), event.audience]
          .filter(Boolean)
          .join('. '),
      })),
    })),
  );
}

export interface MenuDish {
  name: string;
  vegetarian?: boolean;
}

export interface MenuCourse {
  /** For example "Entrée" */
  label: string;
  dishes: MenuDish[];
}

/**
 * Meal of the day, course by course. Say where the allergens are in the foot of the panel.
 */
@Component({
  selector: 'ae-day-menu',
  imports: [AeIcon],
  template: `
    <dl>
      @for (course of courses(); track $index) {
        <div [style.flex-grow]="course.dishes.length">
          <dt>{{ course.label }}</dt>
          @for (dish of course.dishes; track $index) {
            <dd>
              {{ dish.name }}
              @if (dish.vegetarian) {
                <span class="ae-screenmenu__leaf"
                  ><ae-icon weight="fill" name="leaf" />Végétarien</span
                >
              }
            </dd>
          }
        </div>
      }
    </dl>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenmenu' },
})
export class AeDayMenu {
  readonly courses = input.required<MenuCourse[]>();
}

export interface NextMenu {
  /** For example "Mercredi 10" */
  day: string;
  dishes: MenuDish[];
}

/**
 * Main dishes of the next days. Three days on a panel.
 */
@Component({
  selector: 'ae-next-menus',
  imports: [AeIcon],
  template: `
    <ul>
      @for (menu of menus(); track $index) {
        <li>
          <strong>{{ menu.day }}</strong>
          @for (dish of menu.dishes; track $index) {
            <span>
              @if (dish.vegetarian) {
                <ae-icon weight="fill" name="leaf" /><span class="ae-sr"
                  >Végétarien :
                </span>
              }
              {{ dish.name }}
            </span>
          }
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screennext' },
})
export class AeNextMenus {
  readonly menus = input.required<NextMenu[]>();
}

export type OpeningState = 'open' | 'full' | 'closed';

const OPENINGS: Record<OpeningState, { icon: IconName; text: string }> = {
  open: { icon: 'door-open', text: 'Ouvert' },
  full: { icon: 'users-three', text: 'Complet' },
  closed: { icon: 'lock', text: 'Fermé' },
};

/**
 * Place where pupils may go, such as a library: whether it is open, and how many seats are free.
 */
@Component({
  selector: 'ae-opening-status',
  imports: [AeIcon],
  template: `
    @for (word of [text() ?? opening().text]; track word) {
      <strong class="ae-screenopening__state">
        <ae-icon weight="bold" [name]="opening().icon" />{{ word }}
      </strong>
    }
    @if (seats() !== undefined) {
      &ngsp;<span class="ae-screenopening__seats">
        <strong>{{ seats() }}</strong>&ngsp;<span>{{
          seats()! > 1 ? 'places libres' : 'place libre'
        }}</span>
      </span>
    }
    <p>{{ detail() }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'ae-screenopening ae-screenopening--' + state()" },
})
export class AeOpeningStatus {
  readonly state = input.required<OpeningState>();
  /** Instead of the usual word, for example "Ouverte" or "Fermé aujourd’hui" */
  readonly text = input<string>();
  /** Free seats, when they are counted */
  readonly seats = input<number>();
  /** For example "Jusqu’à 17 h 30" */
  readonly detail = input.required<string>();

  protected readonly opening = computed(() => OPENINGS[this.state()]);
}

/**
 * Lesson without a teacher, that another one can take. Only for a room where pupils do not go.
 */
@Component({
  selector: 'ae-cover-row',
  template: `
    <strong class="ae-screencover__time">{{ time() }}</strong>
    &ngsp;<strong>{{ classroom() }}</strong> &ngsp;<span
      class="ae-screencover__subject"
      >{{ subject() }}</span
    >
    &ngsp;<strong>{{ room() }}</strong>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screencover' },
})
export class AeCoverRow {
  readonly time = input.required<string>();
  readonly classroom = input.required<string>();
  readonly subject = input.required<string>();
  readonly room = input<string>();
}

export type Sky =
  | 'sun'
  | 'bright'
  | 'cloud'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'fog'
  | 'wind';

const SKIES: Record<Sky, { icon: IconName; text: string }> = {
  sun: { icon: 'sun', text: 'Soleil' },
  bright: { icon: 'cloud-sun', text: 'Éclaircies' },
  cloud: { icon: 'cloud', text: 'Nuageux' },
  rain: { icon: 'cloud-rain', text: 'Pluie' },
  storm: { icon: 'cloud-lightning', text: 'Orage' },
  snow: { icon: 'cloud-snow', text: 'Neige' },
  fog: { icon: 'cloud-fog', text: 'Brouillard' },
  wind: { icon: 'wind', text: 'Vent fort' },
};

export interface WeatherMoment {
  /** "Maintenant" or an hour */
  label: string;
  sky: Sky;
  /** In degrees Celsius */
  temperature: number;
}

/**
 * Weather now and later in the day, three moments at most. Say when it was read in the note of the
 * panel.
 */
@Component({
  selector: 'ae-weather',
  imports: [AeIcon],
  template: `
    @for (moment of shown(); track $index) {
      <div>
        <strong class="ae-screenweather__when">{{ moment.label }}</strong>
        <ae-icon [name]="moment.icon" />
        &ngsp;<strong class="ae-screenweather__degrees"
          >{{ moment.degrees }}°</strong
        >
        &ngsp;<span class="ae-screenweather__sky">{{ moment.text }}</span>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenweather' },
})
export class AeWeather {
  readonly moments = input.required<WeatherMoment[]>();

  protected readonly shown = computed(() =>
    this.moments().map(({ label, sky, temperature }) => ({
      label,
      ...SKIES[sky],
      degrees: Math.round(temperature).toLocaleString('fr-FR'),
    })),
  );
}

/**
 * Title of a piece of news, and where it comes from. Three on a panel.
 */
@Component({
  selector: 'ae-news-item',
  template: `
    <strong>{{ heading() }}</strong>&ngsp;<span>{{ source() }}</span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screennews' },
})
export class AeNewsItem {
  readonly heading = input.required<string>();
  /** For example "Journal du lycée, aujourd’hui à 8 h 30" */
  readonly source = input.required<string>();
}

/**
 * Next bus, tram or train. Five on a whole screen, three in a narrow panel.
 */
@Component({
  selector: 'ae-departure-row',
  imports: [AeIcon],
  template: `
    <strong
      class="ae-screenbus__line"
      [class.is-round]="round()"
      [style.background]="sign()?.background"
      [style.color]="sign()?.text"
    >
      @if (icon(); as name) {
        <ae-icon weight="fill" [name]="name" /><span class="ae-sr">{{
          line()
        }}</span>
      } @else {
        <span class="ae-sr">Ligne </span>{{ line() }}
      }
    </strong>
    &ngsp;<span class="ae-screenbus__to">
      <strong>{{ destination() }}</strong>
      @if (notice()) {
        &ngsp;<span
          ><ae-icon weight="fill" name="warning" />{{ notice() }}</span
        >
      }
    </span>
    &ngsp;<strong class="ae-screenbus__left">{{ left() }}</strong>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenbus' },
})
export class AeDepartureRow {
  readonly line = input.required<string>();
  /** Drawn instead of the name of the line, which is then only read aloud */
  readonly icon = input<IconName>();
  /** Colours of the network, such as "#e50040". Without any, the sign is the usual one */
  readonly color = input<string | null>();
  readonly textColor = input<string | null>();
  /** As most towns draw their trams and their metros. A long name makes it an oval */
  readonly round = input(false, { transform: booleanAttribute });
  readonly destination = input.required<string>();
  readonly minutes = input.required<number>();
  /** Said instead of the minutes, for example "20 h 47": a train is awaited by its hour */
  readonly time = input<string>();
  /** What changes, for example "Arrêt déplacé place de la Mairie" */
  readonly notice = input<string>();

  protected readonly sign = computed(() =>
    signColors(this.color(), this.textColor()),
  );
  protected readonly left = computed(() => {
    const time = this.time();
    if (time) return time;
    return this.minutes() < 1 ? 'Maintenant' : `${this.minutes()}\u00a0min`;
  });
}

const WIDE = 1.2;

/**
 * Picture or poster, always whole: never cut nor stretched. Alone on a screen, its text is next to
 * it. Next to another panel, there is only the picture.
 */
@Component({
  selector: 'ae-poster',
  template: `
    <img
      #image
      [src]="src()"
      [alt]="alt()"
      (load)="show(image)"
      (error)="ready.set(true)"
    />
    @if (heading()) {
      <div class="ae-screenposter__text">
        <h2>{{ heading() }}</h2>
        @if (text()) {
          <p>{{ text() }}</p>
        }
        @if (until()) {
          <span>Affichée jusqu’au {{ until() }}</span>
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screenposter',
    '[class.is-wide]': 'wide()',
    '[class.is-ready]': 'ready()',
    '[style.--poster-ratio]': 'ratio()',
  },
})
export class AePoster {
  readonly src = input.required<string>();
  /** What the picture says, for those who do not see it */
  readonly alt = input.required<string>();
  readonly heading = input<string>();
  readonly text = input<string>();
  /** Last day, for example "13 mars" */
  readonly until = input<string>();

  protected readonly ratio = signal(1);
  /** Also after an error: the browser then writes what the picture says */
  protected readonly ready = signal(false);
  protected readonly wide = computed(() => this.ratio() > WIDE);

  protected show({ naturalWidth, naturalHeight }: HTMLImageElement) {
    this.ratio.set(naturalWidth / naturalHeight || 1);
    this.ready.set(true);
  }
}
