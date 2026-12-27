import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AeIcon, IconWeight } from '../core/icon';
import { IconName } from '../core/icon-name';

/**
 * A few words about something missing or unusual, inside a list or a table.
 */
@Component({
  selector: 'ae-warning',
  imports: [AeIcon],
  template: `
    <ae-icon name="warning" [size]="iconSize()" [weight]="iconWeight()" />
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-warning' },
})
export class AeWarning {
  readonly iconSize = input<'sm' | 'md'>('md');
  readonly iconWeight = input<IconWeight>('regular');
}

/**
 * What is missing, above the list that can be completed. The buttons inside show or fix it.
 */
@Component({
  selector: 'ae-gaps',
  template: `
    <span class="ae-ui ae-strong">{{ heading() }}</span>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-gaps', role: 'region', '[attr.aria-label]': 'label()' },
})
export class AeGaps {
  readonly heading = input.required<string>();
  /** Read aloud, for example "Ce qui manque" */
  readonly label = input.required<string>();
}

/**
 * Place that nobody or nothing fills yet, or something to confirm there.
 */
@Component({
  selector: 'ae-missing',
  imports: [AeIcon],
  template: `
    <ae-icon name="warning" />
    <span class="ae-missing__text">
      @if (heading()) {
        <strong class="ae-ui">{{ heading() }}</strong>&ngsp;
      }
      <ng-content />
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-missing' },
})
export class AeMissing {
  readonly heading = input<string>();
}

/**
 * Explanation that is always there, next to what it explains. For what has just happened, use
 * ae-banner.
 */
@Component({
  selector: 'ae-note',
  imports: [AeIcon],
  template: `
    <ae-icon [name]="icon()" />
    <span><ng-content /></span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-note' },
})
export class AeNote {
  readonly icon = input<IconName>('info');
}

/**
 * What a change will do, said before it is made. Read again each time it changes.
 */
@Component({
  selector: 'ae-effects',
  imports: [AeIcon],
  template: `
    <p class="ae-strong">{{ heading() }}</p>
    <ul class="ae-effects__list">
      @for (effect of effects(); track $index) {
        <li><ae-icon [name]="effect.icon" />{{ effect.text }}</li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-effects ae-ui', role: 'status' },
})
export class AeEffects {
  readonly heading = input.required<string>();
  readonly effects = input.required<{ icon: IconName; text: string }[]>();
}
