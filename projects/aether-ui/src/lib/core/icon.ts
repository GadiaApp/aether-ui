import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { IconName } from './icon-name';

/**
 * Regular when entering data, fill when reading and for the current item, duotone from
 * 24 px.
 */
export type IconWeight = 'regular' | 'bold' | 'fill' | 'duotone';

/**
 * Decorative icon: what it means is always written next to it, or in the name of the button.
 */
@Component({
  selector: 'ae-icon',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class]': 'classes()' },
})
export class AeIcon {
  readonly name = input.required<IconName>();
  readonly weight = input<IconWeight>('regular');
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');

  protected readonly classes = computed(() => {
    const family = this.weight() === 'regular' ? 'ph' : `ph-${this.weight()}`;
    const size = this.size() === 'md' ? '' : `ae-icon--${this.size()} `;
    return `ae-icon ${size}${family} ph-${this.name()}`;
  });
}
