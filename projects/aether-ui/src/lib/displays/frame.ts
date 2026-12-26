import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';

/**
 * How the panels share a screen. "wide-first" gives two thirds to the first one.
 */
export type DisplayLayout = 'one' | 'two' | 'wide-first' | 'three';

/**
 * Whole screen of a hall or a corridor, read from several metres and never touched. Its sizes follow
 * its own width: the same one, in a small box, is a faithful preview. Nothing scrolls or moves.
 */
@Component({
  selector: 'ae-display-frame',
  template: `
    <div class="ae-screen__inner">
      <ng-content select="ae-display-header" />
      <div class="ae-screen__panels"><ng-content /></div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screen',
    '[class.ae-screen--portrait]': "orientation() === 'portrait'",
    '[attr.data-layout]': 'layout()',
  },
})
export class AeDisplayFrame {
  readonly orientation = input<'landscape' | 'portrait'>('landscape');
  readonly layout = input<DisplayLayout>('one');
}

export type DisplayMoment = 'lessons' | 'break' | 'meal' | 'over' | 'holidays';

/**
 * Top of every screen: the hour first, then the day and the next bell. When the network is down, it
 * says how old the page is.
 */
@Component({
  selector: 'ae-display-header',
  imports: [AeIcon],
  template: `
    <span class="ae-screenhead__time">{{ time() }}</span>
    <span class="ae-screenhead__day">
      <span class="ae-screenhead__date">
        {{ date() }}
        @if (week()) {
          <span>· Semaine {{ week() }}</span>
        }
      </span>
      @if (staleSince()) {
        <span class="ae-screenhead__stale">
          <ae-icon weight="fill" name="wifi-slash" />Mis à jour à
          {{ staleSince() }}
        </span>
      } @else if (note()) {
        <span>{{ note() }}</span>
      }
    </span>
    <span class="ae-screenhead__school">
      @if (logo(); as address) {
        <img alt="" [src]="address" />
      }
      {{ school() }}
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
  readonly logo = input<string>();
  readonly moment = input<DisplayMoment>('lessons');
  /** Hour of the next bell or, during the holidays, the day the lessons start again */
  readonly next = input<string>();
  /** Hour of the last answer, only when the network is down */
  readonly staleSince = input<string>();

  protected readonly note = computed(() => {
    const next = this.next();
    const notes: Record<DisplayMoment, string | undefined> = {
      lessons: next && `Prochaine sonnerie à ${next}`,
      break: next ? `Récréation jusqu’à ${next}` : 'Récréation',
      meal: next ? `Repas jusqu’à ${next}` : 'Repas',
      over: 'Les cours sont terminés',
      holidays: next ? `Vacances, reprise ${next}` : 'Vacances',
    };
    return notes[this.moment()];
  });
}

/**
 * Part of a screen. With "empty", it says so in large: a blank screen looks broken.
 */
@Component({
  selector: 'ae-display-panel',
  template: `
    <div class="ae-screenpanel__head">
      <h2 class="ae-screenpanel__title">{{ heading() }}</h2>
      @if (pages() > 1) {
        <span class="ae-screenpanel__page"
          >Page {{ page() }} sur {{ pages() }}</span
        >
      }
    </div>
    @if (empty(); as text) {
      <p class="ae-screenpanel__empty">{{ text }}</p>
    } @else {
      <div class="ae-screenpanel__body"><ng-content /></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-screenpanel' },
})
export class AeDisplayPanel {
  readonly heading = input.required<string>();
  readonly page = input(1);
  readonly pages = input(1);
  /** What to write when there is nothing to show, for example "Aucun changement aujourd’hui" */
  readonly empty = input<string>();
}
