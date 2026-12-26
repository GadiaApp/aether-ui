import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { flowChanges } from './flow';
import { AeDisplayTicker } from './ticker';

/**
 * How the panels share a screen: one, a large one and a narrow one, or a large one and two narrow
 * ones above each other.
 */
export type DisplayLayout = 'one' | 'two' | 'three';

/**
 * Whole screen of a hall or a corridor, read from several metres and never touched. Its sizes follow
 * its own width: the same one, in a small box, is a faithful preview. When the page changes, make new
 * panels: they come in from the right, and the header does not move.
 */
@Component({
  selector: 'ae-display-frame',
  template: `
    <div class="ae-screen__inner">
      <ng-content select="ae-display-header" />
      <div class="ae-screen__panels" [style.--display-side]="side()">
        <ng-content />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screen',
    '[class.ae-screen--portrait]': "orientation() === 'portrait'",
    '[class.is-side-first]': 'sideFirst()',
    '[attr.data-layout]': 'layout()',
    '[attr.data-motion]': "still() ? 'none' : null",
  },
})
export class AeDisplayFrame {
  readonly orientation = input<'landscape' | 'portrait'>('landscape');
  readonly layout = input<DisplayLayout>('one');
  /** Width of the narrow panels, in pixels of a screen that is 1920 wide */
  readonly side = input(560);
  /** With two panels in landscape, the narrow one comes first: for a poster */
  readonly sideFirst = input(false, { transform: booleanAttribute });
  /** Nothing moves, for a device that is too slow. The pages still follow each other */
  readonly still = input(false, { transform: booleanAttribute });
}

export type DisplayMoment = 'break' | 'meal' | 'over' | 'holidays';

const MOMENTS: Record<
  DisplayMoment,
  { icon: IconName; title: string; before: string }
> = {
  break: { icon: 'coffee', title: 'Récréation', before: 'Reprise à ' },
  meal: {
    icon: 'fork-knife',
    title: 'Repas',
    before: 'Reprise des cours à ',
  },
  over: { icon: 'sun-horizon', title: 'Les cours sont finis', before: '' },
  holidays: { icon: 'calendar-blank', title: 'Vacances', before: 'Reprise ' },
};

const TURN_SECONDS = 10;

interface HeaderNews {
  /** Two news with the same key are the same: nothing comes in again */
  key: string;
  message?: string;
  icon?: IconName;
  title?: string;
  detail?: string;
}

/**
 * Top of every screen: the hour, the day, then where the screen is, what happens now or a message.
 * When there are several, they take turns. When the network is down, it says how old the page is.
 */
@Component({
  selector: 'ae-display-header',
  imports: [AeIcon, AeDisplayTicker],
  template: `
    @if (pages() > 1) {
      <span
        class="ae-screenhead__pages"
        role="img"
        [attr.aria-label]="'Page ' + page() + ' sur ' + pages()"
      >
        @for (part of parts(); track $index) {
          <span
            [class.is-past]="part < page()"
            [class.is-now]="part === page()"
          >
            <span [style.animation-duration]="pageSeconds() + 's'"></span>
          </span>
        }
      </span>
    }
    @for (hour of [time()]; track hour) {
      <strong class="ae-screenhead__time">{{ hour }}</strong>
    }
    <span class="ae-screenhead__day">
      <strong>{{ date() }}</strong>
      @if (week()) {
        &ngsp;<span class="ae-screenhead__week">Semaine {{ week() }}</span>
      }
    </span>
    @if (news().length) {
      <span class="ae-screenhead__line"></span>
    }
    <span class="ae-screenhead__moment">
      @for (item of shown(); track item.key) {
        <span class="ae-screenhead__news">
          @if (item.message) {
            <ae-display-ticker
              [text]="item.message"
              (reading)="reading.set($event)"
            />
          } @else {
            <ae-icon weight="bold" [name]="item.icon!" />
            <span class="ae-screenhead__next">
              <strong>{{ item.title }}</strong>
              @if (item.detail) {
                &ngsp;<span>{{ item.detail }}</span>
              }
            </span>
          }
        </span>
      }
    </span>
    @if (staleSince()) {
      <strong class="ae-screenhead__stale">
        <ae-icon weight="bold" name="cloud-slash" />Mis à jour à
        {{ staleSince() }}
      </strong>
    } @else if (!shown()[0]?.message) {
      <span class="ae-screenhead__school">{{ school() }}</span>
    }
    <span class="ae-screenhead__mark" aria-hidden="true">
      @if (logo(); as address) {
        <img alt="" [src]="address" />
      } @else {
        {{ short() }}
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenhead', '[class.has-pages]': 'pages() > 1' },
})
export class AeDisplayHeader {
  /** For example "9 h 58" */
  readonly time = input.required<string>();
  readonly date = input.required<string>();
  /** Only for a school that has weeks A and B */
  readonly week = input<'A' | 'B'>();
  readonly school = input.required<string>();
  readonly short = input('');
  readonly logo = input<string>();
  /** Nothing during the lessons */
  readonly moment = input<DisplayMoment>();
  /** Name of the holidays, instead of the usual title */
  readonly title = input<string>();
  /** When the lessons start again. Once they are over, for example "Demain, début à 8 h" */
  readonly next = input<string>();
  /** Where the screen is, for example "Bâtiment B, 2e étage". Hidden while something happens */
  readonly place = input<string>();
  /** Messages of the school, the oldest first */
  readonly messages = input<string[]>([]);
  /** From 1. With "pages", shows how far the screen is, one part for each page */
  readonly page = input(1);
  readonly pages = input(1);
  /** How long the current page stays */
  readonly pageSeconds = input(10);
  /** Hour of the last answer, only when the network is down */
  readonly staleSince = input<string>();

  protected readonly parts = computed(() =>
    Array.from({ length: this.pages() }, (_, index) => index + 1),
  );
  /** The same news in another answer of the server do not start the turn again */
  protected readonly news = computed<HeaderNews[]>(
    () => [
      ...this.information(),
      ...[...new Set(this.messages())].map((message) => ({
        key: `message ${message}`,
        message,
      })),
    ],
    {
      equal: (before, after) =>
        before.length === after.length &&
        before.every(({ key }, index) => key === after[index].key),
    },
  );
  protected readonly shown = computed(() => {
    const news = this.news();
    return news.length ? [news[this.turn() % news.length]] : [];
  });
  /** Seconds that the current message needs to go by */
  protected readonly reading = signal(0);
  private readonly turn = signal(0);

  constructor() {
    effect((onCleanup) => {
      this.turn();
      if (this.news().length < 2) return;
      const timer = setTimeout(
        () => {
          this.reading.set(0);
          this.turn.update((turn) => turn + 1);
        },
        Math.max(TURN_SECONDS, this.reading()) * 1000,
      );
      onCleanup(() => clearTimeout(timer));
    });
  }

  private information(): HeaderNews[] {
    const now = this.moment();
    const place = this.place();
    if (!now)
      return place
        ? [{ key: `place ${place}`, icon: 'map-pin', title: place }]
        : [];
    const { icon, before, title: usual } = MOMENTS[now];
    const title = this.title() ?? usual;
    const detail = this.next() && before + this.next();
    return [{ key: `${title} ${detail}`, icon, title, detail }];
  }
}

/**
 * Part of a screen. With "empty", it says so in large: a blank screen looks broken.
 */
@Component({
  selector: 'ae-display-panel',
  imports: [AeIcon],
  template: `
    <div class="ae-screenpanel__head">
      <h2>{{ heading() }}</h2>
      @if (pages() > 1) {
        <strong>Page {{ page() }} sur {{ pages() }}</strong>
      }
      @if (note() && !empty()) {
        <span>{{ note() }}</span>
      }
    </div>
    @if (empty(); as text) {
      <div class="ae-screenpanel__empty">
        <ae-icon
          [class.is-good]="emptyIcon() === 'check-circle'"
          [name]="emptyIcon()"
        />
        <strong>{{ text }}</strong>
        @if (emptyDetail()) {
          <p>{{ emptyDetail() }}</p>
        }
      </div>
    } @else {
      <div class="ae-screenpanel__body"><ng-content /></div>
      @if (foot()) {
        <p class="ae-screenpanel__foot" [class.is-strong]="footIcon()">
          @if (footIcon(); as icon) {
            <ae-icon weight="bold" [name]="icon" />
          }
          <span>{{ foot() }}</span>
        </p>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenpanel' },
})
export class AeDisplayPanel {
  readonly heading = input.required<string>();
  readonly page = input(1);
  readonly pages = input(1);
  /** On the right of the title, for example "Relevé à 9 h 45" */
  readonly note = input<string>();
  /** What to do or to know, under the content */
  readonly foot = input<string>();
  readonly footIcon = input<IconName>();
  /** What to write when there is nothing to show, for example "Aucun changement aujourd’hui" */
  readonly empty = input<string>();
  readonly emptyDetail = input<string>();
  /** "check-circle" is good news, in green */
  readonly emptyIcon = input<IconName>('calendar-blank');

  constructor() {
    flowChanges();
  }
}
