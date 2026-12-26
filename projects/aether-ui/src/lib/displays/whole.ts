import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { plural } from '../shared/french';

const SHORT_TITLE = 60;

/**
 * Urgent message, alone on the screen. It is not an alarm: a screen can be off.
 */
@Component({
  selector: 'ae-urgent-screen',
  imports: [AeIcon],
  template: `
    <div class="ae-screenurgent__inner" role="alert">
      <span class="ae-screenurgent__label">
        <ae-icon weight="fill" name="warning" />Message urgent
      </span>
      <h1 [class.is-long]="long()">{{ heading() }}</h1>
      @if (text()) {
        <p>{{ text() }}</p>
      }
      <span>{{ time() }}</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screen ae-screenurgent',
    '[class.ae-screen--portrait]': "orientation() === 'portrait'",
  },
})
export class AeUrgentScreen {
  readonly heading = input.required<string>();
  readonly text = input<string>();
  /** When it was sent, for example "Mardi 9 mars, 10 h 02" */
  readonly time = input.required<string>();
  readonly orientation = input<'landscape' | 'portrait'>('landscape');

  protected readonly long = computed(() => this.heading().length > SHORT_TITLE);
}

/**
 * Code to type in Gadia, on a screen that is not linked yet.
 */
@Component({
  selector: 'ae-pairing-code',
  template: `
    <div class="ae-screenpair">
      <h1>Reliez cet écran à Gadia</h1>
      <p>
        Dans Gadia, ouvrez «&nbsp;Écrans&nbsp;», puis «&nbsp;Relier un
        écran&nbsp;», et recopiez ce code.
      </p>
      <strong
        class="ae-screenpair__code"
        role="img"
        [attr.aria-label]="spelled()"
      >
        @for (part of parts(); track $index) {
          <span>{{ part }}</span>
        }
      </strong>
      @if (minutesLeft(); as minutes) {
        <span>Un nouveau code apparaîtra dans {{ written(minutes) }}.</span>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screen',
    '[class.ae-screen--portrait]': "orientation() === 'portrait'",
  },
})
export class AePairingCode {
  readonly code = input.required<string>();
  readonly minutesLeft = input<number>();
  readonly orientation = input<'landscape' | 'portrait'>('landscape');

  /** In two parts: a code is easier to copy */
  protected readonly parts = computed(() => {
    const code = this.code();
    const middle = Math.ceil(code.length / 2);
    return [code.slice(0, middle), code.slice(middle)];
  });
  protected readonly spelled = computed(
    () => `Code ${[...this.code()].join(' ')}`,
  );

  protected written(minutes: number) {
    return plural(minutes, 'minute');
  }
}
