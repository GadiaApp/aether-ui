import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';

/**
 * How the panels share a screen: one, a large one and a narrow one, or a large one and two narrow
 * ones above each other.
 */
export type DisplayLayout = 'one' | 'two' | 'three';

/**
 * Whole screen of a hall or a corridor, read from several metres and never touched. Its sizes follow
 * its own width: the same one, in a small box, is a faithful preview. Nothing scrolls. What is new
 * comes in once, then stays still.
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
  },
})
export class AeDisplayFrame {
  readonly orientation = input<'landscape' | 'portrait'>('landscape');
  readonly layout = input<DisplayLayout>('one');
  /** Width of the narrow panels, in pixels of a screen that is 1920 wide */
  readonly side = input(560);
  /** With two panels in landscape, the narrow one comes first: for a poster */
  readonly sideFirst = input(false, { transform: booleanAttribute });
}

export type DisplayMoment = 'lessons' | 'break' | 'meal' | 'over' | 'holidays';

const MOMENTS: Record<
  DisplayMoment,
  { icon: IconName; title: string; before: string }
> = {
  lessons: { icon: 'bell', title: 'Prochaine sonnerie', before: 'à ' },
  break: { icon: 'coffee', title: 'Récréation', before: 'Reprise à ' },
  meal: {
    icon: 'fork-knife',
    title: 'Repas',
    before: 'Reprise des cours à ',
  },
  over: { icon: 'sun-horizon', title: 'Les cours sont finis', before: '' },
  holidays: { icon: 'calendar-blank', title: 'Vacances', before: 'Reprise ' },
};

/**
 * Top of every screen: the hour, the day, then what comes next or where the screen is. When the network is down, it says
 * how old the page is.
 */
@Component({
  selector: 'ae-display-header',
  imports: [AeIcon],
  template: `
    <strong class="ae-screenhead__time">{{ time() }}</strong>
    <span class="ae-screenhead__day">
      <strong>{{ date() }}</strong>
      @if (week()) {
        &ngsp;<span class="ae-screenhead__week">Semaine {{ week() }}</span>
      }
    </span>
    @if (shown().length) {
      <span class="ae-screenhead__line"></span>
    }
    <span class="ae-screenhead__moment">
      @for (moment of shown(); track moment.title) {
        <ae-icon weight="bold" [name]="moment.icon" />
        <span class="ae-screenhead__next">
          <strong>{{ moment.title }}</strong>
          @if (moment.detail) {
            &ngsp;<span>{{ moment.detail }}</span>
          }
        </span>
      }
    </span>
    @if (staleSince()) {
      <strong class="ae-screenhead__stale">
        <ae-icon weight="bold" name="cloud-slash" />Mis à jour à
        {{ staleSince() }}
      </strong>
    } @else {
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
  host: { class: 'ae-screenhead' },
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
  readonly moment = input<DisplayMoment>('lessons');
  /** Where the screen is, for example "Bâtiment B, 2e étage". Hidden when something comes next */
  readonly place = input<string>();
  /** Name of the holidays, instead of the usual title */
  readonly title = input<string>();
  /** Hour of the next bell. Once the lessons are over, for example "Demain, début à 8 h" */
  readonly next = input<string>();
  /** Hour of the last answer, only when the network is down */
  readonly staleSince = input<string>();

  /** One at most. A list, so that another title is a new element, which comes in */
  protected readonly shown = computed(() => {
    const { icon, title, before } = MOMENTS[this.moment()];
    const next = this.next();
    const place = this.place();
    if (this.moment() !== 'lessons' || next)
      return [
        { icon, title: this.title() ?? title, detail: next && before + next },
      ];
    return place
      ? [{ icon: 'map-pin' as IconName, title: place, detail: undefined }]
      : [];
  });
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
}
