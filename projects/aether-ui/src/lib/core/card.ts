import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  input,
} from '@angular/core';

import { AeActions, AeFooter } from '../shared/slots';

/**
 * Surface that groups what goes together. "flush" has no inner margin, for tables and lists.
 */
@Component({
  selector: 'ae-card, a[aeCard], button[aeCard]',
  template: `
    @if (heading() || action()) {
      <div class="ae-card__head">
        @if (heading(); as text) {
          <div
            class="ae-card__title"
            role="heading"
            [attr.aria-level]="level()"
          >
            @if (step(); as step) {
              <span class="ae-card__step ae-num" aria-hidden="true">{{
                step
              }}</span><span class="ae-sr">Étape {{ step }}, </span>
            }
            {{ text }}
          </div>
        }
        <ng-content select="[aeActions]" />
      </div>
    }
    <ng-content />
    @if (footer()) {
      <div class="ae-card__foot"><ng-content select="[aeFooter]" /></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[class.ae-card--interactive]': 'interactive()',
    '[class.ae-card--tight]': "spacing() === 'tight'",
    '[class.ae-card--roomy]': "spacing() === 'roomy'",
    '[class.ae-card--warning]': "tone() === 'warning'",
    '[class.ae-card--danger]': "tone() === 'danger'",
  },
})
export class AeCard {
  readonly heading = input<string>();
  /** Number of this card, when a page has several to follow in order */
  readonly step = input<number>();
  readonly level = input(2);
  readonly variant = input<'default' | 'flush' | 'sunken'>('default');
  /** For a short form, or for a card that is a page by itself */
  readonly spacing = input<'normal' | 'tight' | 'roomy'>('normal');
  /** Colour of the edge. The content says why */
  readonly tone = input<'warning' | 'danger'>();
  readonly interactive = input(false, { transform: booleanAttribute });

  protected readonly action = contentChild(AeActions, {
    descendants: false,
  });
  protected readonly footer = contentChild(AeFooter, {
    descendants: false,
  });
  protected readonly classes = computed(() =>
    this.variant() === 'default'
      ? 'ae-card'
      : `ae-card ae-card--${this.variant()}`,
  );
}

/**
 * Thin line between two parts.
 */
@Directive({
  selector: 'hr[aeDivider]',
  host: {
    '[class.ae-divider]': '!vertical()',
    '[class.ae-divider--vertical]': 'vertical()',
    '[attr.aria-orientation]': "vertical() ? 'vertical' : null",
  },
})
export class AeDivider {
  readonly vertical = input(false, { transform: booleanAttribute });
}
