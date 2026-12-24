import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  input,
} from '@angular/core';

/**
 * Marks what goes at the top right of a card.
 */
@Directive({ selector: '[aeCardAction]' })
export class AeCardAction {}

/**
 * Marks what goes at the bottom of a card.
 */
@Directive({ selector: '[aeCardFooter]' })
export class AeCardFooter {}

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
            {{ text }}
          </div>
        }
        <ng-content select="[aeCardAction]" />
      </div>
    }
    <ng-content />
    @if (footer()) {
      <div class="ae-card__foot"><ng-content select="[aeCardFooter]" /></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[class.ae-card--interactive]': 'interactive()',
  },
})
export class AeCard {
  readonly heading = input<string>();
  readonly level = input(2);
  readonly variant = input<'default' | 'flush' | 'sunken'>('default');
  readonly interactive = input(false, { transform: booleanAttribute });

  protected readonly action = contentChild(AeCardAction);
  protected readonly footer = contentChild(AeCardFooter);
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
