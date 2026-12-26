import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';

const SHORT_TEXT = 90;

/**
 * Urgent message, alone on the screen. It is not an alarm: a screen can be off.
 */
@Component({
  selector: 'ae-urgent-screen',
  imports: [AeIcon],
  template: `
    <div class="ae-screenurgent__inner" role="alert">
      <span class="ae-screenurgent__label">
        <ae-icon weight="fill" name="megaphone" />Message urgent
      </span>
      <p
        class="ae-screenurgent__text"
        [class.ae-screenurgent__text--long]="long()"
      >
        {{ text() }}
      </p>
      <span class="ae-screenurgent__label">{{ school() }}</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screen ae-screenurgent',
    '[class.ae-screen--portrait]': "orientation() === 'portrait'",
  },
})
export class AeUrgentScreen {
  readonly text = input.required<string>();
  readonly school = input.required<string>();
  readonly orientation = input<'landscape' | 'portrait'>('landscape');

  protected readonly long = computed(() => this.text().length > SHORT_TEXT);
}

/**
 * Code to type in Gadia, on a screen that is not linked yet.
 */
@Component({
  selector: 'ae-pairing-code',
  template: `
    <div class="ae-screenpair">
      <p class="ae-screenpair__text">Pour relier cet écran</p>
      <p class="ae-screenpair__code" role="img" [attr.aria-label]="spelled()">
        @for (part of parts(); track $index) {
          <span>{{ part }}</span>
        }
      </p>
      <p class="ae-screenpair__text">
        Dans Gadia, ouvrez «&nbsp;Écrans d’information&nbsp;» et recopiez ce
        code.
      </p>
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
  readonly orientation = input<'landscape' | 'portrait'>('landscape');

  /** Four by four: a code is easier to copy in short parts */
  protected readonly parts = computed(() => this.code().match(/.{1,4}/g) ?? []);
  protected readonly spelled = computed(
    () => `Code ${[...this.code()].join(' ')}`,
  );
}
