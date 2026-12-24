import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import { AeIcon } from './icon';
import { IconName } from './icon-name';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'solid';

/**
 * Short state, or a number of things to read.
 */
@Component({
  selector: 'ae-badge',
  imports: [AeIcon],
  template: `
    @if (icon(); as name) {
      <ae-icon [name]="name" weight="fill" size="sm" />
    }
    @if (count() !== undefined) {
      {{ count() }}
    } @else {
      <ng-content />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[class.ae-badge--count]': 'count() !== undefined',
  },
})
export class AeBadge {
  readonly tone = input<BadgeTone>('neutral');
  readonly icon = input<IconName>();
  readonly count = input<number>();

  protected readonly classes = computed(
    () => `ae-badge ae-badge--${this.tone()}`,
  );
}

/**
 * Chosen value, such as a class or a filter, that can be taken away.
 */
@Component({
  selector: 'ae-tag',
  imports: [AeIcon],
  template: `
    <ng-content />
    @if (removable()) {
      <button
        type="button"
        class="ae-tag__remove"
        [attr.aria-label]="removeLabel()"
        (click)="removed.emit()"
      >
        <ae-icon name="x" size="sm" />
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-tag' },
})
export class AeTag {
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabel = input('Retirer');
  readonly removed = output<void>();
}
