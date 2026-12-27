import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  contentChild,
  input,
  output,
} from '@angular/core';

import { AeIconButton } from '../core/button';
import { AeIcon, IconWeight } from '../core/icon';
import { IconName } from '../core/icon-name';
import { AeActions } from '../shared/slots';

export type MessageTone = 'info' | 'success' | 'warning' | 'danger';

/**
 * Icon of each tone: the colour is never the only signal.
 */
export const TONE_ICONS: Record<MessageTone | 'neutral', IconName> = {
  info: 'info',
  success: 'check-circle',
  warning: 'warning',
  danger: 'warning-octagon',
  neutral: 'info',
};

/**
 * Message that stays in the page. A danger is read aloud at once.
 */
@Component({
  selector: 'ae-banner',
  imports: [AeIcon, AeIconButton],
  template: `
    <span class="ae-banner__icon">
      <ae-icon weight="fill" [name]="icon()" />
    </span>
    <div class="ae-banner__text">
      @if (heading()) {
        <span class="ae-banner__title">{{ heading() }}</span>
      }
      <div class="ae-banner__body"><ng-content /></div>
      @if (actions()) {
        <div class="ae-banner__actions">
          <ng-content select="[aeActions]" />
        </div>
      }
    </div>
    @if (dismissible()) {
      <button
        aeIconButton
        size="sm"
        icon="x"
        label="Fermer"
        (click)="dismissed.emit()"
      ></button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.role]': "tone() === 'danger' ? 'alert' : 'status'",
  },
})
export class AeBanner {
  readonly tone = input<MessageTone | 'neutral'>('info');
  readonly heading = input<string>();
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismissed = output<void>();

  protected readonly actions = contentChild(AeActions, {
    descendants: false,
  });
  protected readonly icon = computed(() => TONE_ICONS[this.tone()]);
  protected readonly classes = computed(
    () => `ae-banner ae-banner--${this.tone()}`,
  );
}

/**
 * Thin message across the whole page: offline, session about to end…
 */
@Component({
  selector: 'ae-strip',
  imports: [AeIcon],
  template: `
    <ae-icon size="sm" [weight]="iconWeight()" [name]="icon() ?? toneIcon()" />
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'status', '[class]': 'classes()' },
})
export class AeStrip {
  readonly tone = input<'warning' | 'danger' | 'info' | 'neutral'>('warning');
  readonly icon = input<IconName>();
  readonly iconWeight = input<IconWeight>('fill');

  protected readonly toneIcon = computed(() => TONE_ICONS[this.tone()]);
  protected readonly classes = computed(
    () => `ae-strip ae-strip--${this.tone()}`,
  );
}

/**
 * Link inside a thin message, easy to press with a finger.
 */
@Directive({ selector: 'a[aeStripLink]', host: { class: 'ae-strip__link' } })
export class AeStripLink {}

/**
 * Nothing to show, and what to do about it.
 */
@Component({
  selector: 'ae-empty-state',
  imports: [AeIcon],
  template: `
    <span class="ae-state__mark" [class]="markClass()">
      <ae-icon weight="duotone" [name]="icon()" />
    </span>
    <span class="ae-state__title">{{ heading() }}</span>
    <div class="ae-state__body"><ng-content /></div>
    @if (actions()) {
      <div class="ae-state__actions">
        <ng-content select="[aeActions]" />
      </div>
    }
    @if (meta()) {
      <span class="ae-state__meta">{{ meta() }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-state',
    '[class.ae-state--left]': "align() === 'left'",
    '[class.ae-state--inline]': 'inline()',
  },
})
export class AeEmptyState {
  readonly heading = input.required<string>();
  readonly icon = input<IconName>('mailbox');
  readonly tone = input<'decor' | 'neutral' | 'danger' | 'warning'>('decor');
  readonly meta = input<string>();
  readonly align = input<'center' | 'left'>('center');
  readonly inline = input(false, { transform: booleanAttribute });

  protected readonly actions = contentChild(AeActions, {
    descendants: false,
  });
  protected readonly markClass = computed(() =>
    this.tone() === 'decor' ? '' : `ae-state__mark--${this.tone()}`,
  );
}

/**
 * Something that exists, but that this person cannot open.
 */
@Component({
  selector: 'ae-locked-state',
  imports: [AeIcon],
  template: `
    <ae-icon weight="duotone" size="lg" [name]="icon()" />
    <span class="ae-strong ae-ui">{{ heading() }}</span>
    <div class="ae-small"><ng-content /></div>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-locked' },
})
export class AeLockedState {
  readonly heading = input.required<string>();
  readonly icon = input<IconName>('lock-simple');
}
