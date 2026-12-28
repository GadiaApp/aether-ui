import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';

export interface DetailFact {
  label: string;
  value: string;
  /** What the value takes the place of, for example "A112" */
  was?: string;
  icon?: IconName;
}

/**
 * What is known about one thing. A value can say what it replaces, in words.
 */
@Component({
  selector: 'ae-fact-list',
  imports: [AeIcon],
  template: `
    <dl class="ae-facts">
      @for (fact of facts(); track fact.label) {
        <div class="ae-facts__row">
          <dt>
            @if (fact.icon; as icon) {
              <ae-icon size="sm" [name]="icon" />
            }
            {{ fact.label }}
          </dt>
          <dd>
            <strong>{{ fact.value }}</strong>
            @if (fact.was) {
              <span class="ae-facts__was">, au lieu de {{ fact.was }}</span>
            }
          </dd>
        </div>
      }
    </dl>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeFactList {
  readonly facts = input.required<DetailFact[]>();
}
